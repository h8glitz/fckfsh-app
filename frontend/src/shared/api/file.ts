import { httpClient } from './base';

// File response types
export interface FileResponse {
  fileId: string;
  url: string;
  s3Key: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
}

export interface FileMetadata {
  id: string;
  category: string;
  url: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
  ownerType?: string;
  ownerId?: number;
}

export interface FileListResponse {
  data: FileMetadata[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface FileUploadInput {
  file: File;
  category: 'avatars' | 'logos' | 'news' | 'item_models' | 'item_images';
  ownerType?: 'user' | 'brand' | 'news' | 'item';
  ownerId?: number;
}

export interface FileListFilters {
  category?: string;
  ownerType?: string;
  ownerId?: number;
  page?: number;
  limit?: number;
}

export const fileApi = {
  /**
   * Upload file to S3 storage
   * @param input - File upload input (file, category, owner info)
   * @returns FileResponse with pre-signed S3 URL and metadata
   */
  async uploadFile(input: FileUploadInput): Promise<FileResponse> {
    const formData = new FormData();
    formData.append('file', input.file);
    formData.append('category', input.category);

    if (input.ownerType) {
      formData.append('ownerType', input.ownerType);
    }
    if (input.ownerId !== undefined) {
      formData.append('ownerId', input.ownerId.toString());
    }

    try {
      const response = await httpClient.post('/files/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Handle queued response (S3 temporarily unavailable)
      if (response.error && response.error.queued) {
        console.warn('File upload queued (S3 temporarily unavailable)');
        // Show user-friendly message
        throw new Error('Upload queued. File will be processed shortly.');
      }

      return response.data;
    } catch (error: any) {
      // Handle file size errors
      if (error.response?.data?.error?.code === 'FILE_TOO_LARGE') {
        throw new Error('File size exceeds 50MB limit');
      }
      if (error.response?.data?.error?.code === 'INVALID_FILE_TYPE') {
        throw new Error('File type not supported. Allowed: JPG, PNG, WEBP, GLB');
      }
      throw error;
    }
  },

  /**
   * Get file metadata by ID with pre-signed URL
   * @param fileId - File UUID
   * @returns FileMetadata with pre-signed URL
   */
  async getFileById(fileId: string): Promise<FileMetadata> {
    const response = await httpClient.get(`/files/${fileId}`);
    return response.data;
  },

  /**
   * List files with filters and pagination
   * All URLs are pre-signed and valid for 1 hour
   * @param filters - Category, owner type/ID, pagination
   * @returns FileListResponse with files and pagination
   */
  async listFiles(filters?: FileListFilters): Promise<FileListResponse> {
    const queryString = filters
      ? '?' +
        new URLSearchParams(
          Object.entries(filters)
            .filter(([_, value]) => value !== undefined)
            .map(([key, value]) => [key, String(value)])
            .reduce((obj, [key, value]) => ({ ...obj, [key]: value }), {})
        ).toString()
      : '';

    return await httpClient.get(`/files${queryString}`);
  },

  /**
   * Get pre-signed URL for a single file by s3Key
   * @param s3Key - S3 object key
   * @param expiresIn - URL expiration time in seconds (default: 3600)
   * @returns Pre-signed URL and expiration info
   */
  async getPresignedUrl(
    s3Key: string,
    expiresIn = 3600
  ): Promise<{ url: string; s3Key: string; expiresIn: number }> {
    const response = await httpClient.post('/files/presigned-url', { s3Key, expiresIn });
    return response.data;
  },

  /**
   * Get pre-signed URLs for multiple files by s3Keys
   * @param s3Keys - Array of S3 object keys
   * @param expiresIn - URL expiration time in seconds (default: 3600)
   * @returns Map of s3Key to pre-signed URL
   */
  async getPresignedUrls(
    s3Keys: string[],
    expiresIn = 3600
  ): Promise<{ urls: Record<string, string>; expiresIn: number }> {
    const response = await httpClient.post('/files/presigned-urls', { s3Keys, expiresIn });
    return response.data;
  },
};
