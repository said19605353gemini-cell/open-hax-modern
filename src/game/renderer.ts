import {
  BallEntity,
  FieldPowerup,
  GameSettings,
  GoalParticle,
  OffsideVisual,
  PlayerEntity,
  PowerupType,
  StadiumConfig,
  Team,
  WeatherType
} from '../types';

const POWERUP_ORB_STYLES: Record<PowerupType, { bg: string; ring: string; icon: string }> = {
  hawk: { bg: 'rgba(250, 204, 21, 0.28)', ring: '#facc15', icon: '🦅' },
  fire: { bg: 'rgba(249, 115, 22, 0.32)', ring: '#f97316', icon: '🔥' },
  speed: { bg: 'rgba(56, 189, 248, 0.30)', ring: '#38bdf8', icon: '⚡' },
  magnet: { bg: 'rgba(192, 132, 252, 0.30)', ring: '#c084fc', icon: '🧲' },
  giant: { bg: 'rgba(74, 222, 128, 0.30)', ring: '#4ade80', icon: '🛡️' },
  freeze: { bg: 'rgba(103, 232, 249, 0.30)', ring: '#22d3ee', icon: '❄️' },
  curve: { bg: 'rgba(168, 85, 247, 0.30)', ring: '#a855f7', icon: '🌀' },
  dash: { bg: 'rgba(236, 72, 153, 0.30)', ring: '#ec4899', icon: '🚀' },
  shrink: { bg: 'rgba(20, 184, 166, 0.30)', ring: '#14b8a6', icon: '🐜' },
  longshot: { bg: 'rgba(132, 204, 22, 0.30)', ring: '#84cc16', icon: '🎯' },
  heavy: { bg: 'rgba(244, 63, 94, 0.32)', ring: '#f43f5e', icon: '🦏' },
  star: { bg: 'rgba(234, 179, 8, 0.34)', ring: '#fde047', icon: '🌟' }
};

const POWERUP_AURA_COLORS: Record<PowerupType, string> = {
  hawk: '#facc15',
  fire: '#f97316',
  speed: '#38bdf8',
  magnet: '#c084fc',
  giant: '#4ade80',
  freeze: '#22d3ee',
  curve: '#a855f7',
  dash: '#ec4899',
  shrink: '#14b8a6',
  longshot: '#84cc16',
  heavy: '#f43f5e',
  star: '#fde047'
};

const BEACH_COLORS = ['#ef4444', '#facc15', '#3b82f6', '#ffffff', '#22c55e', '#f97316'];

interface ChoreoConfetti {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  phase: number;
  spin: number;
}

interface ChoreoFlare {
  x: number;
  y: number;
  color: string;
  smokeDirY: number;
}

interface ChoreoSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  isSmoke: boolean;
}

interface ChoreoState {
  team: Team | 'both';
  fullGoal: boolean;
  startedAt: number;
  until: number;
  confetti: ChoreoConfetti[];
  flares: ChoreoFlare[];
  sparks: ChoreoSpark[];
}

export class CanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgCanvas: HTMLCanvasElement;
  private bgCtx: CanvasRenderingContext2D;
  private grassImage: HTMLImageElement | null = null;
  private grassLoaded = false;
  private cachedBgKey = '';
  private currentScale = 1;
  private trailPoints: Array<{ x: number; y: number }> = [];
  private weatherParticles: Array<{ x: number; y: number; vx: number; vy: number; size: number; kind: 'rain' | 'snow' }> = [];
  private weatherTracks: Array<{ x: number; y: number; r: number; alpha: number; kind: 'rain' | 'snow' | 'sleet' }> = [];
  private lastRenderedWeather: WeatherType = 'clear';
  private choreo: ChoreoState | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) {
      throw new Error('2D Canvas context olusturulamadi.');
    }
    this.ctx = context;

    this.bgCanvas = document.createElement('canvas');
    const bgCtx = this.bgCanvas.getContext('2d', { alpha: false });
    if (!bgCtx) {
      throw new Error('Offscreen Canvas context olusturulamadi.');
    }
    this.bgCtx = bgCtx;

    this.preloadGrass();
  }

  private preloadGrass(): void {
    const img = new Image();
    img.onload = () => {
      this.grassImage = img;
      this.grassLoaded = true;
      this.cachedBgKey = ''; // Force cache rebuild with texture
    };
    img.src = './img/grass.png';
  }

  private renderWeatherGround(
    ctx: CanvasRenderingContext2D,
    stadium: StadiumConfig,
    players: PlayerEntity[],
    ball: BallEntity,
    weather: 'rain' | 'snow' | 'sleet' | 'sunny' | 'night',
    isLowEnd = false
  ): void {
    if (this.lastRenderedWeather !== weather) {
      this.weatherParticles.length = 0;
      this.lastRenderedWeather = weather;
    }
    if (weather === 'sunny') {
      ctx.save();
      const grad = ctx.createRadialGradient(
        stadium.pitchX + stadium.pitchWidth * 0.25,
        stadium.pitchY + stadium.pitchHeight * 0.2,
        40,
        stadium.pitchX + stadium.pitchWidth * 0.5,
        stadium.pitchY + stadium.pitchHeight * 0.5,
        stadium.pitchWidth * 0.85
      );
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.22)');
      grad.addColorStop(1, 'rgba(251, 191, 36, 0.04)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, stadium.canvasWidth, stadium.canvasHeight);
      ctx.restore();
      return;
    }
    if (weather === 'night') {
      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
      ctx.fillRect(0, 0, stadium.canvasWidth, stadium.canvasHeight);
      const glow = ctx.createRadialGradient(
        stadium.pitchX + stadium.pitchWidth * 0.5,
        stadium.pitchY + stadium.pitchHeight * 0.5,
        60,
        stadium.pitchX + stadium.pitchWidth * 0.5,
        stadium.pitchY + stadium.pitchHeight * 0.5,
        stadium.pitchWidth * 0.65
      );
      glow.addColorStop(0, 'rgba(226, 232, 240, 0.14)');
      glow.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(stadium.pitchX, stadium.pitchY, stadium.pitchWidth, stadium.pitchHeight);
      ctx.restore();
      return;
    }
    const perfLight = weather === 'rain' || weather === 'snow' || weather === 'sleet';
    if (perfLight) {
      ctx.save();
      ctx.fillStyle =
        weather === 'snow' ? 'rgba(226, 238, 255, 0.14)' :
        weather === 'sleet' ? 'rgba(30, 41, 59, 0.14)' :
        'rgba(15, 23, 42, 0.14)';
      ctx.fillRect(stadium.pitchX, stadium.pitchY, stadium.pitchWidth, stadium.pitchHeight);

      for (let i = 0; i < players.length; i++) {
        const p = players[i];
        if (p.team !== 'red' && p.team !== 'blue') continue;
        if (p.vx * p.vx + p.vy * p.vy > 0.12 && Math.random() < 0.4) {
          this.weatherTracks.push({ x: p.x, y: p.y, r: p.radius * 0.42, alpha: 0.36, kind: weather });
        }
      }
      if (ball.vx * ball.vx + ball.vy * ball.vy > 0.25 && Math.random() < 0.5) {
        this.weatherTracks.push({ x: ball.x, y: ball.y, r: ball.radius * 0.46, alpha: 0.34, kind: weather });
      }
      const maxTracks = isLowEnd ? 80 : 160;
      if (this.weatherTracks.length > maxTracks) {
        this.weatherTracks.splice(0, this.weatherTracks.length - maxTracks);
      }

      ctx.fillStyle =
        weather === 'snow' ? 'rgba(255, 255, 255, 0.16)' :
        weather === 'sleet' ? 'rgba(203, 224, 248, 0.16)' :
        'rgba(147, 197, 253, 0.18)';
      ctx.beginPath();
      for (let i = this.weatherTracks.length - 1; i >= 0; i--) {
        const t = this.weatherTracks[i];
        t.alpha -= 0.007;
        if (t.alpha <= 0) {
          this.weatherTracks.splice(i, 1);
          continue;
        }
        ctx.moveTo(t.x + t.r, t.y);
        ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
      }
      ctx.fill();

      const targetCount =
        weather === 'rain' ? (isLowEnd ? 48 : 85) :
        weather === 'sleet' ? (isLowEnd ? 56 : 96) :
        (isLowEnd ? 42 : 76);
      if (this.weatherParticles.length > targetCount) {
        this.weatherParticles.length = targetCount;
      }
      while (this.weatherParticles.length < targetCount) {
        const idx = this.weatherParticles.length;
        const pKind: 'rain' | 'snow' =
          weather === 'rain' ? 'rain' :
          weather === 'snow' ? 'snow' :
          (idx % 9 < 5 ? 'rain' : 'snow');
        this.weatherParticles.push({
          x: Math.random() * stadium.canvasWidth,
          y: Math.random() * stadium.canvasHeight,
          vx: pKind === 'rain'
            ? -2.1
            : weather === 'sleet'
              ? -1.0 + (Math.random() - 0.5) * 0.6
              : (Math.random() - 0.5) * 0.55,
          vy: pKind === 'rain'
            ? 9 + Math.random() * 4
            : weather === 'sleet'
              ? 2.4 + Math.random() * 1.4
              : 1.0 + Math.random() * 1.0,
          size: pKind === 'rain' ? 9 + Math.random() * 3 : 0.75 + Math.random() * 0.95,
          kind: pKind
        });
      }

      if (weather === 'rain' || weather === 'sleet') {
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.40)';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        for (let i = 0; i < this.weatherParticles.length; i++) {
          const pt = this.weatherParticles[i];
          if (pt.kind !== 'rain') continue;
          pt.x += pt.vx;
          pt.y += pt.vy;
          if (pt.y > stadium.canvasHeight || pt.x < 0) {
            pt.x = Math.random() * stadium.canvasWidth;
            pt.y = -10;
          }
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(pt.x + pt.vx * 1.15, pt.y + pt.size);
        }
        ctx.stroke();
      }
      if (weather === 'snow' || weather === 'sleet') {
        ctx.fillStyle = weather === 'sleet' ? 'rgba(241, 245, 249, 0.72)' : 'rgba(255, 255, 255, 0.76)';
        ctx.beginPath();
        for (let i = 0; i < this.weatherParticles.length; i++) {
          const pt = this.weatherParticles[i];
          if (pt.kind !== 'snow') continue;
          pt.x += pt.vx + (isLowEnd ? 0 : Math.sin(pt.y * 0.035 + i) * 0.25);
          pt.y += pt.vy;
          if (pt.y > stadium.canvasHeight || pt.x < -8 || pt.x > stadium.canvasWidth + 8) {
            pt.x = Math.random() * stadium.canvasWidth;
            pt.y = -6;
          }
          ctx.moveTo(pt.x + pt.size, pt.y);
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private ensureConfig(stadium: StadiumConfig, settings: GameSettings): void {
    const dpr = Math.max(0.5, Math.min(3, Number(settings.resolution) || 1));
    const key = [
      stadium.id,
      settings.grassDetail,
      dpr,
      settings.antialias ? 1 : 0,
      settings.perfBoost ? 1 : 0,
      settings.showGoalNets !== false ? 1 : 0,
      settings.goalNetStyle || 'classic',
      settings.goalPostStyle || 'classic',
      settings.crowdEnabled !== false ? 1 : 0,
      this.grassLoaded ? 1 : 0
    ].join('|');

    if (key === this.cachedBgKey) {
      return;
    }

    this.cachedBgKey = key;
    this.currentScale = dpr;

    const pw = Math.round(stadium.canvasWidth * dpr);
    const ph = Math.round(stadium.canvasHeight * dpr);

    if (this.canvas.width !== pw || this.canvas.height !== ph) {
      this.canvas.width = pw;
      this.canvas.height = ph;
    }
    this.canvas.style.setProperty('--canvas-w', stadium.canvasWidth + 'px');
    this.canvas.style.setProperty('--canvas-ar', String(stadium.canvasWidth / stadium.canvasHeight));
    this.canvas.style.aspectRatio = `${stadium.canvasWidth} / ${stadium.canvasHeight}`;

    this.bgCanvas.width = pw;
    this.bgCanvas.height = ph;

    this.ctx.imageSmoothingEnabled = settings.antialias;
    this.bgCtx.imageSmoothingEnabled = settings.antialias;

    this.drawStaticStadium(stadium, settings, dpr);
  }

  private drawStaticStadium(stadium: StadiumConfig, settings: GameSettings, scale: number): void {
    const ctx = this.bgCtx;
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    // Outer stadium apron matching haxball.com/play olive green (#6a8553)
    ctx.fillStyle = '#6a8553';
    ctx.fillRect(0, 0, stadium.canvasWidth, stadium.canvasHeight);

    const { pitchX, pitchY, pitchWidth, pitchHeight, goalHalfHeight, goalDepth } = stadium;
    const cx = pitchX + pitchWidth / 2;
    const cy = pitchY + pitchHeight / 2;
    const isNight = settings.grassDetail === 'night_neon';
    const isArena = settings.grassDetail === 'arena_pro';
    const isRetro = settings.grassDetail === 'retro_arcade';
    const isHd = !settings.perfBoost && (settings.grassDetail === 'hd_stadium' || isNight || isArena);

    // Pitch surface
    if (isNight) {
      this.drawDiagonalStripes(ctx, pitchX, pitchY, pitchWidth, pitchHeight, '#1b3b2b', '#204533');
    } else if (isArena) {
      this.drawDiagonalStripes(ctx, pitchX, pitchY, pitchWidth, pitchHeight, '#2d6a4f', '#255c44');
    } else if (isRetro) {
      this.drawDiagonalStripes(ctx, pitchX, pitchY, pitchWidth, pitchHeight, '#578a34', '#4d7d2c');
    } else if (settings.grassDetail === 'hd_stadium') {
      this.drawDiagonalStripes(ctx, pitchX, pitchY, pitchWidth, pitchHeight, '#718c5a', '#688251');
    } else if (settings.grassDetail === 'standard' && this.grassImage) {
      const pattern = ctx.createPattern(this.grassImage, 'repeat');
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(pitchX, pitchY, pitchWidth, pitchHeight);
      } else {
        this.drawDiagonalStripes(ctx, pitchX, pitchY, pitchWidth, pitchHeight, '#718c5a', '#688251');
      }
    } else {
      ctx.fillStyle = '#718c5a';
      ctx.fillRect(pitchX, pitchY, pitchWidth, pitchHeight);
    }

    // HD Stadium extras: penalty boxes, corner arcs, net mesh, and floodlight vignette (cached once!)
    if (isHd) {
      const boxW = Math.round(pitchWidth * 0.14);
      const boxH = Math.round(goalHalfHeight * 2.15);
      ctx.strokeStyle = isNight || isArena ? 'rgba(167, 243, 208, 0.58)' : 'rgba(255, 255, 255, 0.52)';
      ctx.lineWidth = 2;
      ctx.strokeRect(pitchX, cy - boxH / 2, boxW, boxH);
      ctx.strokeRect(pitchX + pitchWidth - boxW, cy - boxH / 2, boxW, boxH);

      // Corner arcs
      const cr = 14;
      ctx.beginPath();
      ctx.arc(pitchX, pitchY, cr, 0, Math.PI / 2);
      ctx.moveTo(pitchX + pitchWidth - cr, pitchY);
      ctx.arc(pitchX + pitchWidth, pitchY, cr, Math.PI / 2, Math.PI);
      ctx.moveTo(pitchX, pitchY + pitchHeight - cr);
      ctx.arc(pitchX, pitchY + pitchHeight, cr, -Math.PI / 2, 0);
      ctx.moveTo(pitchX + pitchWidth, pitchY + pitchHeight - cr);
      ctx.arc(pitchX + pitchWidth, pitchY + pitchHeight, cr, Math.PI, Math.PI * 1.5);
      ctx.stroke();

      if (settings.showGoalNets !== false) {
        // Goal net crosshatch mesh (style-aware)
        ctx.save();
        const netStyle = settings.goalNetStyle || 'classic';
        const leftColor =
          netStyle === 'team' ? 'rgba(239, 68, 68, 0.36)' :
          netStyle === 'neon' ? 'rgba(34, 211, 238, 0.42)' :
          netStyle === 'gold' ? 'rgba(250, 204, 21, 0.38)' :
          'rgba(255, 255, 255, 0.24)';
        const rightColor =
          netStyle === 'team' ? 'rgba(59, 130, 246, 0.36)' :
          netStyle === 'neon' ? 'rgba(232, 121, 249, 0.42)' :
          netStyle === 'gold' ? 'rgba(250, 204, 21, 0.38)' :
          'rgba(255, 255, 255, 0.24)';
        ctx.lineWidth = netStyle === 'neon' ? 1.4 : 1;

        const drawNetSide = (x0: number, x1: number, color: string) => {
          ctx.strokeStyle = color;
          if (netStyle === 'diamond') {
            for (let y = cy - goalHalfHeight; y < cy + goalHalfHeight; y += 12) {
              ctx.beginPath();
              ctx.moveTo(x0, y);
              ctx.lineTo(x1, Math.min(cy + goalHalfHeight, y + 12));
              ctx.moveTo(x1, y);
              ctx.lineTo(x0, Math.min(cy + goalHalfHeight, y + 12));
              ctx.stroke();
            }
          } else {
            for (let y = cy - goalHalfHeight + 8; y < cy + goalHalfHeight; y += 10) {
              ctx.beginPath();
              ctx.moveTo(x0, y);
              ctx.lineTo(x1, y);
              ctx.stroke();
            }
            for (let x = x0 + 8; x < x1; x += 10) {
              ctx.beginPath();
              ctx.moveTo(x, cy - goalHalfHeight);
              ctx.lineTo(x, cy + goalHalfHeight);
              ctx.stroke();
            }
          }
        };
        drawNetSide(pitchX - goalDepth, pitchX, leftColor);
        drawNetSide(pitchX + pitchWidth, pitchX + pitchWidth + goalDepth, rightColor);
        ctx.restore();
      }

      if (settings.crowdEnabled !== false) {
        // Stadium stands & spectators along top and bottom sidelines
        ctx.save();
        const standTopY = Math.max(8, pitchY - 24);
        const standBotY = Math.min(stadium.canvasHeight - 8, pitchY + pitchHeight + 24);
        const fanPalette = ['#ef4444', '#3b82f6', '#f8fafc', '#facc15', '#22c55e', '#e11d48'];
        const now = performance.now() * 0.004;
        const step = 18;
        for (let x = pitchX + 16, idx = 0; x <= pitchX + pitchWidth - 16; x += step, idx++) {
          const colorTop = fanPalette[idx % fanPalette.length];
          const colorBot = fanPalette[(idx + 3) % fanPalette.length];
          const bobTop = Math.sin(now + idx * 0.9) * 1.4;
          const bobBot = Math.cos(now + idx * 1.1) * 1.4;

          ctx.fillStyle = colorTop;
          ctx.beginPath();
          ctx.arc(x, standTopY + bobTop, 4.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = colorBot;
          ctx.beginPath();
          ctx.arc(x, standBotY + bobBot, 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Subtle stadium floodlight radial vignette
      const grad = ctx.createRadialGradient(cx, cy, pitchHeight * 0.25, cx, cy, pitchWidth * 0.68);
      grad.addColorStop(0, isNight || isArena ? 'rgba(110, 231, 183, 0.09)' : 'rgba(255, 255, 240, 0.08)');
      grad.addColorStop(1, isNight || isArena ? 'rgba(0, 0, 0, 0.42)' : 'rgba(0, 0, 0, 0.18)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, stadium.canvasWidth, stadium.canvasHeight);
    }

    // Subtle shaded goal interiors
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    ctx.fillRect(pitchX - goalDepth, cy - goalHalfHeight, goalDepth, goalHalfHeight * 2);
    ctx.fillRect(pitchX + pitchWidth, cy - goalHalfHeight, goalDepth, goalHalfHeight * 2);

    // Center circle and kickoff spot
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.86)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, stadium.centerCircleRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();

    // Goal mouth dashed trigger line
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(pitchX, cy - goalHalfHeight);
    ctx.lineTo(pitchX, cy + goalHalfHeight);
    ctx.moveTo(pitchX + pitchWidth, cy - goalHalfHeight);
    ctx.lineTo(pitchX + pitchWidth, cy + goalHalfHeight);
    ctx.stroke();
    ctx.restore();

    // Field boundary & center lines (haxball clean white) + rounded goal nets
    for (let i = 0; i < stadium.segments.length; i++) {
      const seg = stadium.segments[i];
      // Skip rectangular goal net segments so we draw HaxBall curved nets cleanly
      if (seg.mask === 'both' && seg.color === '#000000') continue;
      ctx.save();
      ctx.globalAlpha = seg.alpha * 0.72;
      ctx.strokeStyle = seg.color;
      ctx.lineWidth = seg.width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Smooth HaxBall rounded goal nets
    const rNet = Math.min(12, goalDepth * 0.65);
    const netStyle = settings.goalNetStyle || 'classic';
    const drawGoalNet = (gx: number, isRight: boolean) => {
      const dir = isRight ? 1 : -1;
      const backX = gx + dir * goalDepth;
      const yTop = cy - goalHalfHeight;
      const yBot = cy + goalHalfHeight;
      ctx.save();
      ctx.strokeStyle =
        netStyle === 'team' ? (isRight ? '#3b82f6' : '#ef4444') :
        netStyle === 'neon' ? (isRight ? '#e879f9' : '#22d3ee') :
        netStyle === 'gold' ? '#facc15' :
        '#000000';
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(gx, yTop);
      ctx.lineTo(backX - dir * rNet, yTop);
      ctx.quadraticCurveTo(backX, yTop, backX, yTop + rNet);
      ctx.lineTo(backX, yBot - rNet);
      ctx.quadraticCurveTo(backX, yBot, backX - dir * rNet, yBot);
      ctx.lineTo(gx, yBot);
      ctx.stroke();
      ctx.restore();
    };
    drawGoalNet(pitchX, false);
    drawGoalNet(pitchX + pitchWidth, true);

    // Goalposts (independent goalPostStyle)
    const postStyle = settings.goalPostStyle || 'classic';
    for (let i = 0; i < stadium.posts.length; i++) {
      const post = stadium.posts[i];
      const isHome = post.x <= cx;
      ctx.beginPath();
      ctx.arc(post.x, post.y, post.radius, 0, Math.PI * 2);
      ctx.fillStyle =
        postStyle === 'white' ? '#f8fafc' :
        postStyle === 'team' ? (isHome ? '#fca5a5' : '#93c5fd') :
        postStyle === 'neon' ? (isHome ? '#22d3ee' : '#e879f9') :
        postStyle === 'gold' ? '#facc15' :
        postStyle === 'carbon' ? '#1e293b' :
        (isHome ? '#ffcccc' : '#ccccff');
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle =
        postStyle === 'gold' ? '#b45309' :
        postStyle === 'carbon' ? '#94a3b8' :
        '#000000';
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawDiagonalStripes(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    c1: string,
    c2: string
  ): void {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = c1;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = c2;
    const stripeW = 46;
    const span = w + h + stripeW * 2;
    for (let d = -h; d < span; d += stripeW * 2) {
      ctx.beginPath();
      ctx.moveTo(x + d, y);
      ctx.lineTo(x + d + stripeW, y);
      ctx.lineTo(x + d + stripeW - h, y + h);
      ctx.lineTo(x + d - h, y + h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  render(
    stadium: StadiumConfig,
    players: PlayerEntity[],
    ball: BallEntity,
    particles: GoalParticle[],
    localPlayerIds: Set<string>,
    settings: GameSettings,
    alpha: number,
    fieldPowerup?: FieldPowerup | null,
    ballFire?: PowerupType | null,
    weather: WeatherType = 'clear',
    offsideInfo?: { liveLineX?: number | null; frozen?: OffsideVisual | null } | null
  ): void {
    this.ensureConfig(stadium, settings);

    const ctx = this.ctx;
    const scale = this.currentScale;

    // 1. Blit pre-rendered static pitch in one operation
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.bgCanvas, 0, 0);

    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    if (weather !== 'clear') {
      const lowEnd = settings.perfBoost || settings.resolution < 1;
      this.renderWeatherGround(ctx, stadium, players, ball, weather, lowEnd);
    } else if (this.lastRenderedWeather !== 'clear') {
      this.lastRenderedWeather = 'clear';
      this.weatherParticles.length = 0;
    }

    // 1.5 Render live offside line or VAR offside freeze lines
    if (offsideInfo?.frozen) {
      const fz = offsideInfo.frozen;
      ctx.save();
      const xMin = Math.min(fz.lineX, fz.offenderX);
      const xW = Math.abs(fz.offenderX - fz.lineX);
      if (xW > 1) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.16)';
        ctx.fillRect(xMin, stadium.pitchY, xW, stadium.pitchHeight);
      }
      ctx.setLineDash([7, 5]);
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(fz.lineX, stadium.pitchY);
      ctx.lineTo(fz.lineX, stadium.pitchY + stadium.pitchHeight);
      ctx.stroke();

      ctx.strokeStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(fz.offenderX, stadium.pitchY);
      ctx.lineTo(fz.offenderX, stadium.pitchY + stadium.pitchHeight);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(fz.offenderX, fz.offenderY, 23, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      const badgeX = Math.max(stadium.pitchX + 52, Math.min(stadium.pitchX + stadium.pitchWidth - 52, fz.lineX));
      ctx.fillRect(badgeX - 42, stadium.pitchY + 6, 84, 20);
      ctx.font = '700 11px "Segoe UI", Arial, sans-serif';
      ctx.fillStyle = '#fde047';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🚩 VAR OFSAYT', badgeX, stadium.pitchY + 16);
      ctx.restore();
    } else if (typeof offsideInfo?.liveLineX === 'number' && !settings.perfBoost) {
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.30)';
      ctx.beginPath();
      ctx.moveTo(offsideInfo.liveLineX, stadium.pitchY);
      ctx.lineTo(offsideInfo.liveLineX, stadium.pitchY + stadium.pitchHeight);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Render particles (if enabled)
    if (settings.particles && !settings.perfBoost && particles.length > 0) {
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // 2.5 Render Field Powerup Orb
    if (fieldPowerup) {
      const pulse = 1 + Math.sin(performance.now() * 0.008) * 0.14;
      const st = POWERUP_ORB_STYLES[fieldPowerup.type];
      ctx.save();
      ctx.fillStyle = st.bg;
      ctx.beginPath();
      ctx.arc(fieldPowerup.x, fieldPowerup.y, 20 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = st.ring;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(fieldPowerup.x, fieldPowerup.y, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '16px "Segoe UI Emoji", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(st.icon, fieldPowerup.x, fieldPowerup.y + 1);
      ctx.restore();
    }

    // 3. Render players
    for (let i = 0; i < players.length; i++) {
      const p = players[i];
      if (p.team === 'spec') continue;

      const rx = p.prevX + (p.x - p.prevX) * alpha;
      const ry = p.prevY + (p.y - p.prevY) * alpha;
      const isLocal = localPlayerIds.has(p.id);
      const kickActive = settings.kickFlash && (p.kickArmed || p.kickFlashTicks > 0);

      if (settings.shadows) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
        ctx.beginPath();
        ctx.arc(rx + 2, ry + 3, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (p.powerup) {
        ctx.save();
        if (p.powerup === 'freeze') {
          ctx.setLineDash([6, 6]);
          ctx.strokeStyle = 'rgba(103, 232, 249, 0.22)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(rx, ry, 155, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.strokeStyle = POWERUP_AURA_COLORS[p.powerup] || '#facc15';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(rx, ry, p.radius + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (isLocal) {
        ctx.strokeStyle = kickActive ? 'rgba(255, 255, 255, 0.5)' : 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(rx, ry, p.radius + 9, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = p.customColor || (p.team === 'red' ? '#ea4141' : '#2d7eff');
      ctx.beginPath();
      ctx.arc(rx, ry, p.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = 2.2;
      ctx.strokeStyle = kickActive ? '#ffffff' : '#111111';
      ctx.stroke();

      // Upright avatar
      if (settings.showPlayerAvatars !== false) {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 13px "Segoe UI", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.avatar, rx, ry + 0.5);
      }

      // Active superpower icon badge on top-right edge of player
      if (p.powerup) {
        const pwStyle = POWERUP_ORB_STYLES[p.powerup];
        if (pwStyle) {
          ctx.save();
          ctx.font = '11px "Segoe UI Emoji", Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(pwStyle.icon, rx + p.radius * 0.78, ry - p.radius * 0.85);
          ctx.restore();
        }
      }

      // Nickname below players (with [BOT] indicator if AI)
      if (!isLocal || players.length > 2 || p.isBot) {
        const label = p.isBot ? '[BOT] ' + p.name : p.name;
        ctx.font = '600 12px "Segoe UI", Arial, sans-serif';
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillText(label, rx + 1, ry + p.radius + 11);
        ctx.fillStyle = p.isBot ? '#fde68a' : '#ffffff';
        ctx.fillText(label, rx, ry + p.radius + 10);
      }
    }

    // 4. Render ball (+ optional motion trail & 3D soccer ball style)
    const bx = ball.prevX + (ball.x - ball.prevX) * alpha;
    const by = ball.prevY + (ball.y - ball.prevY) * alpha;

    if (settings.ballTrail && !settings.perfBoost) {
      const spd = Math.hypot(ball.vx, ball.vy);
      if (spd > 2.4) {
        this.trailPoints.push({ x: bx, y: by });
        if (this.trailPoints.length > 10) this.trailPoints.shift();
      } else if (this.trailPoints.length > 0) {
        this.trailPoints.shift();
      }
      const trailRgb =
        settings.ballStyle === 'fire' ? '249, 115, 22' :
        settings.ballStyle === 'neon' ? '34, 211, 238' :
        settings.ballStyle === 'gold' ? '250, 204, 21' :
        settings.ballStyle === 'champions' ? '96, 165, 250' :
        settings.ballStyle === 'tennis' ? '163, 230, 53' :
        settings.ballStyle === 'beach' ? '244, 114, 182' :
        '255, 255, 255';
      for (let i = 0; i < this.trailPoints.length; i++) {
        const tp = this.trailPoints[i];
        const ratio = (i + 1) / (this.trailPoints.length + 1);
        ctx.fillStyle = `rgba(${trailRgb}, ${(ratio * 0.34).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, ball.radius * (0.45 + ratio * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.trailPoints.length > 0) {
      this.trailPoints = [];
    }

    if (settings.shadows) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath();
      ctx.arc(bx + 2, by + 3, ball.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (ballFire) {
      ctx.save();
      const fireColor =
        ballFire === 'hawk' || ballFire === 'star' ? 'rgba(250, 204, 21, 0.44)' :
        ballFire === 'curve' ? 'rgba(168, 85, 247, 0.46)' :
        ballFire === 'freeze' ? 'rgba(34, 211, 238, 0.44)' :
        ballFire === 'longshot' ? 'rgba(132, 204, 22, 0.44)' :
        ballFire === 'heavy' ? 'rgba(244, 63, 94, 0.46)' :
        'rgba(239, 68, 68, 0.45)';
      ctx.fillStyle = fireColor;
      ctx.beginPath();
      ctx.arc(bx, by, ball.radius + 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const spinAngle = (bx + by) * 0.08;
    const style = settings.ballStyle;

    if (style === 'soccer') {
      const bGrad = ctx.createRadialGradient(bx - 3, by - 3, 1, bx, by, ball.radius);
      bGrad.addColorStop(0, '#ffffff');
      bGrad.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.arc(bx, by, ball.radius, 0, Math.PI * 2);
      ctx.fill();

      // Rotating classic soccer patches
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(bx, by, 2.8, 0, Math.PI * 2);
      ctx.fill();
      for (let k = 0; k < 5; k++) {
        const a = spinAngle + (k * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(bx + Math.cos(a) * (ball.radius * 0.62), by + Math.sin(a) * (ball.radius * 0.62), 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === 'champions') {
      const bGrad = ctx.createRadialGradient(bx - 3, by - 3, 1, bx, by, ball.radius);
      bGrad.addColorStop(0, '#ffffff');
      bGrad.addColorStop(1, '#dbeafe');
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.arc(bx, by, ball.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1d4ed8';
      for (let k = 0; k < 5; k++) {
        const a = spinAngle + (k * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(bx + Math.cos(a) * (ball.radius * 0.54), by + Math.sin(a) * (ball.radius * 0.54), 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === 'fire') {
      const fGrad = ctx.createRadialGradient(bx - 2, by - 2, 1, bx, by, ball.radius);
      fGrad.addColorStop(0, '#fef08a');
      fGrad.addColorStop(0.55, '#f97316');
      fGrad.addColorStop(1, '#dc2626');
      ctx.fillStyle = fGrad;
      ctx.beginPath();
      ctx.arc(bx, by, ball.radius, 0, Math.PI * 2);
      ctx.fill();
    } else if (style === 'neon') {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(bx, by, ball.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx, by, ball.radius * 0.58, spinAngle, spinAngle + Math.PI * 1.3);
      ctx.stroke();
    } else if (style === 'gold') {
      const gGrad = ctx.createRadialGradient(bx - 3, by - 3, 1, bx, by, ball.radius);
      gGrad.addColorStop(0, '#fef9c3');
      gGrad.addColorStop(0.5, '#facc15');
      gGrad.addColorStop(1, '#b45309');
      ctx.fillStyle = gGrad;
      ctx.beginPath();
      ctx.arc(bx, by, ball.radius, 0, Math.PI * 2);
      ctx.fill();
    } else if (style === 'beach') {
      for (let k = 0; k < 6; k++) {
        ctx.fillStyle = BEACH_COLORS[k];
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.arc(bx, by, ball.radius, spinAngle + (k * Math.PI) / 3, spinAngle + ((k + 1) * Math.PI) / 3);
        ctx.closePath();
        ctx.fill();
      }
    } else if (style === 'tennis') {
      ctx.fillStyle = '#bef264';
      ctx.beginPath();
      ctx.arc(bx, by, ball.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(bx, by, ball.radius * 0.65, spinAngle, spinAngle + Math.PI * 0.9);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(bx, by, ball.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.lineWidth = 2;
    ctx.strokeStyle = '#111111';
    ctx.stroke();

    if (this.choreo) {
      this.renderChoreography(ctx, stadium, settings, performance.now());
    }
  }

  clearChoreography(): void {
    this.choreo = null;
  }

  /**
   * Starts a multi-layered stadium choreography (tifo karton wave, pyrotechnic flares,
   * floodlight beams, and confetti shower) on goals or stadium chants.
   */
  triggerChoreography(team: Team | 'both', stadium: StadiumConfig, fullGoal = true): void {
    const palette =
      team === 'red'
        ? ['#ef4444', '#ffffff', '#facc15', '#f97316']
        : team === 'blue'
          ? ['#3b82f6', '#ffffff', '#22d3ee', '#facc15']
          : ['#ef4444', '#3b82f6', '#ffffff', '#facc15'];

    const topY = Math.max(10, stadium.pitchY - 14);
    const botY = Math.min(stadium.canvasHeight - 10, stadium.pitchY + stadium.pitchHeight + 14);
    const cy = stadium.pitchY + stadium.pitchHeight / 2;
    const leftX = Math.max(12, stadium.pitchX - 10);
    const rightX = Math.min(stadium.canvasWidth - 12, stadium.pitchX + stadium.pitchWidth + 10);

    const flares: ChoreoFlare[] = [
      { x: stadium.pitchX + stadium.pitchWidth * 0.22, y: topY, color: palette[0], smokeDirY: 1 },
      { x: stadium.pitchX + stadium.pitchWidth * 0.5, y: topY, color: palette[2], smokeDirY: 1 },
      { x: stadium.pitchX + stadium.pitchWidth * 0.78, y: topY, color: palette[3], smokeDirY: 1 },
      { x: stadium.pitchX + stadium.pitchWidth * 0.22, y: botY, color: palette[3], smokeDirY: -1 },
      { x: stadium.pitchX + stadium.pitchWidth * 0.5, y: botY, color: palette[2], smokeDirY: -1 },
      { x: stadium.pitchX + stadium.pitchWidth * 0.78, y: botY, color: palette[0], smokeDirY: -1 }
    ];

    if (fullGoal) {
      const goalSideX = team === 'red' ? leftX : team === 'blue' ? rightX : leftX;
      flares.push(
        { x: goalSideX, y: Math.max(topY + 18, cy - stadium.goalHalfHeight - 28), color: palette[0], smokeDirY: 0 },
        { x: goalSideX, y: Math.min(botY - 18, cy + stadium.goalHalfHeight + 28), color: palette[2], smokeDirY: 0 }
      );
    }

    const confetti: ChoreoConfetti[] = [];
    if (fullGoal) {
      const count = 88;
      for (let i = 0; i < count; i++) {
        const fromSide = i % 3 === 0;
        const x = fromSide
          ? (Math.random() < 0.5 ? stadium.pitchX + Math.random() * 40 : stadium.pitchX + stadium.pitchWidth - Math.random() * 40)
          : stadium.pitchX + Math.random() * stadium.pitchWidth;
        const y = fromSide ? Math.random() * stadium.canvasHeight * 0.75 : -Math.random() * 45;
        confetti.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 2.2,
          vy: 1.4 + Math.random() * 2.4,
          w: 5 + Math.random() * 4,
          h: 3 + Math.random() * 3,
          color: palette[i % palette.length],
          phase: Math.random() * Math.PI * 2,
          spin: 0.1 + Math.random() * 0.14
        });
      }
    }

    const now = performance.now();
    this.choreo = {
      team,
      fullGoal,
      startedAt: now,
      until: now + (fullGoal ? 3600 : 2800),
      confetti,
      flares,
      sparks: []
    };
  }

  private renderChoreography(
    ctx: CanvasRenderingContext2D,
    stadium: StadiumConfig,
    settings: GameSettings,
    now: number
  ): void {
    const ch = this.choreo;
    if (!ch || settings.goalChoreography === false) {
      this.choreo = null;
      return;
    }
    if (now >= ch.until) {
      this.choreo = null;
      return;
    }

    const elapsed = now - ch.startedAt;
    const remain = ch.until - now;
    const fade = Math.max(0, Math.min(1, remain / 650));
    const lowEnd = Boolean(settings.perfBoost || settings.resolution < 1);
    const tSec = elapsed * 0.001;

    const primaryColor =
      ch.team === 'red' ? '#ef4444' : ch.team === 'blue' ? '#3b82f6' : '#facc15';
    const accentColor = ch.team === 'blue' ? '#22d3ee' : '#facc15';
    const beamRgb =
      ch.team === 'red' ? '239, 68, 68' : ch.team === 'blue' ? '59, 130, 246' : '250, 204, 21';

    ctx.save();

    // 1. Initial goal stadium flash
    if (ch.fullGoal && elapsed < 260) {
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.2 * (1 - elapsed / 260)).toFixed(3)})`;
      ctx.fillRect(0, 0, stadium.canvasWidth, stadium.canvasHeight);
    }

    // 2. Sweeping corner spotlight beams
    const W = stadium.canvasWidth;
    const H = stadium.canvasHeight;
    const corners: Array<[number, number, number]> = lowEnd
      ? [[0, 0, 0.55], [W, H, Math.PI + 0.55]]
      : [[0, 0, 0.55], [W, 0, Math.PI - 0.55], [0, H, -0.55], [W, H, Math.PI + 0.55]];
    const beamLen = Math.hypot(W, H) * 0.72;
    for (let i = 0; i < corners.length; i++) {
      const [cx0, cy0, baseAng] = corners[i];
      const ang = baseAng + Math.sin(tSec * 3.1 + i * 1.4) * 0.36;
      const spread = 0.14;
      ctx.fillStyle = `rgba(${i % 2 === 0 ? beamRgb : '250, 204, 21'}, ${(0.11 * fade).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(cx0, cy0);
      ctx.lineTo(cx0 + Math.cos(ang - spread) * beamLen, cy0 + Math.sin(ang - spread) * beamLen);
      ctx.lineTo(cx0 + Math.cos(ang + spread) * beamLen, cy0 + Math.sin(ang + spread) * beamLen);
      ctx.closePath();
      ctx.fill();
    }

    // 3. Synchronized tribune tifo card wave & waving supporter flags
    const topY = Math.max(10, stadium.pitchY - 19);
    const botY = Math.min(H - 10, stadium.pitchY + stadium.pitchHeight + 19);
    const waveStep = lowEnd ? 26 : 18;
    const cardColors = [primaryColor, '#ffffff', accentColor];
    for (let x = stadium.pitchX + 18, idx = 0; x <= stadium.pitchX + stadium.pitchWidth - 18; x += waveStep, idx++) {
      const wave = Math.sin(tSec * 9 - idx * 0.45);
      const col = cardColors[idx % cardColors.length];
      ctx.globalAlpha = 0.88 * fade;
      ctx.fillStyle = col;

      // Top & bottom stadium karton cards / jumping tifo wave
      const yT = topY - Math.max(0, wave) * 5;
      const yB = botY + Math.max(0, -wave) * 5;
      ctx.fillRect(x - 5, yT - 3, 10, 6);
      ctx.fillRect(x - 5, yB - 3, 10, 6);

      // Waving triangular stadium flags every 3rd supporter
      if (idx % 3 === 0) {
        const flagWag = Math.sin(tSec * 14 + idx) * 4;
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.moveTo(x, yT - 2);
        ctx.lineTo(x + 9 + flagWag, yT - 8);
        ctx.lineTo(x, yT - 12);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(x, yB + 2);
        ctx.lineTo(x + 9 - flagWag, yB + 8);
        ctx.lineTo(x, yB + 12);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // 4. Pyrotechnic stadium flares (glow halo + sparks + light smoke)
    for (let i = 0; i < ch.flares.length; i++) {
      const fl = ch.flares[i];
      const flicker = 0.85 + Math.sin(tSec * 28 + i * 2.1) * 0.15;
      const glowR = (lowEnd ? 18 : 26) * flicker;
      const rg = ctx.createRadialGradient(fl.x, fl.y, 1, fl.x, fl.y, glowR);
      rg.addColorStop(0, '#ffffff');
      rg.addColorStop(0.28, fl.color);
      rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalAlpha = 0.9 * fade;
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, glowR, 0, Math.PI * 2);
      ctx.fill();

      if (ch.sparks.length < (lowEnd ? 40 : 120) && Math.random() < (lowEnd ? 0.28 : 0.65)) {
        const isSmoke = !lowEnd && Math.random() < 0.3;
        ch.sparks.push({
          x: fl.x + (Math.random() - 0.5) * 4,
          y: fl.y + (Math.random() - 0.5) * 4,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (fl.smokeDirY !== 0 ? fl.smokeDirY : (Math.random() - 0.5)) * (isSmoke ? 0.65 : 1.5) - Math.random() * 0.7,
          life: isSmoke ? 34 : 20,
          maxLife: isSmoke ? 34 : 20,
          color: isSmoke ? '#e2e8f0' : (Math.random() < 0.5 ? '#fde047' : fl.color),
          isSmoke
        });
      }
    }

    for (let i = ch.sparks.length - 1; i >= 0; i--) {
      const sp = ch.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life--;
      if (sp.life <= 0) {
        ch.sparks.splice(i, 1);
        continue;
      }
      const lr = sp.life / sp.maxLife;
      ctx.globalAlpha = (sp.isSmoke ? 0.22 : 0.85) * lr * fade;
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.isSmoke ? 5.5 + (1 - lr) * 5 : 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Tumbling goal confetti ribbons
    const maxConf = Math.min(ch.confetti.length, lowEnd ? 36 : ch.confetti.length);
    for (let i = 0; i < maxConf; i++) {
      const cf = ch.confetti[i];
      cf.x += cf.vx + Math.sin(cf.phase) * 0.75;
      cf.y += cf.vy;
      cf.phase += cf.spin;
      if (cf.y > H + 10) cf.y = -8;
      if (cf.x < 0) cf.x += W;
      else if (cf.x > W) cf.x -= W;

      ctx.globalAlpha = 0.9 * fade;
      ctx.fillStyle = cf.color;
      const rw = Math.max(1.5, Math.abs(Math.cos(cf.phase)) * cf.w);
      ctx.fillRect(cf.x - rw / 2, cf.y - cf.h / 2, rw, cf.h);
    }

    ctx.restore();
  }
}
