import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config';
import { AppError } from '../middleware/errorHandler';

const ALLOWED_TYPES: Record<string, string[]> = {
  images: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  videos: ['video/mp4', 'video/quicktime', 'video/webm'],
  documents: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  voice: ['audio/mpeg', 'audio/mp4', 'audio/webm', 'audio/ogg'],
};

const MAX_SIZE_MB: Record<string, number> = {
  images: 10,
  videos: 50,
  documents: 20,
  voice: 10,
};

export function validateUpload(folder: string, contentType: string): void {
  const allowed = ALLOWED_TYPES[folder];
  if (!allowed?.includes(contentType)) {
    throw new AppError(400, `File type ${contentType} not allowed for ${folder}`, 'INVALID_FILE_TYPE');
  }
}

export async function createSignedUploadUrl(
  userId: string,
  fileName: string,
  contentType: string,
  folder: string,
): Promise<{ uploadUrl: string; publicUrl: string; path: string }> {
  validateUpload(folder, contentType);

  const ext = fileName.split('.').pop() ?? 'bin';
  const path = `${folder}/${userId}/${uuidv4()}.${ext}`;

  const supabase = createClient(config.supabase.url, config.supabase.serviceRoleKey);
  const { data, error } = await supabase.storage
    .from(config.supabase.storageBucket)
    .createSignedUploadUrl(path);

  if (error || !data) {
    throw new AppError(500, 'Failed to create upload URL', 'UPLOAD_ERROR');
  }

  const { data: publicData } = supabase.storage
    .from(config.supabase.storageBucket)
    .getPublicUrl(path);

  return {
    uploadUrl: data.signedUrl,
    publicUrl: publicData.publicUrl,
    path,
  };
}

export { MAX_SIZE_MB };
