import { mockRecordCashEntry } from '../../demo/database';
import { OpenCashDrawer, OpenCashDrawerParams, OpenCashDrawerResponse } from './types';

export const mockOpenCashDrawer: OpenCashDrawer = async (
  params?: OpenCashDrawerParams,
): Promise<OpenCashDrawerResponse> => {
  console.log('[Mock] openCashDrawer called', params);

  window.alert('Demo: *Click* Cash Drawer Opened!');

  const note = params?.note?.trim();
  const entry = params?.log || note ? mockRecordCashEntry('cash-drawer-opened', 0, note) : null;

  return {
    success: true,
    entry,
    timestamp: new Date().toISOString(),
  };
};
