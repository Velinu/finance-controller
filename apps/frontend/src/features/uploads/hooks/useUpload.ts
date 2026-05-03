'use client';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { api } from '@/lib/api';

export interface UploadResult {
  imported: number;
  total: number;
  skipped: number;
}

export function useUpload() {
  return useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      return api.post<UploadResult>('/uploads', formData);
    },
    onSuccess: ({ data }) => {
      toast.success(
        `Done! ${data.imported} imported, ${data.skipped} skipped of ${data.total} transactions.`,
      );
    },
    onError: (error: any) => {
      const message = error.response?.data?.message ?? 'Upload failed';
      toast.error(message);
    },
  });
}
