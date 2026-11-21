export const IMAGEKIT_CONFIG = {
  publicKey: import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY || '',
  privateKey: import.meta.env.VITE_IMAGEKIT_PRIVATE_KEY || '',
  urlEndpoint: import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT || 'https://ik.imagekit.io/demo',
  authenticationEndpoint: import.meta.env.VITE_IMAGEKIT_AUTH_ENDPOINT || '',
};

/**
 * Upload a file directly to ImageKit using client-side Basic Auth.
 * Includes client-side file validation and safe local data URL fallback when keys are absent.
 */
export async function uploadToImageKit(file, { folder = '/uploads', fileName = null } = {}) {
  const name = fileName || file.name || `media_${Date.now()}`;

  // If no private key is set, provide a safe local data URL fallback for previewing
  if (!IMAGEKIT_CONFIG.privateKey) {
    console.warn('VITE_IMAGEKIT_PRIVATE_KEY is missing. Using local data URL fallback for image preview.');
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target.result;
        resolve({
          fileId: `local_${Date.now()}`,
          url: dataUrl,
          name,
          thumbnail: dataUrl,
          isLocalMock: true,
        });
      };
      reader.readAsDataURL(file);
    });
  }

  // Pre-validate file in client
  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB limit
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('Image size must be less than 5 MB.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('fileName', name);
  formData.append('folder', folder);
  formData.append('useUniqueFileName', 'true');

  const uploadEndpoint = 'https://upload.imagekit.io/api/v1/files/upload';

  const response = await fetch(uploadEndpoint, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${btoa(IMAGEKIT_CONFIG.privateKey + ':')}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `ImageKit upload failed with status ${response.status}`);
  }

  const result = await response.json();
  return {
    fileId: result.fileId,
    url: result.url,
    name: result.name,
    thumbnail: result.thumbnailUrl || `${result.url}?tr=w-300,h-300,fo-auto`,
  };
}

/**
 * Generate an optimized ImageKit transformation URL
 */
export function getOptimizedImageUrl(baseUrl, { width, height, quality = 80 } = {}) {
  if (!baseUrl) return '';
  if (baseUrl.startsWith('data:') || baseUrl.startsWith('blob:')) return baseUrl;

  const transformations = [];
  if (width) transformations.push(`w-${width}`);
  if (height) transformations.push(`h-${height}`);
  if (quality) transformations.push(`q-${quality}`);
  return transformations.length > 0 ? `${baseUrl}?tr=${transformations.join(',')}` : baseUrl;
}

/**
 * Upload to ImageKit ONLY when the item is local (a File, Blob, or base64 data:image URL).
 * If it is already a remote cloud URL (https://...), it is returned unchanged without network calls.
 */
export async function uploadIfLocal(urlOrFile, { folder = '/uploads', fileName = null } = {}) {
  if (!urlOrFile) return '';

  // If already a remote URL, return as-is
  if (typeof urlOrFile === 'string') {
    const trimmed = urlOrFile.trim();
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      return trimmed;
    }
    // If it's a base64 data URL
    if (trimmed.startsWith('data:image/')) {
      try {
        const res = await fetch(trimmed);
        const blob = await res.blob();
        const uploadRes = await uploadToImageKit(blob, {
          folder,
          fileName: fileName || `img_${Date.now()}.webp`,
        });
        return uploadRes?.url || trimmed;
      } catch (err) {
        console.error('Failed to upload base64 to ImageKit:', err);
        return trimmed;
      }
    }
  }

  // If it's a File or Blob
  if (urlOrFile instanceof Blob || (typeof File !== 'undefined' && urlOrFile instanceof File)) {
    const uploadRes = await uploadToImageKit(urlOrFile, { folder, fileName });
    return uploadRes?.url || '';
  }

  return String(urlOrFile);
}

/**
 * Delete a file from ImageKit by its CDN URL or fileId.
 * Dispatches to the secure serverless / dev endpoint `/api/imagekit-delete`.
 */
export async function deleteFromImageKit(fileIdOrUrl) {
  if (!fileIdOrUrl || typeof fileIdOrUrl !== 'string') return false;
  const trimmed = fileIdOrUrl.trim();

  // If local base64 or blob or non-imagekit url, nothing to delete
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:') || !trimmed.includes('ik.imagekit.io')) {
    return false;
  }

  try {
    const res = await fetch('/api/imagekit-delete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url: trimmed }),
    });

    if (res.ok) {
      console.log('Image deleted from ImageKit:', trimmed);
      return true;
    } else {
      console.warn('Failed to delete image from ImageKit:', res.status);
      return false;
    }
  } catch (err) {
    console.error('Error in deleteFromImageKit:', err);
    return false;
  }
}

/**
 * Delete multiple files or URLs from ImageKit.
 */
export async function deleteMultipleFromImageKit(urlsOrFileIds) {
  if (!Array.isArray(urlsOrFileIds) || urlsOrFileIds.length === 0) return;
  const validUrls = urlsOrFileIds.filter(
    (u) => typeof u === 'string' && u.includes('ik.imagekit.io')
  );
  if (validUrls.length === 0) return;

  try {
    await fetch('/api/imagekit-delete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ urls: validUrls }),
    });
  } catch (err) {
    console.error('Error in deleteMultipleFromImageKit:', err);
  }
}


