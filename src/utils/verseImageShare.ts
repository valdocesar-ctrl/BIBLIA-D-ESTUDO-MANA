export type VerseCardFormat = 'square' | 'story' | 'portrait';

export interface VerseImageOptions {
  text: string;
  reference: string;
  versionLabel?: string;
  themeLabel?: string;
  imageUrl?: string;
  format?: VerseCardFormat;
  variant?: 'editorial' | 'photo';
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(candidate).width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = candidate;
      }
    }
    if (currentLine) lines.push(currentLine);
  }

  return lines;
}

/**
 * Renderiza o cartão do versículo nos formatos Quadrado (1080x1080),
 * Vertical / Stories (1080x1920) ou Retrato 4:5 (1080x1350).
 */
export async function renderVerseCardBlob(options: VerseImageOptions): Promise<Blob> {
  const {
    text,
    reference,
    versionLabel = 'NVT',
    themeLabel = 'Bíblia de Estudo Maná',
    imageUrl,
    format = imageUrl && !options.variant ? 'portrait' : 'square',
    variant = imageUrl ? 'photo' : 'editorial',
  } = options;

  const width = 1080;
  const height = format === 'story' ? 1920 : format === 'square' ? 1080 : 1350;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context indisponível.');
  }

  // Garante carregamento das fontes serifadas antes da medição
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {}
  }

  // 1. Fundo degradê vertical azul-marinho (#0B1A3A -> #060B1A)
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#0B1A3A');
  bgGrad.addColorStop(0.55, '#081228');
  bgGrad.addColorStop(1, '#060B1A');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  if (variant === 'photo' && imageUrl) {
    try {
      const img = await loadImage(imageUrl);
      const scale = Math.max(width / img.width, height / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const offsetX = (width - drawW) / 2;
      const offsetY = (height - drawH) / 2;
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

      const scrim = ctx.createLinearGradient(0, 0, 0, height);
      scrim.addColorStop(0, 'rgba(11, 26, 58, 0.55)');
      scrim.addColorStop(0.42, 'rgba(9, 20, 44, 0.68)');
      scrim.addColorStop(0.78, 'rgba(6, 11, 26, 0.84)');
      scrim.addColorStop(1, 'rgba(6, 11, 26, 0.94)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, width, height);
    } catch {
      // Mantém degradê azul-marinho puro caso falhe
    }
  } else {
    // Halo radial sutil ao centro do cartão editorial
    const radial = ctx.createRadialGradient(
      width / 2,
      height * 0.44,
      20,
      width / 2,
      height * 0.44,
      width * 0.62
    );
    radial.addColorStop(0, 'rgba(201, 162, 75, 0.08)');
    radial.addColorStop(0.6, 'rgba(201, 162, 75, 0.02)');
    radial.addColorStop(1, 'rgba(6, 11, 26, 0)');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, width, height);
  }

  // 2. Moldura fina dourada editorial
  const pad = format === 'story' ? 68 : 56;
  ctx.strokeStyle = 'rgba(201, 162, 75, 0.34)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);

  // Função auxiliar para pequeno ornamento dourado (losango + filetes que somem nas pontas)
  const drawOrnament = (centerY: number, halfSpan = 130) => {
    const grad = ctx.createLinearGradient(
      width / 2 - halfSpan,
      centerY,
      width / 2 + halfSpan,
      centerY
    );
    grad.addColorStop(0, 'rgba(201, 162, 75, 0)');
    grad.addColorStop(0.4, 'rgba(201, 162, 75, 0.65)');
    grad.addColorStop(0.5, 'rgba(201, 162, 75, 0)');
    grad.addColorStop(0.6, 'rgba(201, 162, 75, 0.65)');
    grad.addColorStop(1, 'rgba(201, 162, 75, 0)');

    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(width / 2 - halfSpan, centerY);
    ctx.lineTo(width / 2 - 16, centerY);
    ctx.moveTo(width / 2 + 16, centerY);
    ctx.lineTo(width / 2 + halfSpan, centerY);
    ctx.stroke();

    ctx.save();
    ctx.translate(width / 2, centerY);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#C9A24B';
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
  };

  // Pequeno ornamento superior na moldura
  const topHeaderY = format === 'story' ? 230 : format === 'square' ? 128 : 148;
  drawOrnament(topHeaderY, 150);

  // 3. Texto do versículo em fonte serifada off-white (#EDE8DC)
  const cleanText = `“${text.replace(/^["“]|["”]$/g, '').trim()}”`;
  const charCount = cleanText.length;

  let fontSize = 52;
  if (format === 'story') {
    fontSize = charCount > 420 ? 34 : charCount > 280 ? 40 : charCount > 170 ? 46 : charCount > 95 ? 52 : 58;
  } else if (format === 'square') {
    fontSize = charCount > 420 ? 28 : charCount > 280 ? 34 : charCount > 180 ? 40 : charCount > 110 ? 46 : 52;
  } else {
    fontSize = charCount > 260 ? 36 : charCount > 160 ? 42 : charCount > 95 ? 48 : 54;
  }

  const maxTextWidth = width - (format === 'story' ? 180 : 168);
  let lines = wrapTextLines(ctx, cleanText, maxTextWidth);
  let lineHeight = Math.round(fontSize * 1.52);

  // Ajuste automático se texto longo exceder zona útil
  const zoneTop = topHeaderY + (format === 'story' ? 90 : 54);
  const zoneBottom = height - (format === 'story' ? 360 : format === 'square' ? 235 : 275);
  const maxZoneHeight = Math.max(240, zoneBottom - zoneTop);

  while (lines.length * lineHeight > maxZoneHeight && fontSize > 22) {
    fontSize -= 2;
    lineHeight = Math.round(fontSize * 1.48);
    ctx.font = `400 ${fontSize}px "Lora", "Source Serif 4", Georgia, serif`;
    lines = wrapTextLines(ctx, cleanText, maxTextWidth);
  }

  ctx.font = `400 ${fontSize}px "Lora", "Source Serif 4", Georgia, serif`;
  ctx.textAlign = 'center';
  lines = wrapTextLines(ctx, cleanText, maxTextWidth);

  const totalTextHeight = lines.length * lineHeight;
  const startY =
    zoneTop + Math.max(12, (maxZoneHeight - totalTextHeight) / 2) + fontSize * 0.82;

  ctx.fillStyle = '#EDE8DC';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 2;

  lines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, startY + idx * lineHeight);
  });

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // 4. Ornamento divisor e referência bíblica em dourado (#C9A24B)
  const textEndY = startY + (lines.length - 1) * lineHeight;
  const dividerY = Math.min(height - (format === 'story' ? 275 : 178), textEndY + (format === 'story' ? 70 : 48));
  drawOrnament(dividerY, 100);

  const refY = dividerY + (format === 'story' ? 68 : 54);
  ctx.fillStyle = '#C9A24B';
  ctx.font = `600 ${format === 'story' ? 36 : 31}px "Lora", Georgia, serif`;
  ctx.fillText(`${reference} · ${versionLabel}`, width / 2, refY);

  // 5. Assinatura discreta no rodapé
  ctx.fillStyle = 'rgba(237, 232, 220, 0.56)';
  ctx.font = `500 ${format === 'story' ? 22 : 19}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(themeLabel, width / 2, height - (format === 'story' ? 116 : 86));

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Falha ao gerar imagem PNG.'));
      },
      'image/png',
      0.95
    );
  });
}

export async function shareOrDownloadVerseImage(
  options: VerseImageOptions,
  forceDownload = false
): Promise<'shared' | 'downloaded'> {
  const blob = await renderVerseCardBlob(options);
  const safeName = options.reference
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  const suffix = options.format === 'story' ? '_Stories' : options.format === 'square' ? '_Quadrado' : '';
  const fileName = `Mana_${safeName || 'Versiculo'}${suffix}.png`;
  const file = new File([blob], fileName, { type: 'image/png' });

  if (
    !forceDownload &&
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        files: [file],
        title: `${options.reference} · Bíblia de Estudo Maná`,
        text: `"${options.text}" — ${options.reference}`,
      });
      return 'shared';
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        return 'shared';
      }
    }
  }

  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
  return 'downloaded';
}
