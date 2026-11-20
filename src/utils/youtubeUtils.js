/**
 * YouTube URL Parser & Embed Utilities
 */

/**
 * Extracts the 11-character YouTube video ID from various URL formats:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/embed/VIDEO_ID
 * - https://www.youtube.com/shorts/VIDEO_ID
 * - https://www.youtube.com/live/VIDEO_ID
 * - Raw 11-character video ID
 */
export function extractYouTubeId(url) {
  if (!url || typeof url !== 'string') return null;
  const str = url.trim();

  // If already an 11-character video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(str)) {
    return str;
  }

  // Regex to extract video ID from various YouTube URL formats
  const match = str.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|shorts\/|live\/|watch\?v=|watch\?.+&v=))([\w-]{11})/
  );

  return match && match[1] ? match[1] : null;
}

/**
 * Returns privacy-friendly YouTube embed URL (youtube-nocookie.com)
 */
export function getYouTubeEmbedUrl(url, { autoplay = false, rel = 0 } = {}) {
  const id = extractYouTubeId(url);
  if (!id) return null;
  const params = new URLSearchParams();
  if (autoplay) params.set('autoplay', '1');
  if (rel === 0) params.set('rel', '0');
  params.set('modestbranding', '1');
  const qs = params.toString();
  return `https://www.youtube-nocookie.com/embed/${id}${qs ? `?${qs}` : ''}`;
}

/**
 * Returns YouTube video thumbnail URL
 * Quality options: 'maxresdefault' | 'hqdefault' | 'mqdefault' | 'default'
 */
export function getYouTubeThumbnailUrl(url, quality = 'hqdefault') {
  const id = extractYouTubeId(url);
  if (!id) return null;
  return `https://img.youtube.com/vi/${id}/${quality}.jpg`;
}

/**
 * Returns canonical direct watch URL
 */
export function getYouTubeWatchUrl(url) {
  const id = extractYouTubeId(url);
  if (!id) return url || '';
  return `https://www.youtube.com/watch?v=${id}`;
}
