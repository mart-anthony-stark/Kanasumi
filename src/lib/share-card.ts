export type ShareCardTheme = 'washi' | 'sumi' | 'transparent';
export type ShareCardAspect = 'square' | 'story';

export interface ShareStatItem {
  label: string;
  value: string;
  accent?: 'vermilion' | 'indigo' | 'amber' | 'moss';
}

export interface ShareCardPayload {
  game: 'kana-type' | 'kana-rush';
  title: string;
  subtitle: string;
  dateLabel: string;
  heroLabel: string;
  heroValue: string;
  heroSubtext?: string;
  isNewPb?: boolean;
  stats: ShareStatItem[];
  highlightBadge?: string;
  kanaSamples?: string[];
}

export interface RenderShareCardOptions {
  theme: ShareCardTheme;
  aspect: ShareCardAspect;
}

const SANS_FONT =
  '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const KANA_FONT =
  '"Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif';

interface ThemePalette {
  bg: string | null;
  cardSurface: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  vermilion: string;
  indigo: string;
  amber: string;
  moss: string;
  dotColor: string | null;
  shadowColor: string | null;
}

const PALETTES: Record<ShareCardTheme, ThemePalette> = {
  washi: {
    bg: '#FAF8F5',
    cardSurface: '#FFFFFF',
    cardBorder: 'rgba(28, 27, 24, 0.10)',
    textPrimary: '#1C1B18',
    textSecondary: '#6B675E',
    vermilion: '#E04F33',
    indigo: '#2B4C7E',
    amber: '#D97706',
    moss: '#4A7C59',
    dotColor: 'rgba(28, 27, 24, 0.045)',
    shadowColor: null,
  },
  sumi: {
    bg: '#141311',
    cardSurface: '#1E1C19',
    cardBorder: 'rgba(244, 240, 232, 0.12)',
    textPrimary: '#F4F0E8',
    textSecondary: '#A6A095',
    vermilion: '#E04F33',
    indigo: '#7BA4E0',
    amber: '#F59E0B',
    moss: '#6FA880',
    dotColor: 'rgba(244, 240, 232, 0.05)',
    shadowColor: null,
  },
  transparent: {
    bg: null,
    cardSurface: 'rgba(20, 19, 17, 0.42)',
    cardBorder: 'rgba(255, 255, 255, 0.24)',
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255, 255, 255, 0.80)',
    vermilion: '#FF6B4A',
    indigo: '#93C5FD',
    amber: '#FBBF24',
    moss: '#86EFAC',
    dotColor: null,
    shadowColor: 'rgba(0, 0, 0, 0.45)',
  },
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function getAccentColor(palette: ThemePalette, accent?: ShareStatItem['accent']): string {
  switch (accent) {
    case 'vermilion':
      return palette.vermilion;
    case 'indigo':
      return palette.indigo;
    case 'amber':
      return palette.amber;
    case 'moss':
      return palette.moss;
    default:
      return palette.textPrimary;
  }
}

export async function renderShareCardToBlob(
  payload: ShareCardPayload,
  options: RenderShareCardOptions
): Promise<Blob> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts if font loading check fails
    }
  }

  const width = 1080;
  const height = options.aspect === 'story' ? 1920 : 1080;
  const isStory = options.aspect === 'story';
  const palette = PALETTES[options.theme];

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context');
  }

  // 1. Background
  if (palette.bg) {
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, width, height);

    // Subtle warm radial glow in top-right corner
    const glow = ctx.createRadialGradient(
      width * 0.85,
      height * 0.12,
      40,
      width * 0.85,
      height * 0.12,
      width * 0.75
    );
    glow.addColorStop(0, options.theme === 'sumi' ? 'rgba(224, 79, 51, 0.16)' : 'rgba(224, 79, 51, 0.09)');
    glow.addColorStop(1, 'rgba(224, 79, 51, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Washi dot texture
    if (palette.dotColor) {
      ctx.fillStyle = palette.dotColor;
      const step = 32;
      for (let gx = 16; gx < width; gx += step) {
        for (let gy = 16; gy < height; gy += step) {
          ctx.beginPath();
          ctx.arc(gx, gy, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  } else {
    ctx.clearRect(0, 0, width, height);
  }

  // Decorative background kana watermark (for non-transparent themes)
  if (options.theme !== 'transparent') {
    ctx.save();
    ctx.font = `700 ${isStory ? 440 : 340}px ${KANA_FONT}`;
    ctx.fillStyle =
      options.theme === 'sumi'
        ? 'rgba(244, 240, 232, 0.03)'
        : 'rgba(28, 27, 24, 0.035)';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const watermarkChar = payload.game === 'kana-rush' ? '祭' : '墨';
    ctx.fillText(watermarkChar, width - 40, isStory ? height * 0.34 : height * 0.42);
    ctx.restore();
  }

  const applyShadow = (enable: boolean) => {
    if (enable && palette.shadowColor) {
      ctx.shadowColor = palette.shadowColor;
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 3;
    } else {
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
    }
  };

  const padX = 72;
  const contentW = width - padX * 2;
  // Vertical spacing tuned for both 1:1 (1080px) and 9:16 (1920px)
  const topY = isStory ? 190 : 54;

  // 2. Top Brand Bar (Hanko Stamp + KANASUMI + Mode Pill)
  applyShadow(options.theme === 'transparent');
  const stampSize = isStory ? 80 : 74;
  drawRoundedRect(ctx, padX, topY, stampSize, stampSize, 20);
  ctx.fillStyle = palette.vermilion;
  ctx.fill();

  applyShadow(false);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${isStory ? 40 : 38}px ${KANA_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('墨', padX + stampSize / 2, topY + stampSize / 2 + 2);

  applyShadow(options.theme === 'transparent');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = palette.textPrimary;
  ctx.font = `800 ${isStory ? 34 : 30}px ${SANS_FONT}`;
  ctx.fillText('KANASUMI', padX + stampSize + 22, topY + 6);

  ctx.fillStyle = palette.textSecondary;
  ctx.font = `600 ${isStory ? 26 : 24}px ${SANS_FONT}`;
  ctx.fillText(payload.dateLabel, padX + stampSize + 22, topY + (isStory ? 46 : 42));

  // Mode Badge on top-right
  const badgeText = payload.game === 'kana-rush' ? 'KANA RUSH' : 'KANA TYPE';
  ctx.font = `800 ${isStory ? 26 : 24}px ${SANS_FONT}`;
  const badgeTextW = ctx.measureText(badgeText).width;
  const badgeW = badgeTextW + 44;
  const badgeH = isStory ? 54 : 50;
  const badgeX = width - padX - badgeW;
  const badgeY = topY + 10;

  drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, badgeH / 2);
  ctx.fillStyle =
    options.theme === 'transparent'
      ? 'rgba(255, 255, 255, 0.16)'
      : 'rgba(224, 79, 51, 0.12)';
  ctx.fill();
  ctx.strokeStyle =
    options.theme === 'transparent'
      ? 'rgba(255, 255, 255, 0.35)'
      : 'rgba(224, 79, 51, 0.30)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = options.theme === 'transparent' ? '#FFFFFF' : palette.vermilion;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, badgeX + badgeW / 2, badgeY + badgeH / 2 + 1);

  // 3. Title & Subtitle
  const titleY = topY + (isStory ? 156 : 98);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = palette.textPrimary;
  ctx.font = `800 ${isStory ? 62 : 50}px ${SANS_FONT}`;
  ctx.fillText(payload.title, padX, titleY);

  ctx.fillStyle = palette.textSecondary;
  ctx.font = `600 ${isStory ? 34 : 28}px ${SANS_FONT}`;
  ctx.fillText(payload.subtitle, padX, titleY + (isStory ? 80 : 60));

  // Accent divider line
  const dividerY = titleY + (isStory ? 148 : 104);
  drawRoundedRect(ctx, padX, dividerY, 132, 7, 3.5);
  ctx.fillStyle = palette.vermilion;
  ctx.fill();

  // 4. Hero Metric (Strava-style big stat)
  const heroY = dividerY + (isStory ? 80 : 28);
  ctx.fillStyle = palette.textSecondary;
  ctx.font = `700 ${isStory ? 28 : 24}px ${SANS_FONT}`;
  ctx.fillText(payload.heroLabel.toUpperCase(), padX, heroY);

  ctx.fillStyle = palette.vermilion;
  ctx.font = `900 ${isStory ? 180 : 130}px ${SANS_FONT}`;
  ctx.fillText(payload.heroValue, padX, heroY + (isStory ? 38 : 30));

  let afterHeroY = heroY + (isStory ? 236 : 168);

  if (payload.heroSubtext || payload.isNewPb) {
    let curX = padX;
    if (payload.isNewPb) {
      const pbLabel = '★ NEW PERSONAL BEST';
      ctx.font = `800 ${isStory ? 26 : 22}px ${SANS_FONT}`;
      const pbW = ctx.measureText(pbLabel).width + 34;
      const pbH = isStory ? 48 : 42;
      drawRoundedRect(ctx, curX, afterHeroY, pbW, pbH, pbH / 2);
      ctx.fillStyle =
        options.theme === 'transparent'
          ? 'rgba(251, 191, 36, 0.25)'
          : 'rgba(217, 119, 6, 0.15)';
      ctx.fill();
      ctx.fillStyle = palette.amber;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pbLabel, curX + pbW / 2, afterHeroY + pbH / 2);
      curX += pbW + 18;
    }

    if (payload.heroSubtext) {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = palette.textSecondary;
      ctx.font = `600 ${isStory ? 32 : 28}px ${SANS_FONT}`;
      ctx.fillText(payload.heroSubtext, curX, afterHeroY + (isStory ? 24 : 21));
    }
    afterHeroY += isStory ? 78 : 54;
  }

  // 5. Secondary Stats Grid
  const gridY = afterHeroY + (isStory ? 52 : 14);
  const cols = 2;
  const gap = isStory ? 24 : 18;
  const cellW = (contentW - gap * (cols - 1)) / cols;
  const cellH = isStory ? 204 : 138;

  payload.stats.slice(0, 4).forEach((stat, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const cx = padX + col * (cellW + gap);
    const cy = gridY + row * (cellH + gap);

    applyShadow(false);
    drawRoundedRect(ctx, cx, cy, cellW, cellH, isStory ? 28 : 24);
    ctx.fillStyle = palette.cardSurface;
    ctx.fill();
    ctx.strokeStyle = palette.cardBorder;
    ctx.lineWidth = 2;
    ctx.stroke();

    applyShadow(options.theme === 'transparent');
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = palette.textSecondary;
    ctx.font = `700 ${isStory ? 26 : 22}px ${SANS_FONT}`;
    ctx.fillText(stat.label.toUpperCase(), cx + 28, cy + (isStory ? 28 : 20));

    ctx.fillStyle = getAccentColor(palette, stat.accent);
    ctx.font = `800 ${isStory ? 72 : 58}px ${SANS_FONT}`;
    ctx.fillText(stat.value, cx + 28, cy + (isStory ? 76 : 54));
  });

  const rows = Math.ceil(Math.min(payload.stats.length, 4) / cols);
  let nextY = gridY + rows * (cellH + gap) + (isStory ? 44 : 18);

  // 6. Optional Kana Strip / Highlight Badge (rendered in both Square and Story)
  if (payload.kanaSamples && payload.kanaSamples.length > 0) {
    const stripH = isStory ? 148 : 122;
    applyShadow(false);
    drawRoundedRect(ctx, padX, nextY, contentW, stripH, isStory ? 28 : 24);
    ctx.fillStyle = palette.cardSurface;
    ctx.fill();
    ctx.strokeStyle = palette.cardBorder;
    ctx.lineWidth = 2;
    ctx.stroke();

    applyShadow(options.theme === 'transparent');
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = palette.vermilion;
    ctx.font = `700 ${isStory ? 24 : 21}px ${SANS_FONT}`;
    ctx.fillText(
      payload.highlightBadge ?? 'PRACTICED KANA',
      padX + 28,
      nextY + (isStory ? 24 : 18)
    );

    ctx.fillStyle = palette.textPrimary;
    ctx.font = `700 ${isStory ? 50 : 44}px ${KANA_FONT}`;
    ctx.fillText(
      payload.kanaSamples.slice(0, 8).join('   '),
      padX + 28,
      nextY + (isStory ? 64 : 52)
    );
    nextY += stripH + 20;
  } else if (payload.highlightBadge) {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = palette.moss;
    ctx.font = `700 ${isStory ? 30 : 26}px ${SANS_FONT}`;
    ctx.fillText(payload.highlightBadge, padX, nextY + 6);
  }

  // 7. Footer
  const footerY = height - (isStory ? 116 : 52);
  applyShadow(options.theme === 'transparent');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = palette.textSecondary;
  ctx.font = `600 ${isStory ? 28 : 25}px ${SANS_FONT}`;
  ctx.fillText('Interactive Hiragana & Katakana Mastery', padX, footerY);

  ctx.textAlign = 'right';
  ctx.fillStyle = palette.textPrimary;
  ctx.font = `800 ${isStory ? 28 : 26}px ${SANS_FONT}`;
  ctx.fillText('KanaSumi', width - padX, footerY);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to export PNG image'));
    }, 'image/png');
  });
}
