import { FindLoyaltyMember, FindLoyaltyMemberParams, FindLoyaltyMemberResponse } from './types';
import {
  mockLoyaltyMode,
  mockFindMember,
  mockLoyaltyOutcome,
  mockLoyaltyRefusal,
  mockLoyaltyState,
  mockMemberView,
  mockSetSaleMember,
} from '../../demo/loyalty';
import { MOCK_CART, MOCK_CUSTOMERS, mockPublishEvent } from '../../demo/database';

export const mockFindLoyaltyMember: FindLoyaltyMember = async (
  params: FindLoyaltyMemberParams,
): Promise<FindLoyaltyMemberResponse> => {
  console.log('[Mock] findLoyaltyMember called', params);
  // On a customer screen a number or an email proves nothing: the host refuses, and so does the mock.
  if (mockLoyaltyMode() === 'customer') {
    return {
      ...mockLoyaltyRefusal('check_needed', 'Type your phone, email or card number to get a code first.'),
      member: null,
      canJoin: false,
    };
  }
  if (!params?.cardNumber && !params?.phone && !params?.email) {
    return {
      ...mockLoyaltyRefusal('bad_request', 'Scan or type a card number, a phone or an email.'),
      member: null,
      canJoin: false,
    };
  }
  const found = mockFindMember(params);
  const customerId = (MOCK_CART.customer as { _id?: string } | null)?._id ?? null;
  // Another customer's card: the cashier is asked first, and on yes the card's customer goes on the cart.
  if (found?.customerId && found.customerId !== customerId) {
    const theirs = MOCK_CUSTOMERS.find((c) => c._id === found.customerId);
    if (customerId && !params.switchCustomer)
      return {
        ...mockLoyaltyOutcome(),
        member: null,
        canJoin: false,
        canLink: false,
        otherCustomer: { name: found.name },
      };
    if (theirs) {
      MOCK_CART.customer = theirs;
      mockPublishEvent('cart', 'customer-assigned', { customer: theirs });
    } else if (customerId) {
      return {
        ...mockLoyaltyRefusal('not_found', "That card's customer isn't on this till yet. Try again in a moment."),
        member: null,
        canJoin: false,
        canLink: false,
      };
    }
    mockSetSaleMember(found);
    return { ...mockLoyaltyOutcome(), member: mockMemberView(found), canJoin: false, canLink: false };
  }
  // A card nobody is linked to, found while the sale has a customer: linked only when the cashier said so.
  const unlinked = Boolean(found && customerId && !found.customerId);
  if (found && unlinked && params.link) found.customerId = customerId;
  if (found) mockSetSaleMember(found);
  return {
    ...mockLoyaltyOutcome(),
    member: found ? mockMemberView(found) : null,
    canJoin: !found && mockLoyaltyState().canJoin,
    canLink: unlinked && !params.link,
  };
};
