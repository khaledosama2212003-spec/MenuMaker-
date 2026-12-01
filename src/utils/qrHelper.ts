import QRCode from 'qrcode';

function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Generates a high-contrast QR Code PNG with the restaurant logo centered
 * cleanly in the middle (keeping original logo colors/background intact).
 */
export async function generateQrWithLogoDataUrl(
  targetUrl: string,
  logoUrl?: string,
  size = 640
): Promise<string> {
  const qrCanvas = document.createElement('canvas');
  qrCanvas.width = size;
  qrCanvas.height = size;

  await QRCode.toCanvas(qrCanvas, targetUrl, {
    width: size,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#0E0E10',
      light: '#FFFFFF',
    },
  });

  if (logoUrl) {
    const logoImg = await loadImageSafe(logoUrl);
    if (logoImg) {
      const ctx = qrCanvas.getContext('2d');
      if (ctx) {
        const badgeSize = Math.round(size * 0.22);
        const bx = Math.round((size - badgeSize) / 2);
        const by = Math.round((size - badgeSize) / 2);

        // Crisp white frame separating QR modules from the logo for reliable scanning
        ctx.save();
        ctx.fillStyle = '#FFFFFF';
        drawRoundedRectPath(ctx, bx - 8, by - 8, badgeSize + 16, badgeSize + 16, 18);
        ctx.fill();
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw logo centered without stretching or cutting
        drawRoundedRectPath(ctx, bx, by, badgeSize, badgeSize, 12);
        ctx.clip();
        const scale = Math.min(badgeSize / logoImg.width, badgeSize / logoImg.height);
        const dw = Math.round(logoImg.width * scale);
        const dh = Math.round(logoImg.height * scale);
        const dx = bx + Math.round((badgeSize - dw) / 2);
        const dy = by + Math.round((badgeSize - dh) / 2);
        ctx.drawImage(logoImg, dx, dy, dw, dh);
        ctx.restore();
      }
    }
  }

  return qrCanvas.toDataURL('image/png');
}
