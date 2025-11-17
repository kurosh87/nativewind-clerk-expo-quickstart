import { apiRequest } from '@/lib/api/client';

export type FileRecord = {
  id: string;
  name: string;
  url: string;
  createdAt: string;
};

export async function fetchFiles(authToken?: string | null) {
  return apiRequest<FileRecord[]>('/v1/files', {
    authToken: authToken ?? null,
  });
}

export async function notifyFileUploaded(
  payload: { storagePath: string; originalName: string },
  authToken?: string | null
) {
  return apiRequest<FileRecord>('/v1/files', {
    method: 'POST',
    body: payload,
    authToken: authToken ?? null,
  });
}
