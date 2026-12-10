import { BallEntity, PlayerEntity, Rule3Visual, StadiumConfig, Team } from '../types';

/**
 * Computes whether a team's 3rd (forward/midfield) player must stay upfield
 * under the HaxBall "Rule of 3" (3 Kuralı): when the opponent attacks with at
 * most 2 players in the defending half, a team with 3+ players may keep at
 * most 2 defenders (e.g. 1 GK + 1 def) back in its own half.
 */
export function isPlayerInTeamDefHalf(
  player: PlayerEntity,
  defTeam: 'red' | 'blue',
  stadium: StadiumConfig,
  margin = 10
): boolean {
  const centerX = stadium.pitchX + stadium.pitchWidth / 2;
  return defTeam === 'red' ? player.x < centerX - margin : player.x > centerX + margin;
}

export function countAttackersInDefHalf(
  players: PlayerEntity[],
  defTeam: 'red' | 'blue',
  stadium: StadiumConfig,
  margin = 6
): number {
  const oppTeam: Team = defTeam === 'red' ? 'blue' : 'red';
  let count = 0;
  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    if (p.team === oppTeam && isPlayerInTeamDefHalf(p, defTeam, stadium, margin)) {
      count++;
    }
  }
  return count;
}

export interface Rule3EvalResult {
  /** Live ongoing violation visual (rendered on pitch while 3rd defender remains back). */
  visual: Rule3Visual | null;
  /** Newly triggered alert event (triggers whistle, banner, chat, and commentator). */
  freshAlert: Rule3Visual | null;
}

export class Rule3Tracker {
  private streakTicks = 0;
  private lastWarnAtTick = -9999;
  private lastTeam: 'red' | 'blue' | null = null;
  private lastOffenderId = '';

  reset(): void {
    this.streakTicks = 0;
    this.lastWarnAtTick = -9999;
    this.lastTeam = null;
    this.lastOffenderId = '';
  }

  evaluateStep(
    enabled: boolean,
    players: PlayerEntity[],
    ball: BallEntity,
    stadium: StadiumConfig,
    currentTick: number,
    physicsHz: number,
    goalPending: boolean,
    offsidePending: boolean,
    kickoffTeam: Team | null
  ): Rule3EvalResult {
    if (!enabled || goalPending || offsidePending || kickoffTeam) {
      this.streakTicks = 0;
      return { visual: null, freshAlert: null };
    }

    const centerX = stadium.pitchX + stadium.pitchWidth / 2;
    const redPlayers: PlayerEntity[] = [];
    const bluePlayers: PlayerEntity[] = [];
    for (let i = 0; i < players.length; i++) {
      const p = players[i];
      if (p.team === 'red') redPlayers.push(p);
      else if (p.team === 'blue') bluePlayers.push(p);
    }

    const checkSide = (defTeam: 'red' | 'blue', defRoster: PlayerEntity[], atkRoster: PlayerEntity[]): Rule3Visual | null => {
      if (defRoster.length < 3) return null;

      // Count attackers pressing into this defending half (1 or 2 attackers -> 3rd defender forbidden)
      let atkCount = 0;
      for (let i = 0; i < atkRoster.length; i++) {
        if (isPlayerInTeamDefHalf(atkRoster[i], defTeam, stadium, 4)) {
          atkCount++;
        }
      }
      if (atkCount < 1 || atkCount > 2) return null;

      // Ensure ball is actually in/entering the defending half or attackers are actively probing it
      const ballThreatInHalf = defTeam === 'red' ? ball.x < centerX + 26 : ball.x > centerX - 26;
      if (!ballThreatInHalf) return null;

      const defInHalf: PlayerEntity[] = [];
      for (let i = 0; i < defRoster.length; i++) {
        const d = defRoster[i];
        if (isPlayerInTeamDefHalf(d, defTeam, stadium, 10)) {
          defInHalf.push(d);
        }
      }
      if (defInHalf.length < 3) return null;

      // Sort closest to own goal first -> index 0 (GK), 1 (Def), 2+ (3rd player who came too deep!)
      defInHalf.sort((a, b) => (defTeam === 'red' ? a.x - b.x : b.x - a.x));
      const offender = defInHalf[defInHalf.length - 1];

      return {
        team: defTeam,
        lineX: centerX,
        offenderId: offender.id,
        offenderName: offender.name,
        offenderX: offender.x,
        offenderY: offender.y,
        atkCount,
        defCount: defInHalf.length
      };
    };

    const violation = checkSide('red', redPlayers, bluePlayers) || checkSide('blue', bluePlayers, redPlayers);
    if (!violation) {
      this.streakTicks = 0;
      return { visual: null, freshAlert: null };
    }

    if (this.lastTeam === violation.team && this.lastOffenderId === violation.offenderId) {
      this.streakTicks++;
    } else {
      this.lastTeam = violation.team;
      this.lastOffenderId = violation.offenderId;
      this.streakTicks = 1;
    }

    const hz = Math.max(30, Math.min(500, physicsHz || 60));
    const minHoldTicks = Math.max(6, Math.round(0.16 * hz));
    const warnCooldownTicks = Math.round(4.2 * hz);

    if (this.streakTicks < minHoldTicks) {
      return { visual: violation, freshAlert: null };
    }

    if (currentTick - this.lastWarnAtTick >= warnCooldownTicks) {
      this.lastWarnAtTick = currentTick;
      return { visual: violation, freshAlert: violation };
    }

    return { visual: violation, freshAlert: null };
  }
}
