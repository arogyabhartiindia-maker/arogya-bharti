/**
 * Vercel Serverless Function: Delete files from ImageKit by URL or File ID
 * POST /api/imagekit-delete
 * Body: { url: string } or { urls: string[] } or { fileId: string } or { fileIds: string[] }
 */
export default async function handler(req, res) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        body = {};
      }
    }

    const { url, urls, fileId, fileIds } = body || {};
    const items = [
      ...(Array.isArray(urls) ? urls : []),
      ...(url ? [url] : []),
      ...(Array.isArray(fileIds) ? fileIds : []),
      ...(fileId ? [fileId] : []),
    ].filter(Boolean);

    if (items.length === 0) {
      return res.status(400).json({ error: 'No url or fileId provided.' });
    }

    let privateKey =
      process.env.VITE_IMAGEKIT_PRIVATE_KEY ||
      process.env.IMAGEKIT_PRIVATE_KEY ||
      '';

    if (!privateKey && typeof process !== 'undefined') {
      try {
        const fs = await import('fs');
        const path = await import('path');
        const envPath = path.resolve(process.cwd(), '.env');
        if (fs.existsSync(envPath)) {
          const content = fs.readFileSync(envPath, 'utf8');
          const match = content.match(/VITE_IMAGEKIT_PRIVATE_KEY\s*=\s*(.*)/);
          if (match && match[1]) {
            privateKey = match[1].trim().replace(/^['"]|['"]$/g, '');
          }
        }
      } catch {
        // Ignore fallback errors
      }
    }

    if (!privateKey) {
      return res.status(500).json({
        error: 'ImageKit private key is not configured in server environment.',
      });
    }

    const basicAuth = `Basic ${Buffer.from(privateKey + ':').toString('base64')}`;
    const results = [];

    for (const item of items) {
      try {
        const trimmed = String(item).trim();
        let targetFileId = null;

        if (/^[0-9a-fA-F]{24}$/.test(trimmed)) {
          targetFileId = trimmed;
        } else {
          // If it's not an ImageKit URL, ignore it safely
          if (!trimmed.includes('ik.imagekit.io')) {
            results.push({ item, success: false, reason: 'Not an ImageKit URL' });
            continue;
          }

          const cleanUrl = trimmed.split('?')[0];
          let fileName = '';
          let folderPath = '';
          try {
            const urlObj = new URL(cleanUrl);
            const pathSegments = urlObj.pathname.split('/').filter(Boolean);
            fileName = pathSegments[pathSegments.length - 1] || '';
            let folderSegments = pathSegments.slice(0, -1);
            if (folderSegments.length > 0 && !['events', 'banners', 'payment_qr', 'doctors', 'uploads', 'test'].includes(folderSegments[0])) {
              folderSegments = folderSegments.slice(1);
            }
            folderPath = folderSegments.length > 0 ? `/${folderSegments.join('/')}/` : '/';
          } catch {
            fileName = cleanUrl.split('/').pop() || '';
          }

          if (fileName) {
            // 1. Search by exact file name
            const listRes = await fetch(
              `https://api.imagekit.io/v1/files?name=${encodeURIComponent(fileName)}`,
              {
                headers: {
                  Authorization: basicAuth,
                },
              }
            );

            if (listRes.ok) {
              const files = await listRes.json();
              if (Array.isArray(files) && files.length > 0) {
                const matched =
                  files.find(
                    (f) =>
                      f.name === fileName ||
                      cleanUrl.endsWith(f.filePath) ||
                      f.url?.startsWith(cleanUrl)
                  ) || files[0];
                targetFileId = matched?.fileId;
              }
            }

            // 2. Fallback to folder path lookup if indexing has delay
            if (!targetFileId && folderPath) {
              const folderRes = await fetch(
                `https://api.imagekit.io/v1/files?path=${encodeURI(folderPath)}`,
                {
                  headers: {
                    Authorization: basicAuth,
                  },
                }
              );
              if (folderRes.ok) {
                const files = await folderRes.json();
                if (Array.isArray(files) && files.length > 0) {
                  const matched = files.find(
                    (f) => f.name === fileName || cleanUrl.endsWith(f.filePath)
                  );
                  targetFileId = matched?.fileId;
                }
              }
            }
          }
        }

        if (targetFileId) {
          const delRes = await fetch(
            `https://api.imagekit.io/v1/files/${targetFileId}`,
            {
              method: 'DELETE',
              headers: {
                Authorization: basicAuth,
              },
            }
          );

          const success = delRes.status === 204 || delRes.ok;
          results.push({ item, fileId: targetFileId, success });
        } else {
          results.push({
            item,
            success: false,
            reason: 'File not found on ImageKit (may have already been deleted)',
          });
        }
      } catch (itemErr) {
        results.push({ item, success: false, error: itemErr.message });
      }
    }

    return res.status(200).json({ success: true, results });
  } catch (err) {
    console.error('Error handling ImageKit deletion:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
}
