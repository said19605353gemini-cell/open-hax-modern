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
    lookAhead: 7,
    speedScale: 0.72,
    kickBias: 11,
    aimPrecision: 0.65,
    reactionMask: 1,
    passSkill: 0.58,
    laneAwareness: 0.5,
    leadFactor: 0.6
  },
  medium: {
    lookAhead: 12,
    speedScale: 0.9,
    kickBias: 4,
    aimPrecision: 0.85,
    reactionMask: 0,
    passSkill: 0.82,
    laneAwareness: 0.78,
    leadFactor: 0.88
  },
  hard: {
    lookAhead: 16,
    speedScale: 1.0,
    kickBias: 1,
    aimPrecision: 0.95,
    reactionMask: 0,
    passSkill: 0.95,
    laneAwareness: 0.94,
    leadFactor: 1.0
  },
  pro: {
    lookAhead: 20,
    speedScale: 1.0,
    kickBias: 0,
    aimPrecision: 1.0,
    reactionMask: 0,
    passSkill: 1.0,
    laneAwareness: 1.0,
    leadFactor: 1.06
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

/** Simulates damped ball trajectory with wall reflections to find the earliest reachable point. */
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
  const ballDamp = weather === 'snow' ? 0.994 : weather === 'rain' ? 0.992 : 0.99;
  const speedMul =
    (bot.powerup === 'speed' ? 1.5 :
     bot.powerup === 'shrink' || bot.powerup === 'star' ? 1.3 :
     bot.powerup === 'dash' ? 1.25 : 1.0) *
    (weather === 'snow' ? 0.86 : weather === 'sleet' ? 0.9 : 1.0);
  const estBotSpeed = 3.55 * speedMul;

  for (let t = 1; t <= maxLookAhead; t++) {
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

    const dist = Math.hypot(bx - bot.x, by - bot.y);
    if (dist <= estBotSpeed * t + bot.radius + ball.radius) {
      return { x: bx, y: by };
    }
  }
  return {
    x: clamp(bx, minX, maxX),
    y: clamp(by, minY, maxY)
  };
}

/** Projects incoming ball trajectory to own goal line to detect dangerous long/bank shots. */
function predictGoalLineThreat(
  ball: BallEntity,
  ownGoalX: number,
  stadium: StadiumConfig,
  isBlue: boolean
): { threatening: boolean; crossY: number } {
  const minY = stadium.pitchY + ball.radius;
  const maxY = stadium.pitchY + stadium.pitchHeight - ball.radius;
  const centerY = stadium.pitchY + stadium.pitchHeight / 2;
  const towardOwn = isBlue ? ball.vx > 0.95 : ball.vx < -0.95;
  if (!towardOwn) return { threatening: false, crossY: centerY };

  let bx = ball.x;
  let by = ball.y;
  let bvx = ball.vx;
  let bvy = ball.vy;
  for (let t = 1; t <= 42; t++) {
    bx += bvx;
    by += bvy;
    bvx *= 0.99;
    bvy *= 0.99;
    by = reflectCoord(by, minY, maxY);
    if (isBlue ? bx >= ownGoalX - 6 : bx <= ownGoalX + 6) {
      const inMouth = Math.abs(by - centerY) <= stadium.goalHalfHeight + 34;
      return { threatening: inMouth, crossY: by };
    }
  }
  return { threatening: false, crossY: centerY };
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
  const towardOwn = isBlue ? shotDirX > 0.18 : shotDirX < -0.18;
  if (!towardOwn || Math.abs(shotDirX) < 1e-4) return false;
  const stepsToGoal = (ownGoalX - ball.x) / shotDirX;
  if (stepsToGoal < 0 || stepsToGoal > 300) return false;
  const projY = ball.y + shotDirY * stepsToGoal;
  return Math.abs(projY - centerY) <= goalHalfHeight + 28;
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
    // Longer passes give defenders more time to step into the lane
    const travelTicks = proj / 7.2;
    const interceptReach = opp.radius + ballRadius + 8 + Math.min(26, travelTicks * 0.85);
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
  const teamShift = (ballProgress - 0.5) * 0.24;

  if (isKeeper) {
    return {
      x: isBlue ? px + pw - 28 : px + 28,
      y: py + ph * 0.5
    };
  }

  if (outfieldCount <= 0) {
    return { x: isBlue ? px + pw * 0.68 : px + pw * 0.32, y: py + ph * 0.5 };
  }

  let lineDepths: number[];
  if (outfieldCount === 1) {
    lineDepths = [0.54];
  } else if (outfieldCount <= 3) {
    lineDepths = [0.3, 0.68];
  } else {
    lineDepths = [0.24, 0.52, 0.78];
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
  const maxPassDist = stadium.pitchWidth * 0.72;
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
    if (rawMateDist < 48 || rawMateDist > maxPassDist) continue;

    // Lead point into teammate's run path
    const travelTicks = Math.min(24, rawMateDist / 7.2);
    let tx = mate.x + mate.vx * travelTicks * cfg.leadFactor;
    let ty = mate.y + mate.vy * travelTicks * cfg.leadFactor;
    if (mate.vx * atkDir > 0.35 || mate.x * atkDir > ball.x * atkDir + 30) {
      tx += atkDir * 14 * cfg.leadFactor;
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

    // Reject risky central backward passes inside our own defensive third
    const inOwnThird = (ball.x - ownGoalX) * atkDir < stadium.pitchWidth * 0.34;
    if (forwardGain < -35 && inOwnThird && Math.abs(ty - centerY) < stadium.goalHalfHeight + 52) {
      continue;
    }
    // Reject negative passes only if receiver has less space/worse angle and we aren't pressured or switching wings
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
    if (cfg.laneAwareness >= 0.45 && clearance < 0) {
      continue;
    }

    const mateOpenness = Math.min(145, minOpponentDistToPoint(tx, ty, opponents));
    if (mateOpenness < 28 && !underPressure) continue;

    let score = 0;
    score += mateOpenness * 0.55;
    score += clamp(clearance, -25, 45) * (0.9 + cfg.laneAwareness * 0.6);
    score += clamp(forwardGain, -70, 220) * 0.48;

    // Cut-back / square pass into central danger zone for tap-in finish
    const mateInFinishZone =
      mateDistToGoal < stadium.pitchWidth * 0.34 && Math.abs(ty - centerY) < stadium.goalHalfHeight + 52;
    if (mateInFinishZone) {
      const mateGoalClearance = scoreLaneClearance(tx, ty, targetGoalX, centerY, opponents, ball.radius);
      if (mateGoalClearance > -2) score += 78;
      else if (nearWingOrCorner) score += 48;
    }

    // Wing switch across crowded middle/touchline
    if (lateralSpan > stadium.pitchHeight * 0.28 && mateOpenness > 58) {
      score += 30;
    }

    // Escape pressure / double-team
    if (underPressure || minOppToBall < 74) {
      score += 44;
    }

    // Prefer passing to human teammates so humans stay involved in combinations
    if (!mate.isBot) {
      score += 24;
    }

    // Ideal medium-distance crisp passes outperform overly tiny pokes or hail-mary launches
    if (passDist >= 85 && passDist <= stadium.pitchWidth * 0.42) {
      score += 18;
    }

    if (!best || score > best.score) {
      best = { mate, x: tx, y: ty, score, clearance };
    }
  }

  return best;
}

function evaluateBestGoalShot(
  ball: BallEntity,
  opponents: PlayerEntity[],
  targetGoalX: number,
  centerY: number,
  goalHalfHeight: number,
  aimPrecision: number,
  pitchWidth: number,
  hasPowerShot: boolean
): { x: number; y: number; score: number; clearance: number; cosAngle: number } {
  const cornerSpread = goalHalfHeight * 0.68 * aimPrecision;
  const candidateYs = [centerY - cornerSpread, centerY, centerY + cornerSpread];
  const maxEffDist = pitchWidth * (hasPowerShot ? 0.5 : 0.33);
  const distToGoal = Math.hypot(targetGoalX - ball.x, centerY - ball.y);

  let bestX = targetGoalX;
  let bestY = centerY;
  let bestScore = -Infinity;
  let bestClear = -999;
  let bestCos = 0;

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
    const clearance = scoreLaneClearance(ball.x, ball.y, targetGoalX, cy, opponents, ball.radius);

    let defenderNearTarget = 999;
    for (let j = 0; j < opponents.length; j++) {
      const od = Math.hypot(opponents[j].x - targetGoalX, opponents[j].y - cy);
      if (od < defenderNearTarget) defenderNearTarget = od;
    }

    // Distance factor: strong only inside realistic shooting zone; open empty net extends range
    const emptyNetBonus = oppKeeperDist > 135 && clearance > 18 ? 38 : 0;
    const distNorm = clamp(gDist / maxEffDist, 0, 1.5);
    let score = 92 * Math.max(0, 1 - distNorm * 0.92) + emptyNetBonus;
    score += clamp(clearance, -45, 28) * 1.1;
    score += (cosAngle - 0.5) * 32;
    score += Math.min(85, defenderNearTarget) * 0.35;
    if (i !== 1) score += 10 * aimPrecision;
    if (hasPowerShot) score += 18;
    // Penalize low-percentage long shots outside range when defenders are in position
    if (distToGoal > maxEffDist) {
      score -= (distToGoal - maxEffDist) * 0.45;
    }
    if (clearance < 2) {
      score -= 28;
    }

    if (score > bestScore) {
      bestScore = score;
      bestX = targetGoalX;
      bestY = cy;
      bestClear = clearance;
      bestCos = cosAngle;
    }
  }

  return { x: bestX, y: bestY, score: bestScore, clearance: bestClear, cosAngle: bestCos };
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

  // Determine whether a human teammate is already guarding our goal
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

  // Dynamic role assignment across both humans and bots on the team
  let isKeeper = false;
  let outfieldIdx = botTeamIndex;
  let outfieldCount = botTeamCount;
  if (teamSize >= 2 && !humanInGoal) {
    // Only assign dedicated keeper when 3+ players or 2 bots without a deeper human defender
    if (teammates.some((m) => m.isBot) && botTeamCount >= 2) {
      isKeeper = botTeamIndex === 0;
      outfieldIdx = Math.max(0, botTeamIndex - 1);
      outfieldCount = Math.max(1, botTeamCount - 1);
    } else if (teamSize === 2 && !teammates[0].isBot) {
      // 1 Human + 1 Bot pair: never abandon the ball if bot is closest teammate to it!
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

  // Determine whether a teammate has priority on the ball (strict tie-breaker prevents double-chasing)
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
    const effDist = mate.isBot ? d : Math.max(0, d - 18); // yield gracefully when human is near ball
    if (effDist < rawDist - 2 || (Math.abs(effDist - rawDist) <= 2 && mate.id < bot.id)) {
      hasCloserOutfieldMate = true;
    }
  }

  let minOppToBall = 999;
  for (let i = 0; i < opponents.length; i++) {
    const d = Math.hypot(opponents[i].x - ball.x, opponents[i].y - ball.y);
    if (d < minOppToBall) minOppToBall = d;
  }

  // Incoming pass reception detection: ball traveling swiftly straight toward this bot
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

  // Pressure & danger assessments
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

  const ballHeadingToOwnGoal = isBlue ? ball.vx > 0.7 : ball.vx < -0.7;
  const ballNearOwnGoal = Math.abs(ball.x - ownGoalX) < stadium.pitchWidth * 0.34;
  const emergencyDefend = !mustHoldAttackHalfForRule3 && ((ballHeadingToOwnGoal && ballNearOwnGoal) || Math.abs(ball.x - ownGoalX) < 120);
  const goalThreat = predictGoalLineThreat(ball, ownGoalX, stadium, isBlue);

  // Per-bot pass cooldown (immune to match tick resets)
  const passCdKey = 'passCd:' + bot.id;
  const passCdUntil = avoidMemory.get(passCdKey) ?? -1;
  const maxCdWindow = Math.round(120 / dtScale);
  const onPassCooldown = passCdUntil > currentTick && passCdUntil - currentTick <= maxCdWindow;

  // Tactical decision: Shoot vs Pass vs Clear vs Dribble
  const hasPowerShot =
    bot.powerup === 'hawk' ||
    bot.powerup === 'fire' ||
    bot.powerup === 'longshot' ||
    bot.powerup === 'curve' ||
    bot.powerup === 'heavy' ||
    bot.powerup === 'star';
  const shotEval = evaluateBestGoalShot(
    ball,
    opponents,
    targetGoalX,
    centerY,
    stadium.goalHalfHeight,
    cfg.aimPrecision,
    stadium.pitchWidth,
    hasPowerShot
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
    passEval.score * cfg.passSkill > 52 &&
    shotEval.score < 88;

  if (emergencyDefend) {
    if (passEval && passEval.score > 30 && passEval.clearance > 6) {
      intent = 'pass';
      aimTargetX = passEval.x;
      aimTargetY = passEval.y;
    } else {
      intent = 'clear';
      aimTargetX = ownGoalX + atkDir * 260;
      aimTargetY = predY >= centerY ? Math.min(maxY - 30, predY + 95) : Math.max(minY + 30, predY - 95);
    }
  } else if (
    shotEval.score > 68 &&
    shotEval.clearance > (difficulty === 'pro' ? 0 : -2) &&
    shotEval.cosAngle > 0.45 &&
    !(passEval && passEval.score * cfg.passSkill > shotEval.score + 12)
  ) {
    intent = 'shoot';
    aimTargetX = shotEval.x;
    aimTargetY = shotEval.y;
  } else if (
    canOneTouchPass ||
    (passEval &&
      passEval.score * cfg.passSkill >
        Math.max(underPressure || nearWingOrCorner || shotEval.clearance < 4 ? 28 : 42, shotEval.score * 0.88))
  ) {
    if (passEval) {
      intent = 'pass';
      aimTargetX = passEval.x;
      aimTargetY = passEval.y;
    }
  } else if (distToOppGoal < stadium.pitchWidth * (hasPowerShot ? 0.52 : 0.32) && shotEval.score > 52) {
    intent = 'shoot';
    aimTargetX = shotEval.x;
    aimTargetY = shotEval.y;
  } else {
    // Dribble forward while weaving around defenders blocking the forward lane
    intent = 'dribble';
    aimTargetX = targetGoalX;
    aimTargetY = centerY;
    for (let i = 0; i < opponents.length; i++) {
      const opp = opponents[i];
      const relX = (opp.x - ball.x) * atkDir;
      const relY = opp.y - ball.y;
      if (relX > 8 && relX < 135 && Math.abs(relY) < 48) {
        const goTop =
          ball.y - minY < 62 ? false : maxY - ball.y < 62 ? true : relY >= 0;
        aimTargetX = ball.x + atkDir * 150;
        aimTargetY = clamp(ball.y + (goTop ? -85 : 85), minY + 32, maxY - 32);
        break;
      }
    }
  }

  let desiredX = home.x;
  let desiredY = home.y;

  // Kickoff positioning discipline so defending bots don't slam center circle and attackers support kickoff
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
      Math.abs(ball.x - ownGoalX) < 155 && Math.abs(ball.y - centerY) < stadium.goalHalfHeight + 80;
    const keeperShouldRush = ballInBox && (isBlue ? bot.x >= ball.x - 4 : bot.x <= ball.x + 4) && minOppToBall > rawDist - 22;
    if (keeperShouldRush) {
      const gx = predX - aimTargetX;
      const gy = predY - aimTargetY;
      const gDist = Math.hypot(gx, gy) || 1;
      desiredX = clamp(predX + (gx / gDist) * 19, isBlue ? predX : minX, isBlue ? maxX : predX);
      desiredY = predY + (gy / gDist) * 19;
    } else {
      let guardX = isBlue ? ownGoalX - 24 : ownGoalX + 24;
      const ballPastMid = (ball.x - centerX) * atkDir > stadium.pitchWidth * 0.08;
      if (ballPastMid && !goalThreat.threatening) {
        // Sweeper-keeper steps up to edge of box to recycle clears and cover counter-attacks
        guardX = ownGoalX + atkDir * Math.min(115, stadium.pitchWidth * 0.14);
      }
      let targetBlockY: number;
      if (goalThreat.threatening) {
        targetBlockY = goalThreat.crossY;
      } else {
        const t = clamp(Math.abs(guardX - ownGoalX) / Math.max(20, Math.abs(predX - ownGoalX)), 0, 1);
        targetBlockY = centerY + (predY - centerY) * (0.45 + t * 0.55);
      }
      desiredX = guardX;
      desiredY = clamp(
        targetBlockY,
        centerY - stadium.goalHalfHeight + 6,
        centerY + stadium.goalHalfHeight - 6
      );
    }
  } else if (!isPrimaryChaser) {
    // Intelligent off-ball play: offer open passing triangles when team has ball, or mark goal-side when defending
    let handledOffBall = false;

    if (
      fieldPowerup &&
      !emergencyDefend &&
      Math.hypot(fieldPowerup.x - bot.x, fieldPowerup.y - bot.y) < 130 &&
      minOpponentDistToPoint(fieldPowerup.x, fieldPowerup.y, opponents) >
        Math.hypot(fieldPowerup.x - bot.x, fieldPowerup.y - bot.y) - 10
    ) {
      desiredX = fieldPowerup.x;
      desiredY = fieldPowerup.y;
      handledOffBall = true;
    }

    if (!handledOffBall && (teamHasPossession || humanControllingBall)) {
      const nearOppEndline = Math.abs(ball.x - targetGoalX) < stadium.pitchWidth * 0.25;
      let baseAhead = nearOppEndline
        ? targetGoalX - atkDir * Math.max(70, stadium.pitchWidth * 0.14)
        : clamp(ball.x + atkDir * clamp(stadium.pitchWidth * 0.24, 90, 215), minX + 45, maxX - 45);
      if (offsideEnabled && offsideInfo.hasTwoDefenders && cfg.laneAwareness >= 0.45) {
        const safeLimit = offsideInfo.lineX - atkDir * (bot.radius + 10);
        baseAhead = isBlue ? Math.max(baseAhead, safeLimit) : Math.min(baseAhead, safeLimit);
        baseAhead = clamp(baseAhead, minX + 28, maxX - 28);
      }
      const lanes = [
        stadium.pitchY + stadium.pitchHeight * 0.2,
        stadium.pitchY + stadium.pitchHeight * 0.5,
        stadium.pitchY + stadium.pitchHeight * 0.8
      ];

      let bestSpotX = baseAhead;
      let bestSpotY = home.y;
      let bestSpotScore = -Infinity;
      for (let i = 0; i < lanes.length; i++) {
        const cy = lanes[i];
        const laneOpenness = Math.min(130, minOpponentDistToPoint(baseAhead, cy, opponents));
        const laneClear = scoreLaneClearance(ball.x, ball.y, baseAhead, cy, opponents, ball.radius);
        const yDiffFromBall = Math.abs(cy - ball.y);
        let matePenalty = 0;
        for (let j = 0; j < teammates.length; j++) {
          if (Math.hypot(baseAhead - teammates[j].x, cy - teammates[j].y) < 68) matePenalty += 55;
        }
        const backPostBonus = nearOppEndline && yDiffFromBall > 70 ? 40 : 0;
        const channelScore =
          laneOpenness * 0.7 +
          clamp(laneClear, -30, 45) * 1.1 +
          (yDiffFromBall > 55 ? 24 : -20) +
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
      // Defending phase off-ball: guard central lane between ball and own goal (plus home anchor)
      const shadowX = clamp(ball.x - atkDir * clamp(stadium.pitchWidth * 0.2, 85, 190), minX + 35, maxX - 35);
      const shadowY = centerY + (ball.y - centerY) * 0.42;
      desiredX = home.x * 0.45 + shadowX * 0.55;
      desiredY = home.y * 0.45 + shadowY * 0.55;
    }
  } else if (emergencyDefend && (isBlue ? bot.x < ball.x + 8 : bot.x > ball.x - 8)) {
    // Primary defender caught ahead of ball: sprint cleanly inside/around to goal-side
    const side = bot.y < predY ? -1 : 1;
    desiredX = isBlue ? Math.min(maxX, predX + 36) : Math.max(minX, predX - 36);
    desiredY = clamp(predY + side * 42, minY + 14, maxY - 14);
  } else {
    // Primary chaser / ball carrier: align cleanly behind (ball -> aimTarget) vector
    const kickApproachPoint =
      rawDist < 55
        ? { x: ball.x + ball.vx * 1.8, y: ball.y + ball.vy * 1.8 }
        : { x: predX, y: predY };
    const gx = kickApproachPoint.x - aimTargetX;
    const gy = kickApproachPoint.y - aimTargetY;
    const gDist = Math.hypot(gx, gy) || 1;
    const dirX = gx / gDist;
    const dirY = gy / gDist;

    const approachDist =
      intent === 'pass' || intent === 'shoot' ? (rawDist > 80 ? 25 : 19) : rawDist > 80 ? 24 : 16;
    desiredX = kickApproachPoint.x + dirX * approachDist;
    desiredY = kickApproachPoint.y + dirY * approachDist;

    // Orbit cleanly around the ball instead of pushing through it when misaligned
    if (rawDist > 0.5 && rawDist < bot.radius + ball.radius + 36) {
      const bx = (bot.x - ball.x) / rawDist;
      const by = (bot.y - ball.y) / rawDist;
      const alignApproach = bx * dirX + by * dirY;
      if (alignApproach < 0.45) {
        let side = avoidMemory.get(bot.id) ?? 1;
        if (ball.y - minY < 56) side = 1;
        else if (maxY - ball.y < 56) side = -1;

        let tanX = -by;
        let tanY = bx;
        const tanDot = tanX * dirX + tanY * dirY;
        if (Math.abs(tanDot) < 0.15) {
          // Head-on wrong side: use persistent side around the ball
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
        avoidMemory.set(bot.id, tanY >= 0 ? 1 : -1);
        const orbitR = bot.radius + ball.radius + 14;
        desiredX = ball.x + (bx * 0.42 + tanX * 0.92) * orbitR;
        desiredY = ball.y + (by * 0.42 + tanY * 0.92) * orbitR;
      }
    }
  }

  // Teammate anti-clumping separation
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

  desiredX = clamp(desiredX, minX, maxX);
  desiredY = clamp(desiredY, minY, maxY);

  // Weather- & speed-compensated PD steering for crisp cornering without skidding
  const velLook =
    (weather === 'snow' ? 3.4 : weather === 'rain' ? 2.9 : weather === 'sleet' ? 3.1 : 2.45) *
    (bot.powerup === 'speed' || bot.powerup === 'shrink' || bot.powerup === 'dash' || bot.powerup === 'star' ? 1.2 : 1.0);
  const dx = desiredX - (bot.x + bot.vx * velLook);
  const dy = desiredY - (bot.y + bot.vy * velLook);
  const dist = Math.hypot(dx, dy);

  let bits = 0;
  if (dist > 2.6) {
    const thresh = Math.max(1.7, dist * 0.15);
    if (dx < -thresh) bits |= INPUT_LEFT;
    else if (dx > thresh) bits |= INPUT_RIGHT;
    if (dy < -thresh) bits |= INPUT_UP;
    else if (dy > thresh) bits |= INPUT_DOWN;
  }

  // Rising-edge kick triggering (!bot.prevKick guarantees clean re-arming of kickArmed)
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
  const reachLimit = bot.radius + ball.radius + 7;

  let wantKick = false;
  if (ballDist <= reachLimit && safeFromOwnGoal && kickCooldownReady && !bot.prevKick) {
    if (intent === 'pass') {
      const reqAlign = underPressure || receivingIncomingPass
        ? 0.78
        : difficulty === 'pro' || difficulty === 'hard'
          ? 0.94
          : difficulty === 'medium'
            ? 0.9
            : 0.76;
      if (alignment >= reqAlign) {
        wantKick = true;
      }
    } else if (intent === 'shoot') {
      const closeBox = distToOppGoal < stadium.pitchWidth * 0.24;
      const reqAlign = closeBox
        ? difficulty === 'pro' || difficulty === 'hard'
          ? 0.68
          : 0.56
        : difficulty === 'pro'
          ? 0.8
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
      if (aimedAwayFromOwn && (alignment > 0.36 || isKeeper || minOppToBall < 54)) {
        wantKick = true;
      }
    }
  }

  if (wantKick) {
    bits |= INPUT_KICK;
    if (intent === 'pass') {
      avoidMemory.set(passCdKey, currentTick + Math.max(12, Math.round(28 / dtScale)));
    }
  }

  return { bits, speedScale: cfg.speedScale };
}
