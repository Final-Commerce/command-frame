import { mockAddCartDiscount } from '../../actions/add-cart-discount/mock';
import { mockAddCartFee } from '../../actions/add-cart-fee/mock';
import { mockRemoveCartFee } from '../../actions/remove-cart-fee/mock';
import { mockAddCustomSale } from '../../actions/add-custom-sale/mock';
import { mockEditCustomSale } from '../../actions/edit-custom-sale/mock';
import { mockRemoveCustomSale } from '../../actions/remove-custom-sale/mock';
import { mockAddCustomer } from '../../actions/add-customer/mock';
import { mockAddCustomerNote } from '../../actions/add-customer-note/mock';
import { mockRemoveCustomerNote } from '../../actions/remove-customer-note/mock';
import { mockEditCustomer } from '../../actions/edit-customer/mock';
import { mockAddOrderNote } from '../../actions/add-order-note/mock';
import { mockRemoveOrderNote } from '../../actions/remove-order-note/mock';
import { mockAddProductDiscount } from '../../actions/add-product-discount/mock';
import { mockAddProductFee } from '../../actions/add-product-fee/mock';
import { mockGetProductModifierSelections } from '../../actions/get-product-modifier-selections/mock';
import { mockGetCompositePrice } from '../../actions/get-composite-price/mock';
import { mockGetCompositeAvailability } from '../../actions/get-composite-availability/mock';
import { mockSetProductModifierSelections } from '../../actions/set-product-modifier-selections/mock';
import { mockRemoveProductDiscount } from '../../actions/remove-product-discount/mock';
import { mockRemoveProductFee } from '../../actions/remove-product-fee/mock';
import { mockSetActiveProductFee } from '../../actions/set-active-product-fee/mock';
import { mockSetActiveProductDiscount } from '../../actions/set-active-product-discount/mock';
import { mockGetActiveProduct } from '../../actions/get-active-product/mock';
import { mockSetActiveProduct } from '../../actions/set-active-product/mock';
import { mockAddProductNote } from '../../actions/add-product-note/mock';
import { mockAddProductToCart } from '../../actions/add-product-to-cart/mock';
import { mockRemoveProductFromCart } from '../../actions/remove-product-from-cart/mock';
import { mockRemoveCartDiscount } from '../../actions/remove-cart-discount/mock';
import { mockUpdateCartItemQuantity } from '../../actions/update-cart-item-quantity/mock';
import { mockAdjustInventory } from '../../actions/adjust-inventory/mock';
import { mockSetVariantUnavailable } from '../../actions/set-variant-unavailable/mock';
import { mockGetCustomStockActions } from '../../actions/get-custom-stock-actions/mock';
import { mockAssignCustomer } from '../../actions/assign-customer/mock';
import { mockAuthenticateUser } from '../../actions/authenticate-user/mock';
import { mockCalculateRefundTotal } from '../../actions/calculate-refund-total/mock';
import { mockCashPayment } from '../../actions/cash-payment/mock';
import { mockRecordExternalPayment } from '../../actions/record-external-payment/mock';
import { mockGetCashRoundingAmount } from '../../actions/get-cash-rounding-amount/mock';
import { mockGetCashChange } from '../../actions/get-cash-change/mock';
import { mockGetOrdersSummary } from '../../actions/get-orders-summary/mock';
import { mockCreatePaymentLink } from '../../actions/create-payment-link/mock';
import { mockChargeMoto } from '../../actions/charge-moto/mock';
import { mockStartCheckout } from '../../actions/start-checkout/mock';
import { mockAttachCheckoutContact } from '../../actions/attach-checkout-contact/mock';
import { mockApplyGiftCard } from '../../actions/apply-gift-card/mock';
import { mockRemoveGiftCard } from '../../actions/remove-gift-card/mock';
import { mockCompleteCheckout } from '../../actions/complete-checkout/mock';
import { mockGetAddressOptions } from '../../actions/get-address-options/mock';
import { mockSetOrderAddress } from '../../actions/set-order-address/mock';
import { mockGetShippingOptions } from '../../actions/get-shipping-options/mock';
import { mockSelectShippingOption } from '../../actions/select-shipping-option/mock';
import { mockGetOutlets } from '../../actions/get-outlets/mock';
import { mockSetOutlet } from '../../actions/set-outlet/mock';
import { mockResumeCheckout } from '../../actions/resume-checkout/mock';
import { mockGetCheckoutStatus } from '../../actions/get-checkout-status/mock';
import { mockGetShopperAccount } from '../../actions/get-shopper-account/mock';
import { mockGetSubscriptionPlans } from '../../actions/get-subscription-plans/mock';
import { mockCreateSubscription } from '../../actions/create-subscription/mock';
import { mockResendSubscriptionPaymentLink } from '../../actions/resend-subscription-payment-link/mock';
import { mockStartSubscriptionCheckout } from '../../actions/start-subscription-checkout/mock';
import { mockRequestShopperCode } from '../../actions/request-shopper-code/mock';
import { mockSignInShopper } from '../../actions/sign-in-shopper/mock';
import { mockSignOutShopper } from '../../actions/sign-out-shopper/mock';
import { mockGetShopperOrders } from '../../actions/get-shopper-orders/mock';
import { mockSearchAddresses } from '../../actions/search-addresses/mock';
import { mockGetAddressDetails } from '../../actions/get-address-details/mock';
import { mockGetShopperOrder } from '../../actions/get-shopper-order/mock';
import { mockGetMotoConfig } from '../../actions/get-moto-config/mock';
import { mockGetLoyalty } from '../../actions/get-loyalty/mock';
import { mockFindLoyaltyMember } from '../../actions/find-loyalty-member/mock';
import { mockStartLoyaltyCheck } from '../../actions/start-loyalty-check/mock';
import { mockConfirmLoyaltyCheck } from '../../actions/confirm-loyalty-check/mock';
import { mockJoinLoyalty } from '../../actions/join-loyalty/mock';
import { mockApplyLoyaltyReward } from '../../actions/apply-loyalty-reward/mock';
import { mockRemoveLoyaltyReward } from '../../actions/remove-loyalty-reward/mock';
import { mockGetTimeClockStatus } from '../../actions/get-time-clock-status/mock';
import { mockClockIn } from '../../actions/clock-in/mock';
import { mockClockOut } from '../../actions/clock-out/mock';
import { mockStartBreak } from '../../actions/start-break/mock';
import { mockEndBreak } from '../../actions/end-break/mock';
import { mockGetClockedInEmployees } from '../../actions/get-clocked-in-employees/mock';
import { mockGetTimeClockEntries } from '../../actions/get-time-clock-entries/mock';
import { mockGetTipSettings } from '../../actions/get-tip-settings/mock';
import { mockClearCart } from '../../actions/clear-cart/mock';
import { mockDeleteParkedOrder } from '../../actions/delete-parked-order/mock';
import { mockVoidOrder } from '../../actions/void-order/mock';
import { mockExampleFunction } from '../../actions/example-function/mock';
import { mockGetCategories } from '../../actions/get-categories/mock';
import { mockGetContext } from '../../actions/get-context/mock';
import { mockGetCurrentCart } from '../../actions/get-current-cart/mock';
import { mockGetCustomers } from '../../actions/get-customers/mock';
import { mockGetOrders } from '../../actions/get-orders/mock';
import { mockGetProducts } from '../../actions/get-products/mock';
import { mockGetBookingResources } from '../../actions/get-booking-resources/mock';
import { mockGetBookingAvailability } from '../../actions/get-booking-availability/mock';
import { mockGetBookingRentalEnds } from '../../actions/get-booking-rental-ends/mock';
import { mockGetBookings } from '../../actions/get-bookings/mock';
import { mockHoldBooking } from '../../actions/hold-booking/mock';
import { mockAddBookingToCart } from '../../actions/add-booking-to-cart/mock';
import { mockRemoveBookingFromCart } from '../../actions/remove-booking-from-cart/mock';
import { mockCancelBooking } from '../../actions/cancel-booking/mock';
import { mockGetRefunds } from '../../actions/get-refunds/mock';
import { mockGetTaxTables } from '../../actions/get-tax-tables/mock';
import { mockGetRemainingRefundableQuantities } from '../../actions/get-remaining-refundable-quantities/mock';
import { mockGoToStationHome } from '../../actions/go-to-station-home/mock';
import { mockInitiateRefund } from '../../actions/initiate-refund/mock';
import { mockOpenCashDrawer } from '../../actions/open-cash-drawer/mock';
import { mockAddCash } from '../../actions/add-cash/mock';
import { mockRemoveCash } from '../../actions/remove-cash/mock';
import { mockGetCashTransactions } from '../../actions/get-cash-transactions/mock';
import { mockGetCashDrawerBalance } from '../../actions/get-cash-drawer-balance/mock';
import { mockGetCashDrawerSetting } from '../../actions/get-cash-drawer-setting/mock';
import { mockRecordExpense } from '../../actions/record-expense/mock';
import { mockGetExpenseOptions } from '../../actions/get-expense-options/mock';
import { mockUploadExpenseReceipt } from '../../actions/upload-expense-receipt/mock';
import { mockGetReturnRequests } from '../../actions/get-return-requests/mock';
import { mockAcceptReturnRequest } from '../../actions/accept-return-request/mock';
import { mockDeclineReturnRequest } from '../../actions/decline-return-request/mock';
import { mockUploadMedia } from '../../actions/upload-media/mock';
import { mockOpenBarcodeScanner } from '../../actions/open-barcode-scanner/mock';
import { mockParkOrder } from '../../actions/park-order/mock';
import { mockPartialPayment } from '../../actions/partial-payment/mock';
import { mockProcessPartialRefund } from '../../actions/process-partial-refund/mock';
import { mockRedeemRefund } from '../../actions/redeem-refund/mock';
import { mockGetRefundPlan } from '../../actions/get-refund-plan/mock';
import { mockCheckPermission } from '../../actions/check-permission/mock';
import { mockRemoveCustomerFromCart } from '../../actions/remove-customer-from-cart/mock';
import { mockResetRefundDetails } from '../../actions/reset-refund-details/mock';
import { mockResumeParkedOrder } from '../../actions/resume-parked-order/mock';
import { mockResumeOrder } from '../../actions/resume-order/mock';
import { mockSetOrderMetadata } from '../../actions/set-order-metadata/mock';
import { mockAssignOrderUser } from '../../actions/assign-order-user/mock';
import { mockReleaseFromCart } from '../../actions/release-from-cart/mock';
import { mockSetOrderType } from '../../actions/set-order-type/mock';
import { mockSetScheduledFor } from '../../actions/set-scheduled-for/mock';
import { mockSetTaxOverride } from '../../actions/set-tax-override/mock';
import { mockSetOrderStatus } from '../../actions/set-order-status/mock';
import { mockGetOrderStatuses } from '../../actions/get-order-statuses/mock';
import { mockSelectAllRefundItems } from '../../actions/select-all-refund-items/mock';
import { mockSetRefundStockAction } from '../../actions/set-refund-stock-action/mock';
import { mockShowConfirmation } from '../../actions/show-confirmation/mock';
import { mockShowNotification } from '../../actions/show-notification/mock';
import { mockSwitchUser } from '../../actions/switch-user/mock';
import { mockTapToPayPayment } from '../../actions/tap-to-pay-payment/mock';
import { mockTerminalPayment } from '../../actions/terminal-payment/mock';
import { mockCardPayment } from '../../actions/card-payment/mock';
import { mockExtensionPayment } from '../../actions/extension-payment/mock';
import { mockRedeemPayment } from '../../actions/redeem-payment/mock';
import { mockGetGiftCard } from '../../actions/get-gift-card/mock';
import { mockRedeemGiftCard } from '../../actions/redeem-gift-card/mock';
import { mockAddGiftCardLoad } from '../../actions/add-gift-card-load/mock';
import { mockAddEgiftCard } from '../../actions/add-egift-card/mock';
import { mockGetGiftCardSettings } from '../../actions/get-gift-card-settings/mock';
import { mockIntegrationPayment } from '../../actions/integration-payment/mock';
import { mockAddNonRevenueItem } from '../../actions/add-non-revenue-item/mock';
import { mockAddCustomPayout } from '../../actions/add-custom-payout/mock';
import { mockEditCustomPayout } from '../../actions/edit-custom-payout/mock';
import { mockReversePayout } from '../../actions/reverse-payout/mock';
import { mockPayOutCash } from '../../actions/pay-out-cash/mock';
import { mockRemoveNonRevenueItem } from '../../actions/remove-non-revenue-item/mock';
import { mockGetFinalContext } from '../../actions/get-final-context/mock';
import { mockPrint } from '../../actions/print/mock';
import { mockSetActiveOrder } from '../../actions/set-active-order/mock';
import { mockGetCustomTables } from '../../actions/get-custom-tables/mock';
import { mockGetCustomTableData } from '../../actions/get-custom-table-data/mock';
import { mockGetCustomTableFields } from '../../actions/get-custom-table-fields/mock';
import { mockUpsertCustomTableData } from '../../actions/upsert-custom-table-data/mock';
import { mockDeleteCustomTableData } from '../../actions/delete-custom-table-data/mock';
import { mockGetCustomExtensions } from '../../actions/get-custom-extensions/mock';
import { mockGetCurrentCompanyCustomExtensions } from '../../actions/get-current-company-custom-extensions/mock';
import { mockGetCustomExtensionCustomTables } from '../../actions/get-custom-extension-custom-tables/mock';
import { mockGetSecretsKeys } from '../../actions/get-secrets-keys/mock';
import { mockGetSecretVal } from '../../actions/get-secret-val/mock';
import { mockSetSecretVal } from '../../actions/set-secret-val/mock';
import { mockGetUsers } from '../../actions/get-users/mock';
import { mockGetRoles } from '../../actions/get-roles/mock';
import { mockGetActiveOrder } from '../../actions/get-active-order/mock';
import { mockGetActiveCustomer } from '../../actions/get-active-customer/mock';
import { mockSetActiveCustomer } from '../../actions/set-active-customer/mock';
import { mockGetActiveOutlet } from '../../actions/get-active-outlet/mock';
import { mockGetActiveStation } from '../../actions/get-active-station/mock';
import { mockGetActiveSession } from '../../actions/get-active-session/mock';
import { mockGetActiveUser } from '../../actions/get-active-user/mock';
import { mockSetActiveUser } from '../../actions/set-active-user/mock';
import { mockSetActiveRefund } from '../../actions/set-active-refund/mock';
import { canTransitionMock } from '../../actions/can-transition/mock';
import { getAvailableTransitionsMock } from '../../actions/get-available-transitions/mock';
import { applyTransitionMock } from '../../actions/apply-transition/mock';
import { mockGetSmartGridLayout } from '../../actions/get-smart-grid-layout/mock';
import { mockSaveSmartGridLayout } from '../../actions/save-smart-grid-layout/mock';
import { mockSendEmail } from '../../actions/send-email/mock';
import { mockSendSms } from '../../actions/send-sms/mock';
import { mockSaveProduct } from '../../actions/save-product/mock';
import { mockDeleteProduct } from '../../actions/delete-product/mock';
import { mockGetProductVariants } from '../../actions/get-product-variants/mock';
import { mockGetInventory } from '../../actions/get-inventory/mock';
import { mockGetStockHistory } from '../../actions/get-stock-history/mock';
import { mockGetProductVisibility } from '../../actions/get-product-visibility/mock';
import { mockSaveProductSetup } from '../../actions/save-product-setup/mock';
import { mockDeleteProductSetup } from '../../actions/delete-product-setup/mock';
import { mockGetProductSetup } from '../../actions/get-product-setup/mock';
import { mockPreviewVariants } from '../../actions/preview-variants/mock';
import { mockComputeVariantChanges } from '../../actions/compute-variant-changes/mock';
import { RenderProviderActions } from './types';

export const RENDER_MOCKS: RenderProviderActions = {
  addCartDiscount: mockAddCartDiscount,
  addCartFee: mockAddCartFee,
  addCustomSale: mockAddCustomSale,
  editCustomSale: mockEditCustomSale,
  addCustomer: mockAddCustomer,
  editCustomer: mockEditCustomer,
  addCustomerNote: mockAddCustomerNote,
  removeCustomerNote: mockRemoveCustomerNote,
  addOrderNote: mockAddOrderNote,
  addProductDiscount: mockAddProductDiscount,
  addProductFee: mockAddProductFee,
  getProductModifierSelections: mockGetProductModifierSelections,
  getCompositePrice: mockGetCompositePrice,
  getCompositeAvailability: mockGetCompositeAvailability,
  setProductModifierSelections: mockSetProductModifierSelections,
  setActiveProductFee: mockSetActiveProductFee,
  setActiveProductDiscount: mockSetActiveProductDiscount,
  getActiveProduct: mockGetActiveProduct,
  setActiveProduct: mockSetActiveProduct,
  addProductNote: mockAddProductNote,
  addProductToCart: mockAddProductToCart,
  removeProductFromCart: mockRemoveProductFromCart,
  updateCartItemQuantity: mockUpdateCartItemQuantity,
  adjustInventory: mockAdjustInventory,
  setVariantUnavailable: mockSetVariantUnavailable,
  getCustomStockActions: mockGetCustomStockActions,
  assignCustomer: mockAssignCustomer,
  authenticateUser: mockAuthenticateUser,
  calculateRefundTotal: mockCalculateRefundTotal,
  cashPayment: mockCashPayment,
  recordExternalPayment: mockRecordExternalPayment,
  getCashRoundingAmount: mockGetCashRoundingAmount,
  getCashChange: mockGetCashChange,
  getOrdersSummary: mockGetOrdersSummary,
  createPaymentLink: mockCreatePaymentLink,
  chargeMoto: mockChargeMoto,
  startCheckout: mockStartCheckout,
  attachCheckoutContact: mockAttachCheckoutContact,
  applyGiftCard: mockApplyGiftCard,
  removeGiftCard: mockRemoveGiftCard,
  completeCheckout: mockCompleteCheckout,
  getAddressOptions: mockGetAddressOptions,
  searchAddresses: mockSearchAddresses,
  getAddressDetails: mockGetAddressDetails,
  setOrderAddress: mockSetOrderAddress,
  getShippingOptions: mockGetShippingOptions,
  selectShippingOption: mockSelectShippingOption,
  getOutlets: mockGetOutlets,
  setOutlet: mockSetOutlet,
  resumeCheckout: mockResumeCheckout,
  getCheckoutStatus: mockGetCheckoutStatus,
  getShopperAccount: mockGetShopperAccount,
  getSubscriptionPlans: mockGetSubscriptionPlans,
  createSubscription: mockCreateSubscription,
  resendSubscriptionPaymentLink: mockResendSubscriptionPaymentLink,
  startSubscriptionCheckout: mockStartSubscriptionCheckout,
  requestShopperCode: mockRequestShopperCode,
  signInShopper: mockSignInShopper,
  signOutShopper: mockSignOutShopper,
  getShopperOrders: mockGetShopperOrders,
  getShopperOrder: mockGetShopperOrder,
  getMotoConfig: mockGetMotoConfig,
  getLoyalty: mockGetLoyalty,
  findLoyaltyMember: mockFindLoyaltyMember,
  startLoyaltyCheck: mockStartLoyaltyCheck,
  confirmLoyaltyCheck: mockConfirmLoyaltyCheck,
  joinLoyalty: mockJoinLoyalty,
  applyLoyaltyReward: mockApplyLoyaltyReward,
  removeLoyaltyReward: mockRemoveLoyaltyReward,
  clearCart: mockClearCart,
  deleteParkedOrder: mockDeleteParkedOrder,
  voidOrder: mockVoidOrder,
  exampleFunction: mockExampleFunction,
  getCategories: mockGetCategories,
  getContext: mockGetContext,
  getCurrentCart: mockGetCurrentCart,
  getCustomers: mockGetCustomers,
  getOrders: mockGetOrders,
  getProducts: mockGetProducts,
  getBookingResources: mockGetBookingResources,
  getBookingAvailability: mockGetBookingAvailability,
  getBookingRentalEnds: mockGetBookingRentalEnds,
  getBookings: mockGetBookings,
  holdBooking: mockHoldBooking,
  addBookingToCart: mockAddBookingToCart,
  removeBookingFromCart: mockRemoveBookingFromCart,
  cancelBooking: mockCancelBooking,
  getRefunds: mockGetRefunds,
  getTaxTables: mockGetTaxTables,
  getRemainingRefundableQuantities: mockGetRemainingRefundableQuantities,
  goToStationHome: mockGoToStationHome,
  initiateRefund: mockInitiateRefund,
  openCashDrawer: mockOpenCashDrawer,
  addCash: mockAddCash,
  removeCash: mockRemoveCash,
  getCashTransactions: mockGetCashTransactions,
  getCashDrawerBalance: mockGetCashDrawerBalance,
  getCashDrawerSetting: mockGetCashDrawerSetting,
  recordExpense: mockRecordExpense,
  getExpenseOptions: mockGetExpenseOptions,
  uploadExpenseReceipt: mockUploadExpenseReceipt,
  getReturnRequests: mockGetReturnRequests,
  acceptReturnRequest: mockAcceptReturnRequest,
  declineReturnRequest: mockDeclineReturnRequest,
  uploadMedia: mockUploadMedia,
  openBarcodeScanner: mockOpenBarcodeScanner,
  parkOrder: mockParkOrder,
  partialPayment: mockPartialPayment,
  processPartialRefund: mockProcessPartialRefund,
  redeemRefund: mockRedeemRefund,
  getRefundPlan: mockGetRefundPlan,
  checkPermission: mockCheckPermission,
  removeCustomerFromCart: mockRemoveCustomerFromCart,
  removeCartDiscount: mockRemoveCartDiscount,
  resetRefundDetails: mockResetRefundDetails,
  resumeParkedOrder: mockResumeParkedOrder,
  resumeOrder: mockResumeOrder,
  setOrderMetadata: mockSetOrderMetadata,
  assignOrderUser: mockAssignOrderUser,
  releaseFromCart: mockReleaseFromCart,
  setOrderType: mockSetOrderType,
  setScheduledFor: mockSetScheduledFor,
  setTaxOverride: mockSetTaxOverride,
  setOrderStatus: mockSetOrderStatus,
  getOrderStatuses: mockGetOrderStatuses,
  selectAllRefundItems: mockSelectAllRefundItems,
  setRefundStockAction: mockSetRefundStockAction,
  showConfirmation: mockShowConfirmation,
  showNotification: mockShowNotification,
  switchUser: mockSwitchUser,
  tapToPayPayment: mockTapToPayPayment,
  terminalPayment: mockTerminalPayment,
  cardPayment: mockCardPayment,
  extensionPayment: mockExtensionPayment,
  redeemPayment: mockRedeemPayment,
  getGiftCard: mockGetGiftCard,
  redeemGiftCard: mockRedeemGiftCard,
  addGiftCardLoad: mockAddGiftCardLoad,
  addEgiftCard: mockAddEgiftCard,
  getGiftCardSettings: mockGetGiftCardSettings,
  integrationPayment: mockIntegrationPayment,
  addNonRevenueItem: mockAddNonRevenueItem,
  addCustomPayout: mockAddCustomPayout,
  editCustomPayout: mockEditCustomPayout,
  reversePayout: mockReversePayout,
  payOutCash: mockPayOutCash,
  getFinalContext: mockGetFinalContext,
  print: mockPrint,
  setActiveOrder: mockSetActiveOrder,
  getCustomTables: mockGetCustomTables,
  getCustomTableData: mockGetCustomTableData,
  getCustomTableFields: mockGetCustomTableFields,
  upsertCustomTableData: mockUpsertCustomTableData,
  deleteCustomTableData: mockDeleteCustomTableData,
  getCustomExtensions: mockGetCustomExtensions,
  getCurrentCompanyCustomExtensions: mockGetCurrentCompanyCustomExtensions,
  getCustomExtensionCustomTables: mockGetCustomExtensionCustomTables,
  getSecretsKeys: mockGetSecretsKeys,
  getSecretVal: mockGetSecretVal,
  setSecretVal: mockSetSecretVal,
  getUsers: mockGetUsers,
  getRoles: mockGetRoles,
  getActiveOrder: mockGetActiveOrder,
  getActiveCustomer: mockGetActiveCustomer,
  setActiveCustomer: mockSetActiveCustomer,
  getActiveOutlet: mockGetActiveOutlet,
  getActiveStation: mockGetActiveStation,
  getActiveSession: mockGetActiveSession,
  getActiveUser: mockGetActiveUser,
  setActiveUser: mockSetActiveUser,
  setActiveRefund: mockSetActiveRefund,
  removeProductDiscount: mockRemoveProductDiscount,
  removeProductFee: mockRemoveProductFee,
  removeProductNote: () => Promise.resolve({ success: true, timestamp: new Date().toISOString() }),
  removeCartFee: mockRemoveCartFee,
  removeOrderNote: mockRemoveOrderNote,
  removeCustomSale: mockRemoveCustomSale,
  removeNonRevenueItem: mockRemoveNonRevenueItem,
  canTransition: canTransitionMock,
  getAvailableTransitions: getAvailableTransitionsMock,
  applyTransition: applyTransitionMock,
  getSmartGridLayout: mockGetSmartGridLayout,
  saveSmartGridLayout: mockSaveSmartGridLayout,
  sendEmail: mockSendEmail,
  sendSms: mockSendSms,
  saveProduct: mockSaveProduct,
  deleteProduct: mockDeleteProduct,
  // Product domain reads
  getProductVariants: mockGetProductVariants,
  getInventory: mockGetInventory,
  getStockHistory: mockGetStockHistory,
  getProductVisibility: mockGetProductVisibility,
  // Category & attribute CRUD
  saveProductSetup: mockSaveProductSetup,
  deleteProductSetup: mockDeleteProductSetup,
  getProductSetup: mockGetProductSetup,
  // Product commands
  previewVariants: mockPreviewVariants,
  computeVariantChanges: mockComputeVariantChanges,
  getTimeClockStatus: mockGetTimeClockStatus,
  clockIn: mockClockIn,
  clockOut: mockClockOut,
  startBreak: mockStartBreak,
  endBreak: mockEndBreak,
  getClockedInEmployees: mockGetClockedInEmployees,
  getTimeClockEntries: mockGetTimeClockEntries,
  getTipSettings: mockGetTipSettings,
};
