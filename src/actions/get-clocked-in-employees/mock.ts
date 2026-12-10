import { MOCK_OUTLET_MAIN, MOCK_USER_MARIO } from '../../demo/database';
import { mockShiftStatus } from '../get-time-clock-status/mock-shift';
import { GetClockedInEmployees, GetClockedInEmployeesParams, GetClockedInEmployeesResponse } from './types';

export const mockGetClockedInEmployees: GetClockedInEmployees = (
  params?: GetClockedInEmployeesParams,
): Promise<GetClockedInEmployeesResponse> => {
  console.log('[Mock] getClockedInEmployees called', params);

  const { status, entry, timestamp } = mockShiftStatus();
  const outletId = MOCK_OUTLET_MAIN.id;
  const listed = status !== 'out' && entry !== null && (!params?.outletId || params.outletId === outletId);

  return Promise.resolve({
    success: true,
    employees: listed
      ? [
          {
            employeeId: MOCK_USER_MARIO.id,
            employeeName: `${MOCK_USER_MARIO.firstName} ${MOCK_USER_MARIO.lastName}`.trim(),
            status,
            ...entry,
            outletId,
            outletName: MOCK_OUTLET_MAIN.name ?? '',
          },
        ]
      : [],
    timestamp,
  });
};
