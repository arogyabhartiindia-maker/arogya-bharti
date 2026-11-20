/**
 * Arogya Bharti Image Compressor
 * Pure browser-native HTML5 Canvas compression utility.
 * Targets specific lightweight byte limits (WebP / JPEG):
 *  - Doctor photos: ~5 to 10 KB
 *  - Events: ~20 KB
 *  - Banners: ~20 KB
 */

export const COMPRESSION_PRESETS = {
  doctor: {
    maxWidth: 320,
    maxHeight: 320,
    targetSizeKB: 8,
    maxSizeKB: 10,
    minQuality: 0.35,
    initialQuality: 0.75,
    label: 'Doctor Profile (~5 - 10 KB)',
    dimensions: '320 × 320 px (1:1 square)',
    recommendedWidth: 320,
    recommendedHeight: 320,
  },
  event: {
    maxWidth: 1200,
    maxHeight: 675,
    targetSizeKB: 20,
    maxSizeKB: 25,
    minQuality: 0.32,
    initialQuality: 0.72,
    label: 'Event Cover (~20 KB)',
    dimensions: '1200 × 675 px (16:9 widescreen)',
    recommendedWidth: 1200,
    recommendedHeight: 675,
  },
  banner: {
    maxWidth: 1280,
    maxHeight: 640,
    targetSizeKB: 20,
    maxSizeKB: 25,
    minQuality: 0.30,
    initialQuality: 0.70,
    label: 'Hero Banner (~20 KB)',
    dimensions: '1280 × 640 px (2:1 banner)',
    recommendedWidth: 1280,
    recommendedHeight: 640,
  },
  qr: {
    maxWidth: 600,
    maxHeight: 600,
    targetSizeKB: 30,
    maxSizeKB: 50,
    minQuality: 0.70,
    initialQuality: 0.90,
    label: 'Payment QR Code (~30 KB)',
    dimensions: '600 × 600 px (1:1 square)',
    recommendedWidth: 600,
    recommendedHeight: 600,
  },
};

/**
 * Check if the current browser supports WebP canvas encoding
 */
function isWebPSupported() {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
  } catch {
    return false;
  }
}

/**
 * Load a File into an HTMLImageElement
 */
function loadImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image. Please select a valid image file.'));
    };
    img.src = url;
  });
}

/**
 * Export canvas to Blob
 */
function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Compress an image file according to a preset or custom options
 * @param {File} file - Original user-uploaded file
 * @param {Object} options - Configuration or preset
 * @returns {Promise<{file: File, blob: Blob, dataUrl: string, originalSizeKB: number, compressedSizeKB: number, width: number, height: number, savedPercentage: number}>}
 */
export async function compressImage(file, options = {}) {
  if (!file || !(file instanceof Blob)) {
    throw new Error('A valid File or Blob is required for compression.');
  }

  // Resolve preset configuration
  const presetKey = typeof options === 'string' ? options : options.preset || 'event';
  const presetConfig = COMPRESSION_PRESETS[presetKey] || COMPRESSION_PRESETS.event;

  const config = {
    ...presetConfig,
    ...(typeof options === 'object' ? options : {}),
  };

  const img = await loadImage(file);
  const mimeType = isWebPSupported() ? 'image/webp' : 'image/jpeg';

  // Calculate target aspect-ratio scaled dimensions
  let curWidth = img.width;
  let curHeight = img.height;

  if (curWidth > config.maxWidth || curHeight > config.maxHeight) {
    const ratio = Math.min(config.maxWidth / curWidth, config.maxHeight / curHeight);
    curWidth = Math.round(curWidth * ratio);
    curHeight = Math.round(curHeight * ratio);
  }

  let canvas = document.createElement('canvas');
  canvas.width = curWidth;
  canvas.height = curHeight;

  let ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, curWidth, curHeight);

  let quality = config.initialQuality || 0.72;
  let blob = await canvasToBlob(canvas, mimeType, quality);
  let curSizeKB = blob.size / 1024;

  // Dynamic iterative refinement loop to reach target maxSizeKB
  let attempts = 0;
  while (curSizeKB > config.maxSizeKB && attempts < 8) {
    attempts++;
    if (quality > config.minQuality) {
      quality = Math.max(config.minQuality, quality - 0.1);
    } else {
      // Scale down canvas dimensions incrementally if quality is already at floor
      curWidth = Math.max(120, Math.round(curWidth * 0.88));
      curHeight = Math.max(120, Math.round(curHeight * 0.88));
      canvas.width = curWidth;
      canvas.height = curHeight;

      ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, curWidth, curHeight);
    }

    blob = await canvasToBlob(canvas, mimeType, quality);
    curSizeKB = blob.size / 1024;
  }

  // Create Data URL for instant previewing
  const dataUrl = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.readAsDataURL(blob);
  });

  // Wrap back into a standard File
  const ext = mimeType === 'image/webp' ? '.webp' : '.jpg';
  const cleanBaseName = file.name ? file.name.replace(/\.[^/.]+$/, '') : `img_${Date.now()}`;
  const compressedFile = new File([blob], `${cleanBaseName}${ext}`, {
    type: mimeType,
    lastModified: Date.now(),
  });

  const originalSizeKB = Math.round((file.size / 1024) * 10) / 10;
  const compressedSizeKB = Math.round((blob.size / 1024) * 10) / 10;
  const savedPercentage = Math.max(0, Math.round(((file.size - blob.size) / file.size) * 100));

  return {
    file: compressedFile,
    blob,
    dataUrl,
    originalSizeKB,
    compressedSizeKB,
    width: curWidth,
    height: curHeight,
    savedPercentage,
  };
}
