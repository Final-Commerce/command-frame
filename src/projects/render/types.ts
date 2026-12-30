import type {
  ExampleFunction,
  GetProducts,
  AddCustomSale,
  EditCustomSale,
  GetCustomers,
  AssignCustomer,
  AddCustomer,
  EditCustomer,
  GetCategories,
  GetOrders,
  GetRefunds,
  GetTaxTables,
  GetCustomStockActions,
  AddProductDiscount,
  AddProductToCart,
  RemoveProductFromCart,
  UpdateCartItemQuantity,
  AddCartDiscount,
  GetContext,
  GetFinalContext,
  AddProductNote,
  AddProductFee,
  GetProductModifierSelections,
  GetCompositePrice,
  GetCompositeAvailability,
  SetProductModifierSelections,
  SetActiveProductFee,
  SetActiveProductDiscount,
  GetActiveProduct,
  SetActiveProduct,
  AdjustInventory,
  SetVariantUnavailable,
  AddOrderNote,
  AddCartFee,
  ClearCart,
  ParkOrder,
  ResumeParkedOrder,
  ResumeOrder,
  SetOrderMetadata,
  AssignOrderUser,
  ReleaseFromCart,
  SetOrderType,
  SetScheduledFor,
  SetTaxOverride,
  SetOrderStatus,
  GetOrderStatuses,
  DeleteParkedOrder,
  VoidOrder,
  InitiateRefund,
  CashPayment,
  RecordExternalPayment,
  GetCashRoundingAmount,
  GetCashChange,
  GetOrdersSummary,
  TapToPayPayment,
  TerminalPayment,
  CardPayment,
  ExtensionPayment,
  RedeemPayment,
  GetGiftCard,
  RedeemGiftCard,
  AddGiftCardLoad,
  AddEgiftCard,
  GetGiftCardSettings,
  AddNonRevenueItem,
  AddCustomPayout,
  EditCustomPayout,
  ReversePayout,
  PayOutCash,
  AddCustomerNote,
  RemoveCustomerNote,
  RemoveCustomerFromCart,
  GoToStationHome,
  OpenCashDrawer,
  AddCash,
  RemoveCash,
  GetCashTransactions,
  GetCashDrawerBalance,
  GetCashDrawerSetting,
  RecordExpense,
  GetExpenseOptions,
  UploadExpenseReceipt,
  GetReturnRequests,
  AcceptReturnRequest,
  DeclineReturnRequest,
  UploadMedia,
  OpenBarcodeScanner,
  ShowNotification,
  ShowConfirmation,
  AuthenticateUser,
  PartialPayment,
  SwitchUser,
  SetRefundStockAction,
  SelectAllRefundItems,
  ResetRefundDetails,
  CalculateRefundTotal,
  GetRemainingRefundableQuantities,
  ProcessPartialRefund,
  RedeemRefund,
  GetRefundPlan,
  CheckPermission,
  GetCurrentCart,
  Print,
  SetActiveOrder,
  GetCustomTables,
  GetCustomTableData,
  UpsertCustomTableData,
  DeleteCustomTableData,
  GetCustomExtensions,
  GetCurrentCompanyCustomExtensions,
  GetCustomExtensionCustomTables,
  GetCustomTableFields,
  GetSecretsKeys,
  GetSecretVal,
  SetSecretVal,
  GetUsers,
  GetRoles,
  RemoveCartDiscount,
  GetActiveOrder,
  GetActiveCustomer,
  SetActiveCustomer,
  GetActiveOutlet,
  GetActiveStation,
  GetActiveSession,
  GetActiveUser,
  SetActiveUser,
  SetActiveRefund,
  RemoveProductDiscount,
  RemoveProductFee,
  RemoveProductNote,
  RemoveCartFee,
  RemoveOrderNote,
  RemoveCustomSale,
  RemoveNonRevenueItem,
  CanTransition,
  GetAvailableTransitions,
  ApplyTransition,
  IntegrationPayment,
  GetSmartGridLayout,
  SaveSmartGridLayout,
  SendEmail,
  SendSms,
  SaveProduct,
  DeleteProduct,
  GetProductVariants,
  GetInventory,
  GetStockHistory,
  GetProductVisibility,
  GetOutlets,
  SaveProductSetup,
  DeleteProductSetup,
  GetProductSetup,
  PreviewVariants,
  ComputeVariantChanges,
  GetBookingResources,
  GetBookingAvailability,
  GetBookingRentalEnds,
  GetBookings,
  HoldBooking,
  AddBookingToCart,
  RemoveBookingFromCart,
  CancelBooking,
  CreatePaymentLink,
  ChargeMoto,
  StartCheckout,
  AttachCheckoutContact,
  ApplyGiftCard,
  RemoveGiftCard,
  CompleteCheckout,
  GetAddressOptions,
  SetOrderAddress,
  GetShippingOptions,
  SelectShippingOption,
  SetOutlet,
  ResumeCheckout,
  GetCheckoutStatus,
  GetShopperAccount,
  GetSubscriptionPlans,
  CreateSubscription,
  ResendSubscriptionPaymentLink,
  StartSubscriptionCheckout,
  RequestShopperCode,
  SignInShopper,
  SignOutShopper,
  GetShopperOrders,
  GetShopperOrder,
  SearchAddresses,
  GetAddressDetails,
  GetMotoConfig,
  GetLoyalty,
  FindLoyaltyMember,
  StartLoyaltyCheck,
  ConfirmLoyaltyCheck,
  JoinLoyalty,
  ApplyLoyaltyReward,
  RemoveLoyaltyReward,
  GetTimeClockStatus,
  ClockIn,
  ClockOut,
  StartBreak,
  EndBreak,
  GetClockedInEmployees,
  GetTimeClockEntries,
  GetTipSettings,
} from '../../index';

export interface RenderProviderActions {
  exampleFunction: ExampleFunction;
  getProducts: GetProducts;
  // Booking (FT-0064): every one of these is answered from the host's own synced data and works
  // offline — availability is computed on the device from the rules, and a hold is written there
  // too. What that costs is the guarantee: two tills with no line between them can both take the
  // same window, and the shop resolves it afterwards like any other double booking.
  getBookingResources: GetBookingResources;
  getBookingAvailability: GetBookingAvailability;
  getBookingRentalEnds: GetBookingRentalEnds;
  getBookings: GetBookings;
  holdBooking: HoldBooking;
  addBookingToCart: AddBookingToCart;
  removeBookingFromCart: RemoveBookingFromCart;
  cancelBooking: CancelBooking;
  addCustomSale: AddCustomSale;
  editCustomSale: EditCustomSale;
  getCustomers: GetCustomers;
  assignCustomer: AssignCustomer;
  addCustomer: AddCustomer;
  editCustomer: EditCustomer;
  getCategories: GetCategories;
  getOrders: GetOrders;
  getRefunds: GetRefunds;
  getTaxTables: GetTaxTables;
  addProductDiscount: AddProductDiscount;
  addProductToCart: AddProductToCart;
  removeProductFromCart: RemoveProductFromCart;
  updateCartItemQuantity: UpdateCartItemQuantity;
  addCartDiscount: AddCartDiscount;
  getContext: GetContext;
  getFinalContext: GetFinalContext;
  addProductNote: AddProductNote;
  addProductFee: AddProductFee;
  getProductModifierSelections: GetProductModifierSelections;
  getCompositePrice: GetCompositePrice;
  getCompositeAvailability: GetCompositeAvailability;
  setProductModifierSelections: SetProductModifierSelections;
  setActiveProductFee: SetActiveProductFee;
  setActiveProductDiscount: SetActiveProductDiscount;
  getActiveProduct: GetActiveProduct;
  setActiveProduct: SetActiveProduct;
  adjustInventory: AdjustInventory;
  setVariantUnavailable: SetVariantUnavailable;
  getCustomStockActions: GetCustomStockActions;
  addOrderNote: AddOrderNote;
  addCartFee: AddCartFee;
  clearCart: ClearCart;
  parkOrder: ParkOrder;
  resumeParkedOrder: ResumeParkedOrder;
  resumeOrder: ResumeOrder;
  setOrderMetadata: SetOrderMetadata;
  assignOrderUser: AssignOrderUser;
  releaseFromCart: ReleaseFromCart;
  setOrderType: SetOrderType;
  setScheduledFor: SetScheduledFor;
  setTaxOverride: SetTaxOverride;
  setOrderStatus: SetOrderStatus;
  getOrderStatuses: GetOrderStatuses;
  deleteParkedOrder: DeleteParkedOrder;
  voidOrder: VoidOrder;
  initiateRefund: InitiateRefund;
  cashPayment: CashPayment;
  recordExternalPayment: RecordExternalPayment;
  getCashRoundingAmount: GetCashRoundingAmount;
  getCashChange: GetCashChange;
  getOrdersSummary: GetOrdersSummary;
  tapToPayPayment: TapToPayPayment;
  terminalPayment: TerminalPayment;
  cardPayment: CardPayment;
  extensionPayment: ExtensionPayment;
  redeemPayment: RedeemPayment;
  getGiftCard: GetGiftCard;
  redeemGiftCard: RedeemGiftCard;
  addGiftCardLoad: AddGiftCardLoad;
  addEgiftCard: AddEgiftCard;
  getGiftCardSettings: GetGiftCardSettings;
  integrationPayment: IntegrationPayment;
  createPaymentLink: CreatePaymentLink;
  chargeMoto: ChargeMoto;
  /**
   * ONLINE checkout — served only by the storefront runtime (a published
   * website). The till tenders above are refused there, and this is refused on
   * a register, because the two declare different things to the card networks.
   */
  startCheckout: StartCheckout;
  attachCheckoutContact: AttachCheckoutContact;
  /**
   * Paying an online order with a gift card. Storefront-only, like `startCheckout`: the page names
   * a card and never an amount, and `completeCheckout` places an order the cards pay for in full.
   */
  applyGiftCard: ApplyGiftCard;
  removeGiftCard: RemoveGiftCard;
  completeCheckout: CompleteCheckout;
  /** Shipping, on the till (ship-to) and the website alike. The runtime prices; the flow renders. */
  getAddressOptions: GetAddressOptions;
  searchAddresses: SearchAddresses;
  getAddressDetails: GetAddressDetails;
  setOrderAddress: SetOrderAddress;
  getShippingOptions: GetShippingOptions;
  selectShippingOption: SelectShippingOption;
  getOutlets: GetOutlets;
  setOutlet: SetOutlet;
  /**
   * The RETURN LEG of an online checkout, after a redirect payment method or
   * 3-D Secure sent the shopper away and back. Storefront-only, like
   * `startCheckout`, and safe to call on every page load.
   */
  resumeCheckout: ResumeCheckout;
  /** Where an online order stands now, by its order password. Storefront-only. */
  getCheckoutStatus: GetCheckoutStatus;
  /** The shopper account on a store's website (sign in, this store's orders). Storefront-only. */
  getShopperAccount: GetShopperAccount;
  getSubscriptionPlans: GetSubscriptionPlans;
  createSubscription: CreateSubscription;
  resendSubscriptionPaymentLink: ResendSubscriptionPaymentLink;
  /** A website shopper subscribes to a plan; the server prices period 1 and emails the link. Storefront-only. */
  startSubscriptionCheckout: StartSubscriptionCheckout;
  requestShopperCode: RequestShopperCode;
  signInShopper: SignInShopper;
  signOutShopper: SignOutShopper;
  getShopperOrders: GetShopperOrders;
  getShopperOrder: GetShopperOrder;
  getMotoConfig: GetMotoConfig;
  // Loyalty (Engage): the host asks Engage with its own sign-in and puts what it answers on the
  // cart itself; a flow never handles a token, a hold's label or a customer's email or phone.
  getLoyalty: GetLoyalty;
  findLoyaltyMember: FindLoyaltyMember;
  startLoyaltyCheck: StartLoyaltyCheck;
  confirmLoyaltyCheck: ConfirmLoyaltyCheck;
  joinLoyalty: JoinLoyalty;
  applyLoyaltyReward: ApplyLoyaltyReward;
  removeLoyaltyReward: RemoveLoyaltyReward;
  addNonRevenueItem: AddNonRevenueItem;
  addCustomPayout: AddCustomPayout;
  editCustomPayout: EditCustomPayout;
  reversePayout: ReversePayout;
  payOutCash: PayOutCash;
  addCustomerNote: AddCustomerNote;
  removeCustomerNote: RemoveCustomerNote;
  removeCustomerFromCart: RemoveCustomerFromCart;
  removeCartDiscount: RemoveCartDiscount;
  goToStationHome: GoToStationHome;
  openCashDrawer: OpenCashDrawer;
  addCash: AddCash;
  removeCash: RemoveCash;
  getCashTransactions: GetCashTransactions;
  getCashDrawerBalance: GetCashDrawerBalance;
  getCashDrawerSetting: GetCashDrawerSetting;
  recordExpense: RecordExpense;
  getExpenseOptions: GetExpenseOptions;
  uploadExpenseReceipt: UploadExpenseReceipt;
  getReturnRequests: GetReturnRequests;
  acceptReturnRequest: AcceptReturnRequest;
  declineReturnRequest: DeclineReturnRequest;
  uploadMedia: UploadMedia;
  openBarcodeScanner: OpenBarcodeScanner;
  showNotification: ShowNotification;
  showConfirmation: ShowConfirmation;
  authenticateUser: AuthenticateUser;
  partialPayment: PartialPayment;
  switchUser: SwitchUser;
  setRefundStockAction: SetRefundStockAction;
  selectAllRefundItems: SelectAllRefundItems;
  resetRefundDetails: ResetRefundDetails;
  calculateRefundTotal: CalculateRefundTotal;
  getRemainingRefundableQuantities: GetRemainingRefundableQuantities;
  processPartialRefund: ProcessPartialRefund;
  redeemRefund: RedeemRefund;
  getRefundPlan: GetRefundPlan;
  checkPermission: CheckPermission;
  getCurrentCart: GetCurrentCart;
  print: Print;
  setActiveOrder: SetActiveOrder;
  getCustomTables: GetCustomTables;
  getCustomTableData: GetCustomTableData;
  upsertCustomTableData: UpsertCustomTableData;
  deleteCustomTableData: DeleteCustomTableData;
  getCustomExtensions: GetCustomExtensions;
  getCurrentCompanyCustomExtensions: GetCurrentCompanyCustomExtensions;
  getCustomExtensionCustomTables: GetCustomExtensionCustomTables;
  getCustomTableFields: GetCustomTableFields;
  getSecretsKeys: GetSecretsKeys;
  getSecretVal: GetSecretVal;
  setSecretVal: SetSecretVal;
  getUsers: GetUsers;
  getRoles: GetRoles;
  getActiveOrder: GetActiveOrder;
  getActiveCustomer: GetActiveCustomer;
  setActiveCustomer: SetActiveCustomer;
  getActiveOutlet: GetActiveOutlet;
  getActiveStation: GetActiveStation;
  getActiveSession: GetActiveSession;
  getActiveUser: GetActiveUser;
  setActiveUser: SetActiveUser;
  setActiveRefund: SetActiveRefund;
  removeProductDiscount: RemoveProductDiscount;
  removeProductFee: RemoveProductFee;
  removeProductNote: RemoveProductNote;
  removeCartFee: RemoveCartFee;
  removeOrderNote: RemoveOrderNote;
  removeCustomSale: RemoveCustomSale;
  removeNonRevenueItem: RemoveNonRevenueItem;
  canTransition: CanTransition;
  getAvailableTransitions: GetAvailableTransitions;
  applyTransition: ApplyTransition;
  getSmartGridLayout: GetSmartGridLayout;
  saveSmartGridLayout: SaveSmartGridLayout;
  sendEmail: SendEmail;
  sendSms: SendSms;
  saveProduct: SaveProduct;
  deleteProduct: DeleteProduct;
  // Product domain reads
  getProductVariants: GetProductVariants;
  getInventory: GetInventory;
  getStockHistory: GetStockHistory;
  getProductVisibility: GetProductVisibility;
  // Category & attribute CRUD
  saveProductSetup: SaveProductSetup;
  deleteProductSetup: DeleteProductSetup;
  getProductSetup: GetProductSetup;
  // Product commands
  previewVariants: PreviewVariants;
  computeVariantChanges: ComputeVariantChanges;
  getTimeClockStatus: GetTimeClockStatus;
  clockIn: ClockIn;
  clockOut: ClockOut;
  startBreak: StartBreak;
  endBreak: EndBreak;
  getClockedInEmployees: GetClockedInEmployees;
  getTimeClockEntries: GetTimeClockEntries;
  getTipSettings: GetTipSettings;
}
