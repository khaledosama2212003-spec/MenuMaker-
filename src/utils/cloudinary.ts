import { getAdminAuthHeaders } from './apiClient';

export type CloudinaryFolder = 'uploads' | 'avatars' | 'products';

const CLOUD_NAME =
  (import.meta as any).env?.VITE_CLOUDINARY_CLOUD_NAME || 'unl6znge';
const UPLOAD_PRESET =
  (import.meta as any).env?.VITE_CLOUDINARY_UPLOAD_PRESET || 'my_site_upload';

export interface CloudinaryUploadResult {
  secure_url: string;
  optimized_url: string;
  public_id: string;
  folder: CloudinaryFolder;
  bytes: number;
}

/**
 * Injects Cloudinary auto optimization (f_auto,q_auto) and optional width
 * into any res.cloudinary.com /image/upload/ URL without double-injecting.
 */
export function optimizeCloudinaryUrl(url?: string, width?: number): string {
  if (!url) return '';
  if (!url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return url;
  }
  const [prefix, rest] = url.split('/image/upload/');
  if (!rest) return url;
  if (rest.startsWith('f_auto') || rest.includes('f_auto,q_auto')) {
    return url;
  }
  const transforms = width ? `f_auto,q_auto,w_${width},c_limit` : 'f_auto,q_auto';
  return `${prefix}/image/upload/${transforms}/${rest}`;
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:(.*?);base64/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(base64);
  const len = binary.length;
  const arr = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    arr[i] = binary.charCodeAt(i);
  }
  return new Blob([arr], { type: mime });
}

/**
 * Unsigned browser upload to Cloudinary using preset my_site_upload.
 * No API Secret is ever used on the frontend.
 */
export async function uploadToCloudinary(
  fileOrDataUrl: File | Blob | string,
  folder: CloudinaryFolder,
  filenameHint?: string
): Promise<CloudinaryUploadResult> {
  const endpoint = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
  const formData = new FormData();

  if (typeof fileOrDataUrl === 'string') {
    const blob = dataUrlToBlob(fileOrDataUrl);
    formData.append('file', blob, filenameHint || `${folder}-${Date.now()}.jpg`);
  } else {
    formData.append('file', fileOrDataUrl);
  }

  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', folder);

  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(errText || `Cloudinary upload failed (${response.status})`);
  }

  const data = (await response.json()) as {
    secure_url?: string;
    public_id?: string;
    bytes?: number;
  };

  if (!data.secure_url || !data.public_id) {
    throw new Error('Cloudinary response missing secure_url or public_id');
  }

  return {
    secure_url: data.secure_url,
    optimized_url: optimizeCloudinaryUrl(data.secure_url),
    public_id: data.public_id,
    folder,
    bytes: data.bytes || 0,
  };
}

/**
 * Deletes an uploaded image from the database AND Cloudinary (via server-side signed destroy).
 */
export async function deleteImageFromCloudinaryAndDb(
  publicId?: string
): Promise<{ ok: boolean; cloudinaryDeleted?: boolean }> {
  if (!publicId) return { ok: true };
  try {
    const res = await fetch('/api/images/delete', {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ public_id: publicId }),
    });
    if (!res.ok) return { ok: false };
    return (await res.json()) as { ok: boolean; cloudinaryDeleted?: boolean };
  } catch {
    return { ok: false };
  }
}
