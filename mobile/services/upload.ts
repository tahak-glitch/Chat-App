import { apiClient } from './api';

export async function getSignedUploadUrl(
  fileName: string,
  contentType: string,
  folder: 'images' | 'videos' | 'documents' | 'voice' = 'images',
): Promise<{ uploadUrl: string; publicUrl: string; path: string }> {
  const response = await apiClient.post<{ uploadUrl: string; publicUrl: string; path: string }>(
    '/chats/upload/sign',
    { fileName, contentType, folder },
  );
  if (!response.data) throw new Error('Failed to get upload URL');
  return response.data;
}

export async function uploadFile(
  uri: string,
  fileName: string,
  contentType: string,
  folder: 'images' | 'videos' | 'documents' | 'voice' = 'images',
): Promise<string> {
  const { uploadUrl, publicUrl } = await getSignedUploadUrl(fileName, contentType, folder);

  const fileResponse = await fetch(uri);
  const blob = await fileResponse.blob();

  const uploadResponse = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': contentType },
    body: blob,
  });

  if (!uploadResponse.ok) {
    throw new Error('Upload failed');
  }

  return publicUrl;
}
