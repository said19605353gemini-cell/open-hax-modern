import { BallEntity, OffsideVisual, PlayerEntity, StadiumConfig, Team } from '../types';

export interface OffsideCallResult {
  offender: PlayerEntity;
  visual: OffsideVisual;
  spotX: number;
  spotY: number;
}

/**
 * Computes FIFA Law 11 offside line X for `attackTeam`:
 * whichever is furthest ahead in the opponent half among center line, ball, or 2nd-last defender.
 */
export function computeOffsideLineX(
  attackTeam: 'red' | 'blue',
  players: PlayerEntity[],
  ball: BallEntity,
  stadium: StadiumConfig
): { lineX: number; hasTwoDefenders: boolean } {
  const centerX = stadium.pitchX + stadium.pitchWidth / 2;
  const defendTeam: Team = attackTeam === 'red' ? 'blue' : 'red';
  const defXs: number[] = [];

  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    if (p.team === defendTeam) {
      defXs.push(p.x);
    }
  }

  if (defXs.length < 2) {
    return {
      lineX: attackTeam === 'red' ? stadium.pitchX + stadium.pitchWidth : stadium.pitchX,
      hasTwoDefenders: false
    };
  }

  if (attackTeam === 'red') {
    defXs.sort((a, b) => b - a); // closest to Blue goal line (max X) first
    const secondLast = defXs[1];
    return { lineX: Math.max(centerX, ball.x, secondLast), hasTwoDefenders: true };
  }

  defXs.sort((a, b) => a - b); // closest to Red goal line (min X) first
  const secondLast = defXs[1];
  return { lineX: Math.min(centerX, ball.x, secondLast), hasTwoDefenders: true };
}

export function isPlayerInOffsidePosition(
  player: PlayerEntity,
  attackTeam: 'red' | 'blue',
  lineX: number,
  stadium: StadiumConfig
): boolean {
  const centerX = stadium.pitchX + stadium.pitchWidth / 2;
  if (attackTeam === 'red') {
    return player.x > centerX + 4 && player.x - player.radius > lineX + 2;
  }
  return player.x < centerX - 4 && player.x + player.radius < lineX - 2;
}

export class OffsideTracker {
  private flaggedIds = new Set<string>();
  private flaggedTeam: 'red' | 'blue' | null = null;
  private snapshotLineX = 0;

  reset(): void {
    this.flaggedIds.clear();
    this.flaggedTeam = null;
    this.snapshotLineX = 0;
  }

  evaluateStep(
    enabled: boolean,
    players: PlayerEntity[],
    ball: BallEntity,
    stadium: StadiumConfig,
    touchedById: string | undefined,
    savedById: string | undefined,
    goalPending: boolean,
    offsidePending: boolean,
    kickoffTeam: Team | null
  ): OffsideCallResult | null {
    if (!enabled || goalPending || offsidePending || kickoffTeam) {
      return null;
    }
    if (!touchedById) return null;

    const actor = players.find((p) => p.id === touchedById);
    if (!actor || (actor.team !== 'red' && actor.team !== 'blue')) return null;

    // 1. Trigger offside only when a player flagged at the moment of the pass actively plays the ball
    if (this.flaggedTeam === actor.team && this.flaggedIds.has(actor.id)) {
      const visual: OffsideVisual = {
        lineX: this.snapshotLineX,
        offenderX: actor.x,
        offenderY: actor.y,
        team: actor.team,
        name: actor.name
      };
      const minX = stadium.pitchX + 46;
      const maxX = stadium.pitchX + stadium.pitchWidth - 46;
      const minY = stadium.pitchY + 34;
      const maxY = stadium.pitchY + stadium.pitchHeight - 34;
      const result: OffsideCallResult = {
        offender: actor,
        visual,
        spotX: Math.max(minX, Math.min(maxX, ball.x)),
        spotY: Math.max(minY, Math.min(maxY, ball.y))
      };
      this.reset();
      return result;
    }

    // 2. Defending touch resets offside unless it was an instinctive goalkeeper save/rebound
    if (this.flaggedTeam && actor.team !== this.flaggedTeam) {
      if (savedById === actor.id) {
        return null;
      }
      this.reset();
    }

    // 3. Snapshot any offside-positioned teammates at the exact moment this player plays/touches the ball
    const { lineX, hasTwoDefenders } = computeOffsideLineX(actor.team, players, ball, stadium);
    this.flaggedIds.clear();
    this.flaggedTeam = actor.team;
    this.snapshotLineX = lineX;

    if (hasTwoDefenders) {
      for (let i = 0; i < players.length; i++) {
        const mate = players[i];
        if (mate.id === actor.id || mate.team !== actor.team) continue;
        if (isPlayerInOffsidePosition(mate, actor.team, lineX, stadium)) {
          this.flaggedIds.add(mate.id);
        }
      }
    }

    return null;
  }
}

/** Positions players cleanly for the defending team's indirect free kick after an offside call. */
export function applyOffsideFreeKickRestart(
  players: PlayerEntity[],
  ball: BallEntity,
  stadium: StadiumConfig,
  defendingTeam: 'red' | 'blue',
  spotX: number,
  spotY: number
): void {
  const minX = stadium.pitchX + 44;
  const maxX = stadium.pitchX + stadium.pitchWidth - 44;
  const minY = stadium.pitchY + 34;
  const maxY = stadium.pitchY + stadium.pitchHeight - 34;
  const fx = Math.max(minX, Math.min(maxX, spotX));
  const fy = Math.max(minY, Math.min(maxY, spotY));

  ball.x = fx;
  ball.y = fy;
  ball.prevX = fx;
  ball.prevY = fy;
  ball.vx = 0;
  ball.vy = 0;

  const defAtkDir = defendingTeam === 'red' ? 1 : -1;
  const defGoalX = defendingTeam === 'red' ? stadium.pitchX : stadium.pitchX + stadium.pitchWidth;

  let kickerId = '';
  let bestDist = Infinity;
  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    if (p.team !== defendingTeam) continue;
    const d = Math.hypot(p.x - fx, p.y - fy);
    if (d < bestDist) {
      bestDist = d;
      kickerId = p.id;
    }
  }

  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    p.vx = 0;
    p.vy = 0;
    p.kickArmed = false;
    p.prevKick = false;
    p.kickFlashTicks = 0;

    if (p.team === 'spec') continue;

    if (p.team === defendingTeam) {
      if (p.id === kickerId) {
        p.x = Math.max(stadium.pitchX + 18, Math.min(stadium.pitchX + stadium.pitchWidth - 18, fx - defAtkDir * 24));
        p.y = fy;
      } else {
        // Keep other defenders safely behind ball / in defensive shape
        if ((p.x - fx) * defAtkDir > 10) {
          p.x = Math.max(stadium.pitchX + 20, Math.min(stadium.pitchX + stadium.pitchWidth - 20, (p.x + defGoalX) * 0.5));
        }
      }
    } else {
      // Push offending attackers at least 115px back toward midfield/their own side
      const dx = p.x - fx;
      const dy = p.y - fy;
      const d = Math.hypot(dx, dy);
      if (d < 115 || (p.x - fx) * defAtkDir < 20) {
        const safeX = fx + defAtkDir * 118;
        p.x = Math.max(stadium.pitchX + 20, Math.min(stadium.pitchX + stadium.pitchWidth - 20, safeX));
        p.y = Math.max(minY, Math.min(maxY, Math.abs(dy) < 28 ? fy + (p.y >= fy ? 36 : -36) : p.y));
      }
    }
    p.prevX = p.x;
    p.prevY = p.y;
  }
}
