import type { FileSystemUploadType } from 'expo-file-system';

import { supabase } from '@/lib/supabase/client';

const DEFAULT_BUCKET = 'documents';

type UploadParams = {
  fileName: string;
  data: Blob | ArrayBuffer | FileSystemUploadType;
  bucket?: string;
  folder?: string;
  contentType?: string;
};

type ListParams = {
  bucket?: string;
  folder?: string;
};

type RemoveParams = {
  bucket?: string;
  path: string;
};

export async function uploadToStorage({
  fileName,
  data,
  bucket = DEFAULT_BUCKET,
  folder = '',
  contentType,
}: UploadParams) {
  const path = folder ? `${folder}/${fileName}` : fileName;
  const { error, data: response } = await supabase.storage
    .from(bucket)
    .upload(path, data, { contentType, upsert: true });
  if (error) {
    throw error;
  }
  return response;
}

export async function listFolder({ bucket = DEFAULT_BUCKET, folder = '' }: ListParams) {
  const { data, error } = await supabase.storage.from(bucket).list(folder, {
    sortBy: { column: 'created_at', order: 'desc' },
  });
  if (error) {
    throw error;
  }
  return data;
}

export async function removeFromStorage({ bucket = DEFAULT_BUCKET, path }: RemoveParams) {
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) {
    throw error;
  }
}

export async function getPublicUrl(path: string, bucket = DEFAULT_BUCKET) {
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}
