import {
  BallEntity,
  BotDifficulty,
  FieldPowerup,
  INPUT_DOWN,
  INPUT_KICK,
  INPUT_LEFT,
  INPUT_RIGHT,
  INPUT_UP,
  PlayerEntity,
  StadiumConfig,
  Team,
  WeatherType
} from '../types';
import { computeOffsideLineX, isPlayerInOffsidePosition } from './offside';
import { countAttackersInDefHalf, isPlayerInTeamDefHalf } from './rule3';

interface DifficultyProfile {
  lookAhead: number;
  speedScale: number;
  kickBias: number;
  aimPrecision: number;
  reactionMask: number;
  passSkill: number;
  laneAwareness: number;
  leadFactor: number;
}

const DIFFICULTY_CFG: Record<BotDifficulty, DifficultyProfile> = {
  very_easy: {
    lookAhead: 4,
    speedScale: 0.56,
    kickBias: 18,
    aimPrecision: 0.42,
    reactionMask: 3,
    passSkill: 0.35,
    laneAwareness: 0.25,
    leadFactor: 0.35
  },
  easy: {
    lookAhead: 8,
    speedScale: 0.74,
    kickBias: 10,
    aimPrecision: 0.66,
    reactionMask: 1,
    passSkill: 0.6,
    laneAwareness: 0.52,
    leadFactor: 0.62
  },
  medium: {
    lookAhead: 13,
    speedScale: 0.91,
    kickBias: 4,
    aimPrecision: 0.86,
    reactionMask: 0,
    passSkill: 0.85,
    laneAwareness: 0.8,
    leadFactor: 0.9
  },
  hard: {
    lookAhead: 18,
    speedScale: 1.0,
    kickBias: 1,
    aimPrecision: 0.96,
    reactionMask: 0,
    passSkill: 0.96,
    laneAwareness: 0.95,
    leadFactor: 1.02
  },
  pro: {
    lookAhead: 24,
    speedScale: 1.0,
    kickBias: 0,
    aimPrecision: 1.0,
    reactionMask: 0,
    passSkill: 1.05,
    laneAwareness: 1.0,
    leadFactor: 1.08
  }
};

function clamp(val: number, minVal: number, maxVal: number): number {
  return Math.max(minVal, Math.min(maxVal, val));
}

function reflectCoord(val: number, minVal: number, maxVal: number): number {
  const span = maxVal - minVal;
  if (span <= 0) return val;
  let rel = val - minVal;
  while (rel < 0 || rel > span) {
    if (rel < 0) rel = -rel;
    if (rel > span) rel = 2 * span - rel;
  }
  return minVal + rel;
}

function getWeatherBallDamping(weather: WeatherType): number {
  return weather === 'snow' ? 0.994 : weather === 'sleet' ? 0.993 : weather === 'rain' ? 0.992 : 0.99;
}

/**
 * Simulates damped ball trajectory (including curve spin & wall bounces)
 * to locate the earliest point the bot can intercept cleanly.
 */
function predictBallInterception(
  bot: PlayerEntity,
  ball: BallEntity,
  stadium: StadiumConfig,
  maxLookAhead: number,
  weather: WeatherType
): { x: number; y: number } {
  const minX = stadium.pitchX + ball.radius;
  const maxX = stadium.pitchX + stadium.pitchWidth - ball.radius;
  const minY = stadium.pitchY + ball.radius;
  const maxY = stadium.pitchY + stadium.pitchHeight - ball.radius;
  const centerY = stadium.pitchY + stadium.pitchHeight / 2;

  let bx = ball.x;
  let by = ball.y;
  let bvx = ball.vx;
  let bvy = ball.vy;
  const spin = ball.spin || 0;
  const ballDamp = getWeatherBallDamping(weather);
  const speedMul =
    (bot.powerup === 'speed' ? 1.54 :
     bot.powerup === 'shrink' || bot.powerup === 'star' ? 1.32 :
     bot.powerup === 'dash' ? 1.28 : 1.0) *
    (weather === 'snow' ? 0.86 : weather === 'sleet' ? 0.9 : weather === 'rain' ? 0.94 : weather === 'sunny' ? 1.06 : 1.0);
  const estBotSpeed = 3.65 * speedMul;

  for (let t = 1; t <= maxLookAhead; t++) {
    if (Math.abs(spin) > 0.002) {
      const bSpd = Math.hypot(bvx, bvy);
      if (bSpd > 1.2) {
        bvx += (-bvy / bSpd) * (spin * 0.16);
        bvy += (bvx / bSpd) * (spin * 0.16);
      }
    }
    bx += bvx;
    by += bvy;
    bvx *= ballDamp;
    bvy *= ballDamp;

    by = reflectCoord(by, minY, maxY);
    if (Math.abs(by - centerY) > stadium.goalHalfHeight) {
      bx = reflectCoord(bx, minX, maxX);
    } else {
      bx = clamp(bx, minX - 18, maxX + 18);
    }

    const dx = bx - bot.x;
    const dy = by - bot.y;
    const dist = Math.hypot(dx, dy);
    const invD = dist > 1 ? 1 / dist : 0;
    const closingBonus = (bot.vx * dx + bot.vy * dy) * invD * 2.2;
    if (dist <= estBotSpeed * t + closingBonus + bot.radius + ball.radius) {
      return { x: bx, y: by };
    }
  }
  return {
    x: clamp(bx, minX, maxX),
    y: clamp(by, minY, maxY)
  };
}

/** Projects incoming ball trajectory (with spin & side bounces) to own goal line. */
function predictGoalLineThreat(
  ball: BallEntity,
  ownGoalX: number,
  stadium: StadiumConfig,
  isBlue: boolean,
  weather: WeatherType = 'clear'
): { threatening: boolean; crossY: number; ticksToGoal: number } {
  const minY = stadium.pitchY + ball.radius;
  const maxY = stadium.pitchY + stadium.pitchHeight - ball.radius;
  const centerY = stadium.pitchY + stadium.pitchHeight / 2;
  const towardOwn = isBlue ? ball.vx > 0.85 : ball.vx < -0.85;
  if (!towardOwn) return { threatening: false, crossY: centerY, ticksToGoal: 999 };

  let bx = ball.x;
  let by = ball.y;
  let bvx = ball.vx;
  let bvy = ball.vy;
  const spin = ball.spin || 0;
  const damp = getWeatherBallDamping(weather);

  for (let t = 1; t <= 48; t++) {
    if (Math.abs(spin) > 0.002) {
      const bSpd = Math.hypot(bvx, bvy);
      if (bSpd > 1.2) {
        bvx += (-bvy / bSpd) * (spin * 0.16);
        bvy += (bvx / bSpd) * (spin * 0.16);
      }
    }
    bx += bvx;
    by += bvy;
    bvx *= damp;
    bvy *= damp;
    by = reflectCoord(by, minY, maxY);
    if (isBlue ? bx >= ownGoalX - 6 : bx <= ownGoalX + 6) {
      const inMouth = Math.abs(by - centerY) <= stadium.goalHalfHeight + 36;
      return { threatening: inMouth, crossY: by, ticksToGoal: t };
    }
  }
  return { threatening: false, crossY: centerY, ticksToGoal: 999 };
}

function wouldScoreOwnGoal(
  shotDirX: number,
  shotDirY: number,
  ball: BallEntity,
  ownGoalX: number,
  centerY: number,
  goalHalfHeight: number,
  isBlue: boolean
): boolean {
  const towardOwn = isBlue ? shotDirX > 0.16 : shotDirX < -0.16;
  if (!towardOwn || Math.abs(shotDirX) < 1e-4) return false;
  const stepsToGoal = (ownGoalX - ball.x) / shotDirX;
  if (stepsToGoal < 0 || stepsToGoal > 320) return false;
  const projY = ball.y + shotDirY * stepsToGoal;
  return Math.abs(projY - centerY) <= goalHalfHeight + 30;
}

/**
 * Measures how open a kick/pass segment (sx, sy -> tx, ty) is from opponent interception.
 * Returns minimum perpendicular margin in pixels (negative means blocked by an opponent).
 */
function scoreLaneClearance(
  sx: number,
  sy: number,
  tx: number,
  ty: number,
  opponents: PlayerEntity[],
  ballRadius: number
): number {
  const vx = tx - sx;
  const vy = ty - sy;
  const len = Math.hypot(vx, vy);
  if (len < 1) return 999;
  const ux = vx / len;
  const uy = vy / len;

  let minMargin = 999;
  for (let i = 0; i < opponents.length; i++) {
    const opp = opponents[i];
    const ox = opp.x - sx;
    const oy = opp.y - sy;
    const proj = ox * ux + oy * uy;
    const t = proj / len;
    if (t <= 0.04 || t >= 1.04) continue;
    const perp = Math.abs(ox * -uy + oy * ux);
    const travelTicks = proj / 7.4;
    const interceptReach = opp.radius + ballRadius + 7 + Math.min(24, travelTicks * 0.8);
    const margin = perp - interceptReach;
    if (margin < minMargin) minMargin = margin;
  }
  return minMargin;
}

function minOpponentDistToPoint(x: number, y: number, opponents: PlayerEntity[]): number {
  let minD = 999;
  for (let i = 0; i < opponents.length; i++) {
    const d = Math.hypot(opponents[i].x - x, opponents[i].y - y);
    if (d < minD) minD = d;
  }
  return minD;
}

function getFormationHome(
  outfieldIndex: number,
  outfieldCount: number,
  isKeeper: boolean,
  isBlue: boolean,
  stadium: StadiumConfig,
  ballX: number
): { x: number; y: number } {
  const px = stadium.pitchX;
  const py = stadium.pitchY;
  const pw = stadium.pitchWidth;
  const ph = stadium.pitchHeight;
  const ballProgress = isBlue ? (px + pw - ballX) / pw : (ballX - px) / pw;
  const teamShift = (ballProgress - 0.5) * 0.25;

  if (isKeeper) {
    return {
      x: isBlue ? px + pw - 26 : px + 26,
      y: py + ph * 0.5
    };
  }

  if (outfieldCount <= 0) {
    return { x: isBlue ? px + pw * 0.68 : px + pw * 0.32, y: py + ph * 0.5 };
  }

  let lineDepths: number[];
  if (outfieldCount === 1) {
    lineDepths = [0.55];
  } else if (outfieldCount <= 3) {
    lineDepths = [0.3, 0.7];
  } else {
    lineDepths = [0.24, 0.52, 0.8];
  }

  const lineCount = lineDepths.length;
  const myLine = Math.min(lineCount - 1, Math.floor((outfieldIndex * lineCount) / outfieldCount));
  let firstInLine = 0;
  let lineSize = 0;
  for (let i = 0; i < outfieldCount; i++) {
    const l = Math.min(lineCount - 1, Math.floor((i * lineCount) / outfieldCount));
    if (l === myLine) {
      if (lineSize === 0) firstInLine = i;
      lineSize++;
    }
  }
  const posInLine = Math.max(0, outfieldIndex - firstInLine);
  const normDepth = clamp(lineDepths[myLine] + teamShift, 0.14, 0.88);
  const normY = lineSize <= 1 ? 0.5 : 0.18 + (posInLine / (lineSize - 1)) * 0.64;

  return {
    x: isBlue ? px + pw * (1 - normDepth) : px + pw * normDepth,
    y: py + ph * normY
  };
}

interface PassCandidate {
  mate: PlayerEntity;
  x: number;
  y: number;
  score: number;
  clearance: number;
}

function evaluateBestPass(
  teammates: PlayerEntity[],
  opponents: PlayerEntity[],
  ball: BallEntity,
  stadium: StadiumConfig,
  cfg: DifficultyProfile,
  isBlue: boolean,
  ownGoalX: number,
  targetGoalX: number,
  centerY: number,
  underPressure: boolean,
  nearWingOrCorner: boolean,
  minOppToBall: number,
  offsideEnabled: boolean,
  offsideLineX: number,
  hasTwoDefenders: boolean
): PassCandidate | null {
  if (teammates.length === 0) return null;

  const atkDir = isBlue ? -1 : 1;
  const minX = stadium.pitchX + 18;
  const maxX = stadium.pitchX + stadium.pitchWidth - 18;
  const minY = stadium.pitchY + 20;
  const maxY = stadium.pitchY + stadium.pitchHeight - 20;
  const maxPassDist = stadium.pitchWidth * 0.74;
  const distBallGoal = Math.hypot(targetGoalX - ball.x, centerY - ball.y);

  let best: PassCandidate | null = null;

  for (let i = 0; i < teammates.length; i++) {
    const mate = teammates[i];
    if (
      offsideEnabled &&
      hasTwoDefenders &&
      cfg.laneAwareness >= 0.55 &&
      isPlayerInOffsidePosition(mate, isBlue ? 'blue' : 'red', offsideLineX, stadium)
    ) {
      continue;
    }
    const rawMateDist = Math.hypot(mate.x - ball.x, mate.y - ball.y);
    if (rawMateDist < 46 || rawMateDist > maxPassDist) continue;

    // Lead target dynamically into teammate's sprint channel
    const travelTicks = Math.min(24, rawMateDist / 7.5);
    let tx = mate.x + mate.vx * travelTicks * cfg.leadFactor;
    let ty = mate.y + mate.vy * travelTicks * cfg.leadFactor;
    if (mate.vx * atkDir > 0.35 || mate.x * atkDir > ball.x * atkDir + 28) {
      tx += atkDir * 16 * cfg.leadFactor;
    }
    tx = clamp(tx, minX, maxX);
    ty = clamp(ty, minY, maxY);

    const dx = tx - ball.x;
    const dy = ty - ball.y;
    const passDist = Math.hypot(dx, dy) || 1;
    const dirX = dx / passDist;
    const dirY = dy / passDist;

    if (wouldScoreOwnGoal(dirX, dirY, ball, ownGoalX, centerY, stadium.goalHalfHeight, isBlue)) {
      continue;
    }

    const forwardGain = (tx - ball.x) * atkDir;
    const lateralSpan = Math.abs(ty - ball.y);
    const mateDistToGoal = Math.hypot(targetGoalX - tx, centerY - ty);

    // Reject risky central backward passes inside own defensive third
    const inOwnThird = (ball.x - ownGoalX) * atkDir < stadium.pitchWidth * 0.34;
    if (forwardGain < -30 && inOwnThird && Math.abs(ty - centerY) < stadium.goalHalfHeight + 54) {
      continue;
    }
    if (
      forwardGain < -55 &&
      !underPressure &&
      !nearWingOrCorner &&
      lateralSpan < stadium.pitchHeight * 0.25 &&
      mateDistToGoal >= distBallGoal - 10
    ) {
      continue;
    }

    const clearance = scoreLaneClearance(ball.x, ball.y, tx, ty, opponents, ball.radius);
    if (cfg.laneAwareness >= 0.45 && clearance < -2) {
      continue;
    }

    const mateOpenness = Math.min(155, minOpponentDistToPoint(tx, ty, opponents));
    if (mateOpenness < 26 && !underPressure) continue;

    let score = 0;
    score += mateOpenness * 0.56;
    score += clamp(clearance, -25, 48) * (0.95 + cfg.laneAwareness * 0.6);
    score += clamp(forwardGain, -60, 230) * 0.5;

    // Cut-back / square pass into central danger zone for tap-in finish
    const mateInFinishZone =
      mateDistToGoal < stadium.pitchWidth * 0.36 && Math.abs(ty - centerY) < stadium.goalHalfHeight + 56;
    if (mateInFinishZone) {
      const mateGoalClearance = scoreLaneClearance(tx, ty, targetGoalX, centerY, opponents, ball.radius);
      if (mateGoalClearance > -2) score += 84;
      else if (nearWingOrCorner) score += 52;
    }

    // Wing switch across crowded middle/touchline
    if (lateralSpan > stadium.pitchHeight * 0.28 && mateOpenness > 56) {
      score += 34;
    }

    // Escape double-team or pressing trap
    if (underPressure || minOppToBall < 72) {
      score += 48;
    }

    // Prioritize feeding human teammates so AI builds combinations with players
    if (!mate.isBot) {
      score += 26;
    }

    // Ideal medium-distance crisp passes beat short wall pokes
    if (passDist >= 85 && passDist <= stadium.pitchWidth * 0.45) {
      score += 20;
    }

    if (!best || score > best.score) {
      best = { mate, x: tx, y: ty, score, clearance };
    }
  }

  return best;
}

interface ShotEvalResult {
  x: number;
  y: number;
  score: number;
  clearance: number;
  cosAngle: number;
  isBank: boolean;
}

function evaluateBestGoalShot(
  ball: BallEntity,
  opponents: PlayerEntity[],
  stadium: StadiumConfig,
  targetGoalX: number,
  centerY: number,
  goalHalfHeight: number,
  aimPrecision: number,
  hasPowerShot: boolean,
  hasLongshot: boolean
): ShotEvalResult {
  const spreadOuter = goalHalfHeight * 0.74 * aimPrecision;
  const spreadInner = goalHalfHeight * 0.38 * aimPrecision;
  const candidateYs = [
    centerY - spreadOuter,
    centerY - spreadInner,
    centerY,
    centerY + spreadInner,
    centerY + spreadOuter
  ];
  const pitchWidth = stadium.pitchWidth;
  const maxEffDist = pitchWidth * (hasLongshot ? 0.58 : hasPowerShot ? 0.52 : 0.36);
  const distToGoal = Math.hypot(targetGoalX - ball.x, centerY - ball.y);

  let best: ShotEvalResult = {
    x: targetGoalX,
    y: centerY,
    score: -Infinity,
    clearance: -999,
    cosAngle: 0,
    isBank: false
  };

  let oppKeeperDist = 999;
  for (let j = 0; j < opponents.length; j++) {
    const od = Math.hypot(opponents[j].x - targetGoalX, opponents[j].y - centerY);
    if (od < oppKeeperDist) oppKeeperDist = od;
  }

  for (let i = 0; i < candidateYs.length; i++) {
    const cy = candidateYs[i];
    const gx = targetGoalX - ball.x;
    const gy = cy - ball.y;
    const gDist = Math.hypot(gx, gy) || 1;
    const cosAngle = Math.abs(gx) / gDist;
    const wallYMargin = stadium.pitchY + ball.radius;
    const rawClearance = scoreLaneClearance(ball.x, ball.y, targetGoalX, cy, opponents, ball.radius);
    // Slightly penalize long shots against a positioned keeper without blocking close/angled box finishes
    const shotTravelTicks = gDist / (hasPowerShot || hasLongshot ? 9.4 : 6.4);
    let maxKeeperClose = 999;
    if (gDist > pitchWidth * 0.22) {
      for (let j = 0; j < opponents.length; j++) {
        const opp = opponents[j];
        if (Math.abs(opp.x - targetGoalX) < pitchWidth * 0.22) {
          const lineYAtOpp = ball.y + (gy * (opp.x - ball.x)) / (gx || 1);
          const reachNeed = Math.abs(opp.y - lineYAtOpp) - (opp.radius + ball.radius + 4);
          const oppMoveRange = Math.min(34, Math.max(0, shotTravelTicks - 6) * 1.15);
          maxKeeperClose = Math.min(maxKeeperClose, reachNeed - oppMoveRange);
        }
      }
    }
    const clearance = Math.min(rawClearance, maxKeeperClose);
    void wallYMargin;

    let defenderNearTarget = 999;
    for (let j = 0; j < opponents.length; j++) {
      const od = Math.hypot(opponents[j].x - targetGoalX, opponents[j].y - cy);
      if (od < defenderNearTarget) defenderNearTarget = od;
    }

    const emptyNetBonus = oppKeeperDist > 125 && clearance > 12 ? 46 : 0;
    const distNorm = clamp(gDist / maxEffDist, 0, 1.5);
    let score = 96 * Math.max(0, 1 - distNorm * 0.82) + emptyNetBonus;
    if (gDist < pitchWidth * 0.24 && rawClearance > -3) score += 26;
    score += clamp(clearance, -35, 32) * 1.15;
    score += (cosAngle - 0.5) * 30;
    score += Math.min(90, defenderNearTarget) * 0.38;
    if (i === 0 || i === 4) score += 14 * aimPrecision;
    if (hasPowerShot || hasLongshot) score += 20;
    if (distToGoal > maxEffDist) {
      score -= (distToGoal - maxEffDist) * 0.44;
    }
    if (clearance < -2) {
      score -= 22;
    }

    if (score > best.score) {
      best = { x: targetGoalX, y: cy, score, clearance, cosAngle, isBank: false };
    }
  }

  // Advanced 1-wall bank shots on Hard/Pro when direct lane is tight or angle is acute
  if (aimPrecision >= 0.9 && best.clearance < 6 && distToGoal < pitchWidth * 0.44) {
    const wallYs = [stadium.pitchY + ball.radius, stadium.pitchY + stadium.pitchHeight - ball.radius];
    for (const wallY of wallYs) {
      const mirrorGoalY = 2 * wallY - centerY;
      const gx = targetGoalX - ball.x;
      if (Math.abs(gx) < 25) continue;
      const tWall = (wallY - ball.y) / (mirrorGoalY - ball.y || 1);
      if (tWall <= 0.12 || tWall >= 0.88) continue;
      const bounceX = ball.x + gx * tWall;
      const c1 = scoreLaneClearance(ball.x, ball.y, bounceX, wallY, opponents, ball.radius);
      const c2 = scoreLaneClearance(bounceX, wallY, targetGoalX, centerY, opponents, ball.radius);
      const bankClear = Math.min(c1, c2);
      if (bankClear > best.clearance + 6 && bankClear > 2) {
        const bScore = 76 + clamp(bankClear, 0, 26) * 1.1 + (oppKeeperDist > 120 ? 18 : 0);
        if (bScore > best.score) {
          best = {
            x: bounceX,
            y: wallY,
            score: bScore,
            clearance: bankClear,
            cosAngle: Math.abs(bounceX - ball.x) / (Math.hypot(bounceX - ball.x, wallY - ball.y) || 1),
            isBank: true
          };
        }
      }
    }
  }

  return best;
}

export function computeBotInput(
  bot: PlayerEntity,
  botTeamIndex: number,
  botTeamCount: number,
  allPlayers: PlayerEntity[],
  ball: BallEntity,
  stadium: StadiumConfig,
  difficulty: BotDifficulty,
  currentTick: number,
  avoidMemory: Map<string, number>,
  dtScale = 1,
  kickoffTeam: Team | null = null,
  weather: WeatherType = 'clear',
  fieldPowerup: FieldPowerup | null = null,
  offsideEnabled = false,
  rule3Enabled = false
): { bits: number; speedScale: number } {
  const cfg = DIFFICULTY_CFG[difficulty] || DIFFICULTY_CFG.medium;
  const isBlue = bot.team === 'blue';
  const atkDir = isBlue ? -1 : 1;

  const minX = stadium.pitchX + 10;
  const maxX = stadium.pitchX + stadium.pitchWidth - 10;
  const minY = stadium.pitchY + 10;
  const maxY = stadium.pitchY + stadium.pitchHeight - 10;
  // Players in HaxBall can step outside pitch boundary lines into the outer apron to play line-hugging balls!
  const moveMinX = Math.max(14, stadium.pitchX - 18);
  const moveMaxX = Math.min(stadium.canvasWidth - 14, stadium.pitchX + stadium.pitchWidth + 18);
  const moveMinY = Math.max(14, stadium.pitchY - 18);
  const moveMaxY = Math.min(stadium.canvasHeight - 14, stadium.pitchY + stadium.pitchHeight + 18);
  const centerX = stadium.pitchX + stadium.pitchWidth / 2;
  const centerY = stadium.pitchY + stadium.pitchHeight / 2;
  const ownGoalX = isBlue ? stadium.pitchX + stadium.pitchWidth : stadium.pitchX;
  const targetGoalX = isBlue ? stadium.pitchX : stadium.pitchX + stadium.pitchWidth;

  const rawDist = Math.hypot(ball.x - bot.x, ball.y - bot.y);
  const pred = predictBallInterception(bot, ball, stadium, cfg.lookAhead, weather);
  const predX = pred.x;
  const predY = pred.y;

  const teammates: PlayerEntity[] = [];
  const opponents: PlayerEntity[] = [];
  for (let i = 0; i < allPlayers.length; i++) {
    const p = allPlayers[i];
    if (p.team === 'spec') continue;
    if (p.team === bot.team) {
      if (p.id !== bot.id) teammates.push(p);
    } else {
      opponents.push(p);
    }
  }
  const teamSize = teammates.length + 1;

  // Rule of 3 (3 Kuralı): when 1-2 attackers probe a 3+ squad's half and 2 defenders already cover, 3rd stays upfield
  let mustHoldAttackHalfForRule3 = false;
  if (rule3Enabled && teamSize >= 3 && !kickoffTeam) {
    const myTeam = bot.team as 'red' | 'blue';
    const atkCountInHalf = countAttackersInDefHalf(allPlayers, myTeam, stadium, 4);
    if (atkCountInHalf <= 2) {
      const squad = [bot, ...teammates].sort(
        (a, b) => (isBlue ? b.x - a.x : a.x - b.x) || a.id.localeCompare(b.id)
      );
      const defRank = squad.indexOf(bot);
      const matesInHalf = teammates.filter((m) => isPlayerInTeamDefHalf(m, myTeam, stadium, 8)).length;
      if (defRank >= 2 || matesInHalf >= 2) {
        mustHoldAttackHalfForRule3 = true;
      }
    }
  }

  let humanInGoal = false;
  let humanControllingBall = false;
  for (let i = 0; i < teammates.length; i++) {
    const m = teammates[i];
    if (m.isBot) continue;
    if (Math.abs(m.x - ownGoalX) < 120 && Math.abs(m.y - centerY) < stadium.goalHalfHeight + 55) {
      humanInGoal = true;
    }
    const md = Math.hypot(ball.x - m.x, ball.y - m.y);
    if ((md < rawDist - 6 && md < 68) || (rawDist > 42 && md < rawDist + 10 && md < 54)) {
      humanControllingBall = true;
    }
  }

  // Dynamic role assignment across humans and bots
  let isKeeper = false;
  let outfieldIdx = botTeamIndex;
  let outfieldCount = botTeamCount;
  if (teamSize >= 2 && !humanInGoal) {
    if (teammates.some((m) => m.isBot) && botTeamCount >= 2) {
      isKeeper = botTeamIndex === 0;
      outfieldIdx = Math.max(0, botTeamIndex - 1);
      outfieldCount = Math.max(1, botTeamCount - 1);
    } else if (teamSize === 2 && !teammates[0].isBot) {
      const mate = teammates[0];
      const mateBallDist = Math.hypot(ball.x - mate.x, ball.y - mate.y);
      const minOppDistQuick = minOpponentDistToPoint(ball.x, ball.y, opponents);
      const mateCloserOrOppThreat =
        mateBallDist < rawDist - 8 || (minOppDistQuick < rawDist - 12 && (mate.x - ball.x) * atkDir > 20);
      if (mateCloserOrOppThreat && Math.abs(ball.x - ownGoalX) < stadium.pitchWidth * 0.42) {
        isKeeper = true;
      }
      outfieldIdx = 0;
      outfieldCount = 1;
    }
  }

  const home = getFormationHome(outfieldIdx, outfieldCount, isKeeper, isBlue, stadium, ball.x);

  // Strict primary-chaser arbitration prevents double-committing on the ball
  let hasCloserOutfieldMate = false;
  let closestTeammate: PlayerEntity | null = null;
  let minMateDist = Infinity;
  for (let i = 0; i < teammates.length; i++) {
    const mate = teammates[i];
    const d = Math.hypot(ball.x - mate.x, ball.y - mate.y);
    if (d < minMateDist) {
      minMateDist = d;
      closestTeammate = mate;
    }
    const mateDeepKeeper = Math.abs(mate.x - ownGoalX) < 82 && Math.abs(ball.x - ownGoalX) > 155;
    if (mateDeepKeeper) continue;
    const effDist = mate.isBot ? d : Math.max(0, d - 18);
    if (effDist < rawDist - 2 || (Math.abs(effDist - rawDist) <= 2 && mate.id < bot.id)) {
      hasCloserOutfieldMate = true;
    }
  }

  let minOppToBall = 999;
  for (let i = 0; i < opponents.length; i++) {
    const d = Math.hypot(opponents[i].x - ball.x, opponents[i].y - ball.y);
    if (d < minOppToBall) minOppToBall = d;
  }

  const ballSpeed = Math.hypot(ball.vx, ball.vy);
  let receivingIncomingPass = false;
  if (!isKeeper && ballSpeed > 1.75 && rawDist < stadium.pitchWidth * 0.5) {
    const toBotX = bot.x - ball.x;
    const toBotY = bot.y - ball.y;
    const toBotLen = Math.hypot(toBotX, toBotY) || 1;
    const dotVel = (ball.vx / ballSpeed) * (toBotX / toBotLen) + (ball.vy / ballSpeed) * (toBotY / toBotLen);
    if (dotVel > 0.78 && rawDist <= minMateDist + 16) {
      receivingIncomingPass = true;
    }
  }

  const isPrimaryChaser =
    !isKeeper &&
    (receivingIncomingPass || (!humanControllingBall && !hasCloserOutfieldMate));

  const teamHasPossession =
    minMateDist < 120 && minMateDist < minOppToBall + 18 && rawDist > minMateDist + 16 && closestTeammate !== null;

  const oppBlockingFront = scoreLaneClearance(
    ball.x,
    ball.y,
    ball.x + atkDir * 110,
    ball.y,
    opponents,
    ball.radius
  ) < 6;
  const underPressure = minOppToBall < 74 || oppBlockingFront;
  const distToOppGoal = Math.hypot(targetGoalX - ball.x, centerY - ball.y);
  const nearWingOrCorner =
    Math.abs(ball.y - centerY) > stadium.goalHalfHeight + 28 && distToOppGoal < stadium.pitchWidth * 0.44;
  const stuckOnSideWall =
    (ball.y < minY + 22 || ball.y > maxY - 22 || ball.x < minX + 18 || ball.x > maxX - 18) && minOppToBall < 62;

  const ballHeadingToOwnGoal = isBlue ? ball.vx > 0.65 : ball.vx < -0.65;
  const ballNearOwnGoal = Math.abs(ball.x - ownGoalX) < stadium.pitchWidth * 0.34;
  const emergencyDefend =
    !mustHoldAttackHalfForRule3 && ((ballHeadingToOwnGoal && ballNearOwnGoal) || Math.abs(ball.x - ownGoalX) < 120);
  const goalThreat = predictGoalLineThreat(ball, ownGoalX, stadium, isBlue, weather);

  const passCdKey = 'passCd:' + bot.id;
  const passCdUntil = avoidMemory.get(passCdKey) ?? -1;
  const maxCdWindow = Math.round(120 / dtScale);
  const onPassCooldown = passCdUntil > currentTick && passCdUntil - currentTick <= maxCdWindow;

  const hasLongshot = bot.powerup === 'longshot';
  const hasPowerShot =
    bot.powerup === 'hawk' ||
    bot.powerup === 'fire' ||
    hasLongshot ||
    bot.powerup === 'curve' ||
    bot.powerup === 'heavy' ||
    bot.powerup === 'star';

  const shotEval = evaluateBestGoalShot(
    ball,
    opponents,
    stadium,
    targetGoalX,
    centerY,
    stadium.goalHalfHeight,
    cfg.aimPrecision,
    hasPowerShot,
    hasLongshot
  );

  const offsideInfo = offsideEnabled
    ? computeOffsideLineX(isBlue ? 'blue' : 'red', allPlayers, ball, stadium)
    : { lineX: targetGoalX, hasTwoDefenders: false };

  const passEval =
    !onPassCooldown && teammates.length > 0
      ? evaluateBestPass(
          teammates,
          opponents,
          ball,
          stadium,
          cfg,
          isBlue,
          ownGoalX,
          targetGoalX,
          centerY,
          underPressure,
          nearWingOrCorner,
          minOppToBall,
          offsideEnabled,
          offsideInfo.lineX,
          offsideInfo.hasTwoDefenders
        )
      : null;

  let aimTargetX = shotEval.x;
  let aimTargetY = shotEval.y;
  let intent: 'shoot' | 'pass' | 'clear' | 'dribble' = 'dribble';

  const canOneTouchPass =
    receivingIncomingPass &&
    passEval !== null &&
    passEval.score * cfg.passSkill > 50 &&
    shotEval.score < 86;
  const canOneTimerShot =
    receivingIncomingPass &&
    distToOppGoal < stadium.pitchWidth * 0.36 &&
    shotEval.score > 64 &&
    shotEval.clearance > 0;

  if (emergencyDefend) {
    if (passEval && passEval.score > 30 && passEval.clearance > 4) {
      intent = 'pass';
      aimTargetX = passEval.x;
      aimTargetY = passEval.y;
    } else {
      intent = 'clear';
      aimTargetX = ownGoalX + atkDir * 265;
      aimTargetY = predY >= centerY ? Math.min(maxY - 28, predY + 105) : Math.max(minY + 28, predY - 105);
    }
  } else if (
    canOneTimerShot ||
    (shotEval.score > 67 &&
      shotEval.clearance > (difficulty === 'pro' ? -1 : -2) &&
      shotEval.cosAngle > (shotEval.isBank ? 0.32 : 0.44) &&
      !(passEval && passEval.score * cfg.passSkill > shotEval.score + 14))
  ) {
    intent = 'shoot';
    aimTargetX = shotEval.x;
    aimTargetY = shotEval.y;
  } else if (
    canOneTouchPass ||
    (passEval &&
      passEval.score * cfg.passSkill >
        Math.max(underPressure || nearWingOrCorner || stuckOnSideWall || shotEval.clearance < 4 ? 26 : 42, shotEval.score * 0.88))
  ) {
    if (passEval) {
      intent = 'pass';
      aimTargetX = passEval.x;
      aimTargetY = passEval.y;
    }
  } else if (stuckOnSideWall) {
    // Rebound ball inward out of wall-pinch trap
    intent = 'clear';
    aimTargetX = ball.x + atkDir * 110;
    aimTargetY = centerY;
  } else if (bot.powerup !== 'magnet' && bot.powerup !== 'star') {
    // Steer diagonally past closest frontal blocker or angle across goal to pull keeper out
    for (let i = 0; i < opponents.length; i++) {
      const opp = opponents[i];
      const relX = (opp.x - ball.x) * atkDir;
      const relY = opp.y - ball.y;
      if (relX > 6 && relX < 155 && Math.abs(relY) < 52) {
        const goTop =
          ball.y - minY < 62 ? false : maxY - ball.y < 62 ? true : relY >= 0;
        aimTargetX = ball.x + atkDir * 145;
        aimTargetY = clamp(ball.y + (goTop ? -96 : 96), minY + 30, maxY - 30);
        break;
      }
    }
  }

  let desiredX = home.x;
  let desiredY = home.y;

  // Kickoff positioning discipline + Attack / Keeper / Defender smart roles
  if (kickoffTeam && kickoffTeam !== bot.team) {
    const kR = (stadium.centerCircleRadius || 70) + bot.radius + 14;
    if (isKeeper) {
      desiredX = isBlue ? ownGoalX - 24 : ownGoalX + 24;
      desiredY = centerY;
    } else {
      desiredX = clamp(isBlue ? centerX + kR : centerX - kR, minX, maxX);
      desiredY = clamp(home.y * 0.65 + centerY * 0.35, minY + 24, maxY - 24);
    }
  } else if (kickoffTeam === bot.team && !isPrimaryChaser && !isKeeper) {
    desiredX = clamp(centerX - atkDir * 115, minX + 24, maxX - 24);
    desiredY = clamp(home.y, minY + 24, maxY - 24);
  } else if (isKeeper) {
    const ballInBox =
      Math.abs(ball.x - ownGoalX) < 155 && Math.abs(ball.y - centerY) < stadium.goalHalfHeight + 82;
    const oppThreatClose = minOppToBall < 130;
    const keeperShouldRush =
      ballInBox &&
      (isBlue ? bot.x >= ball.x - 4 : bot.x <= ball.x + 4) &&
      (minOppToBall > rawDist - 18 || !oppThreatClose);

    if (keeperShouldRush) {
      const gx = predX - aimTargetX;
      const gy = predY - aimTargetY;
      const gDist = Math.hypot(gx, gy) || 1;
      desiredX = clamp(predX + (gx / gDist) * 19, isBlue ? predX : minX, isBlue ? maxX : predX);
      desiredY = predY + (gy / gDist) * 19;
    } else {
      let guardX = isBlue ? ownGoalX - 22 : ownGoalX + 22;
      const ballPastMid = (ball.x - centerX) * atkDir > stadium.pitchWidth * 0.08;
      if (ballPastMid && !goalThreat.threatening) {
        guardX = ownGoalX + atkDir * Math.min(115, stadium.pitchWidth * 0.14);
      }
      let targetBlockY: number;
      if (goalThreat.threatening) {
        targetBlockY = goalThreat.crossY;
      } else {
        // Bisect shooting angle between ball and near post/center
        const t = clamp(Math.abs(guardX - ownGoalX) / Math.max(20, Math.abs(predX - ownGoalX)), 0, 1);
        targetBlockY = centerY + (predY - centerY) * (0.48 + t * 0.52);
      }
      desiredX = guardX;
      desiredY = clamp(
        targetBlockY,
        centerY - stadium.goalHalfHeight + 6,
        centerY + stadium.goalHalfHeight - 6
      );
    }
  } else if (!isPrimaryChaser) {
    let handledOffBall = false;

    if (
      fieldPowerup &&
      !emergencyDefend &&
      Math.hypot(fieldPowerup.x - bot.x, fieldPowerup.y - bot.y) < 175 &&
      minOpponentDistToPoint(fieldPowerup.x, fieldPowerup.y, opponents) >
        Math.hypot(fieldPowerup.x - bot.x, fieldPowerup.y - bot.y) - 8
    ) {
      desiredX = fieldPowerup.x;
      desiredY = fieldPowerup.y;
      handledOffBall = true;
    }

    if (!handledOffBall && (teamHasPossession || humanControllingBall)) {
      const nearOppEndline = Math.abs(ball.x - targetGoalX) < stadium.pitchWidth * 0.26;
      let baseAhead = nearOppEndline
        ? targetGoalX - atkDir * Math.max(68, stadium.pitchWidth * 0.14)
        : clamp(ball.x + atkDir * clamp(stadium.pitchWidth * 0.25, 92, 220), minX + 42, maxX - 42);
      if (offsideEnabled && offsideInfo.hasTwoDefenders && cfg.laneAwareness >= 0.45) {
        const safeLimit = offsideInfo.lineX - atkDir * (bot.radius + 10);
        baseAhead = isBlue ? Math.max(baseAhead, safeLimit) : Math.min(baseAhead, safeLimit);
        baseAhead = clamp(baseAhead, minX + 28, maxX - 28);
      }
      const lanes = [
        stadium.pitchY + stadium.pitchHeight * 0.18,
        stadium.pitchY + stadium.pitchHeight * 0.5,
        stadium.pitchY + stadium.pitchHeight * 0.82
      ];

      let bestSpotX = baseAhead;
      let bestSpotY = home.y;
      let bestSpotScore = -Infinity;
      for (let i = 0; i < lanes.length; i++) {
        const cy = lanes[i];
        const laneOpenness = Math.min(140, minOpponentDistToPoint(baseAhead, cy, opponents));
        const laneClear = scoreLaneClearance(ball.x, ball.y, baseAhead, cy, opponents, ball.radius);
        const yDiffFromBall = Math.abs(cy - ball.y);
        let matePenalty = 0;
        for (let j = 0; j < teammates.length; j++) {
          if (Math.hypot(baseAhead - teammates[j].x, cy - teammates[j].y) < 68) matePenalty += 58;
        }
        const backPostBonus = nearOppEndline && yDiffFromBall > 68 ? 44 : 0;
        const channelScore =
          laneOpenness * 0.72 +
          clamp(laneClear, -30, 48) * 1.15 +
          (yDiffFromBall > 55 ? 26 : -20) +
          backPostBonus -
          matePenalty;
        if (channelScore > bestSpotScore) {
          bestSpotScore = channelScore;
          bestSpotX = baseAhead;
          bestSpotY = cy;
        }
      }
      desiredX = bestSpotX;
      desiredY = bestSpotY;
    } else if (!handledOffBall) {
      // Defensive phase off-ball: either man-mark dangerous open attacker or hold shadow cover
      let dangerousAttacker: PlayerEntity | null = null;
      if (opponents.length >= 2 && cfg.laneAwareness >= 0.75 && !mustHoldAttackHalfForRule3) {
        let bestThreat = -Infinity;
        for (const op of opponents) {
          const distOppBall = Math.hypot(op.x - ball.x, op.y - ball.y);
          if (distOppBall < 55) continue; // primary chaser presses ball carrier
          const threatScore = (isBlue ? op.x - stadium.pitchX : stadium.pitchX + stadium.pitchWidth - op.x) - Math.hypot(op.x - bot.x, op.y - bot.y) * 0.45;
          if (threatScore > bestThreat) {
            bestThreat = threatScore;
            dangerousAttacker = op;
          }
        }
      }
      if (dangerousAttacker) {
        desiredX = dangerousAttacker.x * 0.68 + ownGoalX * 0.32;
        desiredY = dangerousAttacker.y * 0.72 + centerY * 0.28;
      } else {
        const shadowX = clamp(ball.x - atkDir * clamp(stadium.pitchWidth * 0.2, 85, 190), minX + 35, maxX - 35);
        const shadowY = centerY + (ball.y - centerY) * 0.42;
        desiredX = home.x * 0.45 + shadowX * 0.55;
        desiredY = home.y * 0.45 + shadowY * 0.55;
      }
    }
  } else if (emergencyDefend && (isBlue ? bot.x < ball.x + 8 : bot.x > ball.x - 8)) {
    const side = bot.y < predY ? -1 : 1;
    desiredX = isBlue ? Math.min(maxX, predX + 36) : Math.max(minX, predX - 36);
    desiredY = clamp(predY + side * 42, minY + 14, maxY - 14);
  } else {
    const kickApproachPoint =
      rawDist < 55
        ? { x: ball.x + ball.vx * 1.85, y: ball.y + ball.vy * 1.85 }
        : { x: predX, y: predY };
    const gx = kickApproachPoint.x - aimTargetX;
    const gy = kickApproachPoint.y - aimTargetY;
    const gDist = Math.hypot(gx, gy) || 1;
    const dirX = gx / gDist;
    const dirY = gy / gDist;

    const magnetTight = bot.powerup === 'magnet' || bot.powerup === 'star' ? 4 : 0;
    const approachDist =
      (intent === 'pass' || intent === 'shoot' ? (rawDist > 80 ? 25 : 19) : rawDist > 80 ? 24 : 15) - magnetTight;
    desiredX = kickApproachPoint.x + dirX * approachDist;
    desiredY = kickApproachPoint.y + dirY * approachDist;

    // Smart inward-facing orbit avoids wall traps & never circles into touchlines
    if (rawDist > 0.5 && rawDist < bot.radius + ball.radius + 36) {
      const bx = (bot.x - ball.x) / rawDist;
      const by = (bot.y - ball.y) / rawDist;
      const alignApproach = bx * dirX + by * dirY;
      if (alignApproach < 0.45) {
        let side = avoidMemory.get(bot.id) ?? 1;
        const wallRoomTop = ball.y - minY;
        const wallRoomBot = maxY - ball.y;
        if (wallRoomTop < bot.radius * 2 + 12) side = 1;
        else if (wallRoomBot < bot.radius * 2 + 12) side = -1;

        let tanX = -by;
        let tanY = bx;
        const tanDot = tanX * dirX + tanY * dirY;
        if (Math.abs(tanDot) < 0.16) {
          if (tanY * side < 0) {
            tanX = -tanX;
            tanY = -tanY;
          }
          if (Math.abs(tanY) < 0.25) {
            tanX = 0;
            tanY = side;
          }
        } else if (tanDot < 0) {
          tanX = -tanX;
          tanY = -tanY;
        }
        // Flip away if chosen tangent goes outside playable arena bounds
        const candY = ball.y + tanY * (bot.radius + ball.radius + 14);
        if (candY < moveMinY + 4 || candY > moveMaxY - 4) {
          tanX = -tanX;
          tanY = -tanY;
        }
        avoidMemory.set(bot.id, tanY >= 0 ? 1 : -1);
        const orbitR = bot.radius + ball.radius + 14;
        desiredX = ball.x + (bx * 0.4 + tanX * 0.92) * orbitR;
        desiredY = ball.y + (by * 0.4 + tanY * 0.92) * orbitR;
      }
    }
  }

  for (let i = 0; i < teammates.length; i++) {
    const mate = teammates[i];
    const mdx = desiredX - mate.x;
    const mdy = desiredY - mate.y;
    const mDist = Math.hypot(mdx, mdy);
    if (mDist > 0.1 && mDist < 48) {
      const push = (48 - mDist) * 0.65;
      desiredX += (mdx / mDist) * push;
      desiredY += (mdy / mDist) * push;
    }
  }

  if (cfg.reactionMask > 0 && (currentTick & cfg.reactionMask) !== 0) {
    desiredY += Math.sin(currentTick * 0.13) * 8;
  }

  if (mustHoldAttackHalfForRule3) {
    desiredX = isBlue ? Math.min(desiredX, centerX - 24) : Math.max(desiredX, centerX + 24);
  }

  desiredX = clamp(desiredX, moveMinX, moveMaxX);
  desiredY = clamp(desiredY, moveMinY, moveMaxY);

  const velLook =
    (weather === 'snow' ? 3.45 : weather === 'rain' ? 2.9 : weather === 'sleet' ? 3.1 : 2.45) *
    (bot.powerup === 'speed' || bot.powerup === 'shrink' || bot.powerup === 'dash' || bot.powerup === 'star' ? 1.2 : 1.0);
  const dx = desiredX - (bot.x + bot.vx * velLook);
  const dy = desiredY - (bot.y + bot.vy * velLook);
  const dist = Math.hypot(dx, dy);

  let bits = 0;
  if (dist > 2.5) {
    const thresh = Math.max(1.6, dist * 0.14);
    if (dx < -thresh) bits |= INPUT_LEFT;
    else if (dx > thresh) bits |= INPUT_RIGHT;
    if (dy < -thresh) bits |= INPUT_UP;
    else if (dy > thresh) bits |= INPUT_DOWN;
  }

  const ballDx = ball.x - bot.x;
  const ballDy = ball.y - bot.y;
  const ballDist = Math.hypot(ballDx, ballDy) || 1;
  const shotDirX = ballDx / ballDist;
  const shotDirY = ballDy / ballDist;
  const toTargetX = aimTargetX - ball.x;
  const toTargetY = aimTargetY - ball.y;
  const toTargetDist = Math.hypot(toTargetX, toTargetY) || 1;
  const alignment = shotDirX * (toTargetX / toTargetDist) + shotDirY * (toTargetY / toTargetDist);

  const safeFromOwnGoal = !wouldScoreOwnGoal(
    shotDirX,
    shotDirY,
    ball,
    ownGoalX,
    centerY,
    stadium.goalHalfHeight,
    isBlue
  );

  const scaledBias = Math.round(cfg.kickBias / dtScale);
  const kickCooldownReady = currentTick >= bot.nextKickTick + scaledBias;
  const reachBonus = bot.powerup === 'longshot' ? 12 : bot.powerup === 'star' ? 6 : 0;
  const reachLimit = bot.radius + ball.radius + 7 + reachBonus;

  let wantKick = false;
  if (ballDist <= reachLimit && safeFromOwnGoal && kickCooldownReady && !bot.prevKick) {
    if (intent === 'pass') {
      const reqAlign = underPressure || receivingIncomingPass
        ? 0.76
        : difficulty === 'pro' || difficulty === 'hard'
          ? 0.93
          : difficulty === 'medium'
            ? 0.9
            : 0.76;
      if (alignment >= reqAlign) {
        wantKick = true;
      }
    } else if (intent === 'shoot') {
      const closeBox = distToOppGoal < stadium.pitchWidth * 0.25;
      const reqAlign = closeBox || canOneTimerShot
        ? difficulty === 'pro' || difficulty === 'hard'
          ? 0.64
          : 0.56
        : difficulty === 'pro'
          ? 0.78
          : difficulty === 'hard'
            ? 0.74
            : difficulty === 'medium'
              ? 0.66
              : 0.52;
      if (alignment >= reqAlign) {
        wantKick = true;
      }
    } else if (intent === 'clear') {
      const aimedAwayFromOwn = isBlue ? ballDx < 1 : ballDx > -1;
      if (aimedAwayFromOwn && (alignment > 0.34 || isKeeper || minOppToBall < 54)) {
        wantKick = true;
      }
    } else if (intent === 'dribble') {
      // Snap quick beat-the-press knock or close-range punch if heavily pressured or in tight box
      const pressuredKnock = minOppToBall < 42 && (isBlue ? shotDirX < -0.25 : shotDirX > 0.25);
      const tightBoxFinish = distToOppGoal < stadium.pitchWidth * 0.22 && alignment > 0.68 && (isBlue ? shotDirX < -0.42 : shotDirX > 0.42);
      if (pressuredKnock || tightBoxFinish) {
        wantKick = true;
      }
    }
  } else if (
    !kickoffTeam &&
    bot.powerup === 'dash' &&
    !bot.prevKick &&
    currentTick >= (bot.nextDashTick || 0) &&
    ballDist > reachLimit + 16 &&
    dist > 45 &&
    (isPrimaryChaser || emergencyDefend) &&
    (difficulty === 'hard' || difficulty === 'pro' || difficulty === 'medium')
  ) {
    // Rocket Dash burst when sprinting for breakaway or emergency recovery
    wantKick = true;
  }

  if (wantKick) {
    bits |= INPUT_KICK;
    if (intent === 'pass') {
      avoidMemory.set(passCdKey, currentTick + Math.max(12, Math.round(28 / dtScale)));
    }
  }

  return { bits, speedScale: cfg.speedScale };
}
