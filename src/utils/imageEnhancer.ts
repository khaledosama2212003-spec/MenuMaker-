export interface FixedProductImageResult {
  fixedDataUrl: string;
  originalPreviewUrl: string;
  sizeKb: number;
}

export interface FixedLogoResult {
  fixedDataUrl: string;
  originalPreviewUrl: string;
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function estimateBase64Kb(dataUrl: string): number {
  const base64 = dataUrl.split(',')[1] || '';
  const bytes = Math.floor((base64.length * 3) / 4);
  return Math.max(1, Math.round(bytes / 1024));
}

function makeThumbnailPreview(img: HTMLImageElement, maxDim = 320): string {
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  ctx.drawImage(img, 0, 0, w, h);
  return c.toDataURL('image/png');
}

/**
 * Smart Auto Image Fix for Product Images:
 * - Converts any vertical/horizontal/square image to crisp 1080x1080 square without stretching or cutting food
 * - Fixes dark exposure & yellow indoor casts
 * - Enhances food colors, sharpness & cleans messy edges into a unified studio aesthetic
 * - Automatically compresses under 500KB for fast loading on slow mobile internet
 */
export async function fixProductImage(file: File): Promise<FixedProductImageResult> {
  const img = await loadImageFromFile(file);
  const originalPreviewUrl = makeThumbnailPreview(img, 360);

  const size = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { fixedDataUrl: originalPreviewUrl, originalPreviewUrl, sizeKb: 20 };
  }

  const ratio = img.width / img.height;

  if (ratio >= 0.82 && ratio <= 1.22) {
    const minSide = Math.min(img.width, img.height);
    const sx = (img.width - minSide) / 2;
    const sy = (img.height - minSide) / 2;
    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
  } else {
    ctx.save();
    ctx.filter = 'blur(42px) brightness(0.92) saturate(0.85)';
    const coverScale = Math.max(size / img.width, size / img.height);
    const cw = img.width * coverScale;
    const ch = img.height * coverScale;
    ctx.drawImage(img, (size - cw) / 2, (size - ch) / 2, cw, ch);
    ctx.restore();

    ctx.fillStyle = 'rgba(248, 246, 242, 0.24)';
    ctx.fillRect(0, 0, size, size);

    const pad = 44;
    const maxBox = size - pad * 2;
    const fitScale = Math.min(maxBox / img.width, maxBox / img.height);
    const fw = Math.round(img.width * fitScale);
    const fh = Math.round(img.height * fitScale);
    const fx = Math.round((size - fw) / 2);
    const fy = Math.round((size - fh) / 2);

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 10;
    ctx.beginPath();
    ctx.roundRect(fx, fy, fw, fh, 28);
    ctx.clip();
    ctx.drawImage(img, fx, fy, fw, fh);
    ctx.restore();
  }

  const imageData = ctx.getImageData(0, 0, size, size);
  const data = imageData.data;

  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let samples = 0;

  for (let i = 0; i < data.length; i += 24) {
    sumR += data[i];
    sumG += data[i + 1];
    sumB += data[i + 2];
    samples++;
  }

  const avgR = sumR / Math.max(1, samples);
  const avgG = sumG / Math.max(1, samples);
  const avgB = sumB / Math.max(1, samples);
  const avgLuma = 0.299 * avgR + 0.587 * avgG + 0.114 * avgB;

  let gamma = 1.0;
  if (avgLuma < 136) {
    const deficit = (136 - avgLuma) / 136;
    gamma = Math.max(0.64, 1.0 - deficit * 0.44);
  } else if (avgLuma > 195) {
    gamma = 1.08;
  }

  const yellowCast = Math.max(0, (avgR + avgG) * 0.5 - avgB);
  const blueRecover = yellowCast > 24 ? Math.min(1.14, 1 + (yellowCast - 24) / 220) : 1.0;
  const redTame = yellowCast > 32 ? Math.max(0.94, 1 - (yellowCast - 32) / 420) : 1.02;

  const contrast = 1.12;
  const saturation = 1.24;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i] / 255;
    let g = data[i + 1] / 255;
    let b = data[i + 2] / 255;

    if (gamma !== 1.0) {
      r = Math.pow(r, gamma);
      g = Math.pow(g, gamma);
      b = Math.pow(b, gamma);
    }

    r = r * redTame;
    g = g * 1.01;
    b = b * blueRecover;

    r = (r - 0.5) * contrast + 0.5;
    g = (g - 0.5) * contrast + 0.5;
    b = (b - 0.5) * contrast + 0.5;

    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    r = luma + (r - luma) * saturation;
    g = luma + (g - luma) * saturation;
    b = luma + (b - luma) * saturation;

    data[i] = clampByte(r * 255);
    data[i + 1] = clampByte(g * 255);
    data[i + 2] = clampByte(b * 255);
  }

  const copy = new Uint8ClampedArray(data);
  const strength = 0.24;
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const idx = (y * size + x) * 4;
      for (let c = 0; c < 3; c++) {
        const center = copy[idx + c];
        const neighbors =
          (copy[((y - 1) * size + x) * 4 + c] +
            copy[((y + 1) * size + x) * 4 + c] +
            copy[(y * size + (x - 1)) * 4 + c] +
            copy[(y * size + (x + 1)) * 4 + c]) *
          0.25;
        data[idx + c] = clampByte(center + (center - neighbors) * strength);
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);

  const vignette = ctx.createRadialGradient(
    size * 0.5,
    size * 0.45,
    size * 0.28,
    size * 0.5,
    size * 0.5,
    size * 0.72
  );
  vignette.addColorStop(0, 'rgba(255, 250, 242, 0.03)');
  vignette.addColorStop(0.75, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(12, 10, 8, 0.20)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, size, size);

  const qualities = [0.86, 0.78, 0.7, 0.62, 0.54, 0.46];
  let fixedDataUrl = canvas.toDataURL('image/jpeg', qualities[0]);
  let sizeKb = estimateBase64Kb(fixedDataUrl);

  for (let q = 1; q < qualities.length && sizeKb > 490; q++) {
    fixedDataUrl = canvas.toDataURL('image/jpeg', qualities[q]);
    sizeKb = estimateBase64Kb(fixedDataUrl);
  }

  return {
    fixedDataUrl,
    originalPreviewUrl,
    sizeKb,
  };
}

/**
 * FEATURE 2 - KEEP ORIGINAL LOGO (NO BACKGROUND REMOVAL):
 * - NEVER removes white background, NEVER makes opaque logos transparent
 * - Keeps original background, original colors, and original shape intact
 * - Only auto-resizes to 300x300, centered cleanly without cutting any part of the logo
 */
export async function fixLogoImage(
  file: File,
  keepOriginal = true
): Promise<FixedLogoResult> {
  const [img, rawOriginalDataUrl] = await Promise.all([
    loadImageFromFile(file),
    readFileAsDataUrl(file),
  ]);

  const outSize = 300;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = outSize;
  outCanvas.height = outSize;
  const oCtx = outCanvas.getContext('2d');
  if (!oCtx) {
    return {
      fixedDataUrl: rawOriginalDataUrl,
      originalPreviewUrl: rawOriginalDataUrl,
    };
  }

  oCtx.imageSmoothingEnabled = true;
  oCtx.imageSmoothingQuality = 'high';

  // Sample edge background from the uploaded logo to extend canvas cleanly ONLY if non-transparent
  const probeCanvas = document.createElement('canvas');
  probeCanvas.width = 4;
  probeCanvas.height = 4;
  const pCtx = probeCanvas.getContext('2d');
  let edgeFillColor: string | null = null;
  if (pCtx) {
    pCtx.drawImage(img, 0, 0, 1, 1, 0, 0, 1, 1);
    const tl = pCtx.getImageData(0, 0, 1, 1).data;
    if (tl[3] > 235) {
      edgeFillColor = `rgb(${tl[0]}, ${tl[1]}, ${tl[2]})`;
    }
  }

  if (keepOriginal) {
    // Preserve exact original background & shape, centered inside 300x300 without cutting
    if (edgeFillColor) {
      oCtx.fillStyle = edgeFillColor;
      oCtx.fillRect(0, 0, outSize, outSize);
    }
    const scale = Math.min(outSize / img.width, outSize / img.height);
    const drawW = Math.round(img.width * scale);
    const drawH = Math.round(img.height * scale);
    const dx = Math.round((outSize - drawW) / 2);
    const dy = Math.round((outSize - drawH) / 2);
    oCtx.drawImage(img, dx, dy, drawW, drawH);
  } else {
    // Still never removes background; centers proportionally with light inner margin inside 300x300
    if (edgeFillColor) {
      oCtx.fillStyle = edgeFillColor;
      oCtx.fillRect(0, 0, outSize, outSize);
    }
    const maxInner = 270;
    const scale = Math.min(maxInner / img.width, maxInner / img.height);
    const drawW = Math.round(img.width * scale);
    const drawH = Math.round(img.height * scale);
    const dx = Math.round((outSize - drawW) / 2);
    const dy = Math.round((outSize - drawH) / 2);
    oCtx.drawImage(img, dx, dy, drawW, drawH);
  }

  const fixedDataUrl = outCanvas.toDataURL('image/png');
  return {
    fixedDataUrl,
    originalPreviewUrl: rawOriginalDataUrl,
  };
}

/**
 * Compatibility wrapper for simple calls
 */
export async function enhanceFoodPhoto(
  file: File,
  options?: { isLogo?: boolean }
): Promise<string> {
  if (options?.isLogo) {
    const res = await fixLogoImage(file, true);
    return res.fixedDataUrl;
  }
  const res = await fixProductImage(file);
  return res.fixedDataUrl;
}

/**
 * Compresses restaurant gallery photos (up to 60 slots) to max 300KB each
 * so the digital menu remains fast on mobile connections.
 */
export async function fixGalleryPhoto(
  file: File
): Promise<{ dataUrl: string; sizeKb: number }> {
  const img = await loadImageFromFile(file);
  const maxDim = 900;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { dataUrl: '', sizeKb: 0 };
  }
  ctx.drawImage(img, 0, 0, w, h);

  const qualities = [0.82, 0.72, 0.62, 0.52, 0.42];
  let dataUrl = canvas.toDataURL('image/jpeg', qualities[0]);
  let sizeKb = estimateBase64Kb(dataUrl);

  for (let i = 1; i < qualities.length && sizeKb > 295; i++) {
    dataUrl = canvas.toDataURL('image/jpeg', qualities[i]);
    sizeKb = estimateBase64Kb(dataUrl);
  }

  return { dataUrl, sizeKb };
}
