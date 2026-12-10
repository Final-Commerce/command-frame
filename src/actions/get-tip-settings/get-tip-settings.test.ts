import { afterEach, describe, expect, it, vi } from 'vitest';
import { getTipSettings } from './action';
import { MOCK_TIP_SETTINGS, mockGetTipSettings } from './mock';

vi.mock('../../client', () => ({
  commandFrameClient: {
    call: vi.fn(),
  },
}));

import { commandFrameClient } from '../../client';

vi.spyOn(console, 'log').mockImplementation(() => undefined);
const mockCall = vi.mocked(commandFrameClient).call;

describe('getTipSettings action', () => {
  it('asks the host for getTipSettings with no params', async () => {
    mockCall.mockResolvedValue({ success: true, enabled: false, presets: [] });

    const res = await getTipSettings();

    expect(mockCall).toHaveBeenCalledWith('getTipSettings');
    expect(res.enabled).toBe(false);
  });
});

describe('getTipSettings mock', () => {
  afterEach(() => {
    MOCK_TIP_SETTINGS.enabled = true;
  });

  it("answers the POS's built-in default: on, 15 / 18 / 25 %, no labels", async () => {
    const res = await mockGetTipSettings();

    expect(res).toMatchObject({ success: true, enabled: true });
    expect(res.presets).toEqual([
      { kind: 'percent', percent: 15 },
      { kind: 'percent', percent: 18 },
      { kind: 'percent', percent: 25 },
    ]);
  });

  it('can be switched off to show a flow with tips off', async () => {
    MOCK_TIP_SETTINGS.enabled = false;

    expect((await mockGetTipSettings()).enabled).toBe(false);
  });
});
