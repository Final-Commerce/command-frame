/**
 * Get clocked in employees action
 * Calls the getClockedInEmployees action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { GetClockedInEmployees, GetClockedInEmployeesParams, GetClockedInEmployeesResponse } from './types';

export const getClockedInEmployees: GetClockedInEmployees = async (
  params?: GetClockedInEmployeesParams,
): Promise<GetClockedInEmployeesResponse> => {
  return await commandFrameClient.call<GetClockedInEmployeesParams | undefined, GetClockedInEmployeesResponse>(
    'getClockedInEmployees',
    params,
  );
};
