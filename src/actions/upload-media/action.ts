/**
 * Upload media action — upload a file via the host (Manage, or the POS on a station).
 */

import { commandFrameClient } from '../../client';
import type { UploadMedia, UploadMediaParams, UploadMediaResponse } from './types';

export const uploadMedia: UploadMedia = async (params: UploadMediaParams): Promise<UploadMediaResponse> => {
  return await commandFrameClient.call<UploadMediaParams, UploadMediaResponse>('uploadMedia', params);
};
