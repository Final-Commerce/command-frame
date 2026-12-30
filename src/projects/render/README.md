# @final-commerce/command-frame

A TypeScript library for communication between iframes and their parent windows using postMessage with type safety and error handling.

## Installation

```bash
npm install @final-commerce/command-frame
```

This package is available on the public NPM registry.

## Table of Contents

- [API Overview](#api-overview)
- [Quick Start](#quick-start)
- [Commands Documentation](#commands-documentation)
- [Pub/Sub System](#pubsub-system)
- [Examples](#examples)
- [Debugging](#debugging)
- [Type Safety](#type-safety)
- [License](#license)

## API Overview

The library provides a `command` namespace object containing all available commands. Each command is a typed function that communicates with the parent window via postMessage.

### Available Commands

#### Data Retrieval

- **[getCustomers](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-customers/README.md)** - Retrieve a list of customers from the parent application
- **[getProducts](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-products/README.md)** - Retrieve a list of products from the parent application
- **[getCategories](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-categories/README.md)** - Retrieve a list of categories from the parent application
- **[getOrders](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-orders/README.md)** - Retrieve a list of orders from the system with optional filtering, sorting, and pagination
- **[getCurrentCart](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-current-cart/README.md)** - Retrieve the current cart object with all its contents
- **[getActiveOrder](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-active-order/README.md)** - Retrieve the currently active order from the POS session
- **[getActiveCustomer](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-active-customer/README.md)** - Retrieve the active customer on the session/cart
- **[getActiveOutlet](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-active-outlet/README.md)** - Retrieve the active outlet
- **[getActiveStation](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-active-station/README.md)** - Retrieve the active station
- **[getActiveSession](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-active-session/README.md)** - Retrieve the active register session (cash session)
- **[getActiveUser](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-active-user/README.md)** - Retrieve the active POS user (employee)
- **[getContext](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-context/README.md)** - Get current environment/context information (user, company, device, station, outlet, build)
- **[getFinalContext](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-final-context/README.md)** - Get final context information (project name)
- **[getActiveProduct](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-active-product/README.md)** - Retrieve the currently active/selected product in the POS interface

#### Product Actions

- **[addProductToCart](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-product-to-cart/README.md)** - Add a product to the cart with optional discounts, fees, and notes
- **[removeProductFromCart](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/remove-product-from-cart/README.md)** - Remove a product from the cart (using `internalId`)
- **[updateCartItemQuantity](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/update-cart-item-quantity/README.md)** - Update the quantity of a cart item (using `internalId`)
- **[addProductDiscount](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-product-discount/README.md)** - Add a discount to a specific product in the cart (using `internalId`)
- **[addProductNote](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-product-note/README.md)** - Add a note to a specific product in the cart (using `internalId`)
- **[addProductFee](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-product-fee/README.md)** - Add a fee to a specific product in the cart (using `internalId`)
- **[adjustInventory](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/adjust-inventory/README.md)** - Adjust inventory/stock level for a specific product variant
- **[setVariantUnavailable](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-variant-unavailable/README.md)** - Mark or unmark a variant as unavailable at the active outlet
- **[getCompositePrice](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-composite-price/README.md)** - Price a composite's current picks before adding it (a picker's running total)
- **[getCompositeAvailability](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-composite-availability/README.md)** - The start times every bookable pick of a composite is free at (one date picker for the whole composite)
- **[getBookingRentalEnds](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-booking-rental-ends/README.md)** - The ends a rental from one check-in may have (a range calendar's enabled days and highlight)
- **[setActiveProduct](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-active-product/README.md)** - Set a product as the active product in the POS interface by variant ID

#### Product Reads & Variant Helpers

- **[getProductVariants](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-product-variants/README.md)** - Retrieve the variants of a single product
- **[getInventory](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-inventory/README.md)** - Inventory rows for a product, optionally narrowed to a variant and/or outlet (in the variant's unit)
- **[getStockHistory](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-stock-history/README.md)** - The stock-changes audit trail for a product, newest first (in the variant's unit)
- **[getProductVisibility](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-product-visibility/README.md)** - The outlets where a product is hidden from the catalog
- **[getProductSetup](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-product-setup/README.md)** - List the setup records of one type (units, unit families, modifiers, booking rule sets, booking resources, attributes)
- **[previewVariants](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/preview-variants/README.md)** - Pure math, no writes: the variant-matrix preview for the selected attribute options
- **[computeVariantChanges](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/compute-variant-changes/README.md)** - Pure math, no writes: what changed between two variant arrays, in `saveProduct`'s `variants.change` shape

#### Order Actions

- **[addCustomSale](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-custom-sale/README.md)** - Add a custom sale item to the cart
- **[editCustomSale](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/edit-custom-sale/README.md)** - Edit an existing custom sale line (label, price, quantity, taxes)
- **[addCartDiscount](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-cart-discount/README.md)** - Add a discount to the entire cart
- **[removeCartDiscount](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/remove-cart-discount/README.md)** - Remove the cart-level discount from the current cart
- **[addOrderNote](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-order-note/README.md)** - Add a note to the current order/cart
- **[addCartFee](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-cart-fee/README.md)** - Add a fee to the entire cart
- **[removeCartFee](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/remove-cart-fee/README.md)** - Remove a cart-level fee by index in `customFee`
- **[addNonRevenueItem](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-non-revenue-item/README.md)** - Add a non-revenue line (e.g. gift card load); response and `getCurrentCart().nonRevenueItems` use `externalId` for the line id
- **[addCustomPayout](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-custom-payout/README.md)** - Give the customer money on this order (lottery prize, bottle return): the mirror of a custom sale, taken off the bill and never a sale
- **[editCustomPayout](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/edit-custom-payout/README.md)** - Change a payout line in the cart (name, amount for each, quantity, reference)
- **[reversePayout](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/reverse-payout/README.md)** - Take back a payout made by mistake: the customer gives the money back on this order
- **[payOutCash](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/pay-out-cash/README.md)** - Complete an order whose payouts are worth more than its purchases, paying the difference in cash
- **[clearCart](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/clear-cart/README.md)** - Clear all items from the current cart
- **[parkOrder](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/park-order/README.md)** - Park (save) the current order for later retrieval
- **[resumeParkedOrder](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/resume-parked-order/README.md)** - Resume a previously parked order
- **[resumeOrder](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/resume-order/README.md)** - Resume any open order (parked or not) into the cart; in-cart, completed, refunded and cancelled orders are rejected
- **[setOrderMetadata](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-order-metadata/README.md)** - Set or remove free-form key/value metadata on an order or the live cart (e.g. a delivery note); syncs with the order
- **[setOrderType](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-order-type/README.md)** - Label an order (or the live cart) with a free-text type such as `delivery`; display and `getOrders` filtering only, no logic
- **[setScheduledFor](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-scheduled-for/README.md)** - When the customer wants the order (e.g. a pizza for 7 pm), on an order or the live cart; `null` = as soon as possible; `getOrders` filters and sorts by it
- **[setTaxOverride](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-tax-override/README.md)** - Turn all tax off (or back on) for one cart line or the whole sale before payment; recorded as `taxOverride` (not charged, by staff, who/when/where) on the lines and the order
- **[setOrderStatus](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-order-status/README.md)** - Set one of the flow's custom order statuses on an order (by key); bound statuses move the fulfillment state, and can require a payment state
- **[getOrderStatuses](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-order-statuses/README.md)** - The running flow's custom order statuses
- **[assignOrderUser](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/assign-order-user/README.md)** - Assign a user (e.g. the driver) to an order, or unassign; one assignee at a time, synced with the order
- **[releaseFromCart](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/release-from-cart/README.md)** - Take the order out of the cart unchanged (saved with `inCart.active: false`) and clear the terminal; resume it later with `resumeOrder`
- **[deleteParkedOrder](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/delete-parked-order/README.md)** - Delete a parked order
- **[voidOrder](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/void-order/README.md)** - Cancel an open (not-yet-completed) order: a pure void when nothing was captured, an automatic full refund of captured split legs when a deposit was taken; completed orders are rejected (`ORDER_NOT_VOIDABLE`) and go through the refund flow
- **[cashPayment](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/cash-payment/README.md)** - Pay with cash (required minor-unit amount; `tenderedAmount` for flow-owned change)
- **[recordExternalPayment](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/record-external-payment/README.md)** - Record money taken outside the terminal (online, delivery app, voucher) under a label — full balance or a partial amount, optionally with a tip already paid there; no reader, drawer or change
- **[getCashRoundingAmount](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-cash-rounding-amount/README.md)** - Preview the cash-rounded charge for an amount
- **[getCashChange](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-cash-change/README.md)** - What a cash tender gives back, computed by the till (after cash rounding)
- **[getOrdersSummary](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-orders-summary/README.md)** - Order count, total and completed/refunded shares for the getOrders filters, from the till
- **[createPaymentLink](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/create-payment-link/README.md)** - Create a hosted payment link for the current cart and text/email it to the customer, optionally for part of what is left (`amount`) and with the order parked on hold (`holdOrder`) (Adyen-only)
- **[getSubscriptionPlans](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-subscription-plans/README.md)** - The active subscription plans (own price per period) and their lines' products as this till serves them
- **[createSubscription](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/create-subscription/README.md)** - Subscribe the cart's customer to a plan: the plan is rung up and the cart becomes period 1's order, paid by link (`firstPayment: { method: 'link' }`); the card is stored
- **[resendSubscriptionPaymentLink](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/resend-subscription-payment-link/README.md)** - Send a subscription's period-1 payment link again when the email or SMS did not go out (same live link)
- **[startSubscriptionCheckout](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/start-subscription-checkout/README.md)** - Subscribe a shopper on a published website to `quantity` units of a plan: the server prices period 1 and emails the link that pays it in My Account (storefront-only)
- **[chargeMoto](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/charge-moto/README.md)** - Charge a keyed (card-not-present) MOTO sale for the current cart (Adyen-only)
- **[startCheckout](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/start-checkout/README.md)** - Take an ONLINE payment on a published website: create the server-priced order and mount the provider's hosted card fields (the only tender available on a storefront)
- **[resumeCheckout](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/resume-checkout/README.md)** - Finish an online checkout the shopper was redirected away from (3-D Secure, bank apps, wallets); call it on every page load of your checkout screen
- **[getGiftCard](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-gift-card/README.md)** - Look up a gift card by its number: balance, `status` (`active` / `unsold`), `faceValue`, `locked`; answers from the till's own copy (`offline: true`) when the server cannot be reached
- **[getGiftCardSettings](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-gift-card-settings/README.md)** - What the company sells gift cards for: preset amounts, whether a typed amount is allowed, the most a card may hold (works offline; on a website also `onlineEnabled` and `maxPerOrder`)
- **[addGiftCardLoad](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-gift-card-load/README.md)** - Sell or reload a gift card: a cart line for the amount, naming the card; the server credits it once the paid order reaches it
- **[addEgiftCard](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-egift-card/README.md)** - Sell an e-gift card: a cart line for the amount and the recipient; the server numbers the card and emails it once the paid order reaches it (also on a website)
- **[redeemGiftCard](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/redeem-gift-card/README.md)** - Pay with a gift card: the server debits it, then the payment goes on the order as a `redeem` tender (offline: against the till's own copy)
- **[applyGiftCard](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/apply-gift-card/README.md)** - On a website: pay the order `startCheckout` made with a gift card, by its number and PIN (never an amount); the card fields are made again for what is left
- **[removeGiftCard](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/remove-gift-card/README.md)** - On a website: take a gift card off the order again
- **[completeCheckout](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/complete-checkout/README.md)** - On a website: place an order that gift cards pay for in full (the "Place order" button when there is no card form)
- **[getMotoConfig](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-moto-config/README.md)** - The Adyen client key, environment and country a flow needs to mount card fields for `chargeMoto` (host-injected; never bake a key into a build)
- **[getLoyalty](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-loyalty/README.md)** - The programme, the member on this sale, whether they can join, staff or customer mode, and the rewards on the cart (Engage)
- **[findLoyaltyMember](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/find-loyalty-member/README.md)** - Staff mode: find a card by its number, a phone or an email and make it the member on this sale
- **[startLoyaltyCheck](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/start-loyalty-check/README.md)** - Send a code to prove a card is theirs on a screen the customer uses (website, kiosk)
- **[confirmLoyaltyCheck](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/confirm-loyalty-check/README.md)** - The code typed back: the card it proved becomes the member on this sale
- **[joinLoyalty](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/join-loyalty/README.md)** - Join the customer on this sale (customer mode: with what their code proved)
- **[applyLoyaltyReward](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/apply-loyalty-reward/README.md)** - Hold a reward, an offer or a coupon code and put its discount on the cart, in one call
- **[removeLoyaltyReward](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/remove-loyalty-reward/README.md)** - Take an applied reward off the cart and give its stamps or points back
- **[tapToPayPayment](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/tap-to-pay-payment/README.md)** - Initiate a tap-to-pay payment
- **[terminalPayment](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/terminal-payment/README.md)** - Initiate a terminal payment
- **[cardPayment](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/card-payment/README.md)** - Take a card payment on whichever reader the station has (Bluetooth reader, then cloud terminal, then Tap to Pay)
- **[partialPayment](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/partial-payment/README.md)** - Initiate a partial/split payment
- **[setActiveOrder](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-active-order/README.md)** - Load an order by id and set it as the active order

#### Customer Actions

- **[addCustomer](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-customer/README.md)** - Add a new customer to the local database
- **[assignCustomer](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/assign-customer/README.md)** - Assign an existing customer to the current session/cart
- **[setActiveCustomer](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-active-customer/README.md)** - Set the active customer by id (loads from local DB)
- **[addCustomerNote](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-customer-note/README.md)** - Add a note to a customer's record
- **[removeCustomerNote](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/remove-customer-note/README.md)** - Remove a note from a customer's record by note id (host resolves the customer)
- **[removeCustomerFromCart](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/remove-customer-from-cart/README.md)** - Remove the currently assigned customer from the cart

#### System Actions

- **[goToStationHome](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/go-to-station-home/README.md)** - Navigate to the station home page
- **[openCashDrawer](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/open-cash-drawer/README.md)** - Open the cash drawer, and optionally log the opening in the cash ledger
- **[addCash](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-cash/README.md)** - Record cash put into the drawer
- **[removeCash](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/remove-cash/README.md)** - Record cash taken out of the drawer
- **[getCashTransactions](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-cash-transactions/README.md)** - Read the cash ledger of a register session
- **[getCashDrawerBalance](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-cash-drawer-balance/README.md)** - Read the expected cash in the drawer
- **[getCashDrawerSetting](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-cash-drawer-setting/README.md)** - Read the station's "When to open the cash drawer" setting
- **[recordExpense](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/record-expense/README.md)** - Record an expense (money spent outside the POS). Needs a connection
- **[getExpenseOptions](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-expense-options/README.md)** - Read the expense categories and payment method names
- **[uploadExpenseReceipt](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/upload-expense-receipt/README.md)** - Store a receipt photo or PDF to attach to an expense. Needs a connection
- **[getReturnRequests](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-return-requests/README.md)** - List shoppers' return requests on online orders. Needs a connection
- **[acceptReturnRequest](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/accept-return-request/README.md)** - Accept a return request. Needs a connection
- **[declineReturnRequest](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/decline-return-request/README.md)** - Decline a return request, with an optional reason. Needs a connection
- **[uploadMedia](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/upload-media/README.md)** - Upload a file and get its URL, for product images. Needs a connection
- **[openBarcodeScanner](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/open-barcode-scanner/README.md)** - Open the device's camera barcode scanner
- **[print](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/print/README.md)** - Print content to a connected printer or open browser print dialog (supports images, HTML, selectors, and receipts)
- **[showNotification](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/show-notification/README.md)** - Show a notification message
- **[showConfirmation](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/show-confirmation/README.md)** - Show a confirmation dialog
- **[authenticateUser](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/authenticate-user/README.md)** - Trigger user authentication for specific roles
- **[switchUser](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/switch-user/README.md)** - Switch the current user to a different user
- **[setActiveUser](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-active-user/README.md)** - Set the active POS user by id (loads from local DB; respects outlet access when an outlet is active)
- **[checkPermission](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/check-permission/README.md)** - Check whether the active user's role grants a permission (pure read, for UI pre-gating)

#### Time Clock

- **[getTimeClockStatus](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-time-clock-status/README.md)** - The active employee's current time-clock state (out, clocked in, or on break)
- **[clockIn](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/clock-in/README.md)** - Start a shift for the active employee
- **[clockOut](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/clock-out/README.md)** - End the active employee's shift
- **[startBreak](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/start-break/README.md)** - Start a break on the active employee's shift
- **[endBreak](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/end-break/README.md)** - End the active employee's break
- **[getClockedInEmployees](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-clocked-in-employees/README.md)** - List everyone who has an open shift
- **[getTimeClockEntries](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-time-clock-entries/README.md)** - Read-only: the clock-in shifts in a date range (shop's local days), filterable by employee, current role and outlet. For hours-worked reports.
- **[getTipSettings](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-tip-settings/README.md)** - Read-only: the tips setting this station runs on (on/off, presets, labels), resolved station → outlet → flow → company → default, as the POS's own tip prompt reads it.

#### Active outlet, station, and session

> **Removed:** `setActiveOutlet`, `setActiveStation`, and `setActiveSession` are no longer commands. The active outlet, station, and session are host-owned selection context (set by the host/shell during selection), not settable from the runtime. Use `getActiveOutlet` / `getActiveStation` / `getActiveSession` to read them.

#### Refund Actions

- **[initiateRefund](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/initiate-refund/README.md)** - **Deprecated** — stages an order as the refund target (no UI opens; the host popup is disabled). Build refund UI in the flow.
- **[setActiveRefund](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-active-refund/README.md)** - Load an order by id, open refund UI, and initialize refund selection state
- **[selectAllRefundItems](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/select-all-refund-items/README.md)** - Select all remaining refundable items for a full refund
- **[resetRefundDetails](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/reset-refund-details/README.md)** - Clear all refund selections
- **[setRefundStockAction](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-refund-stock-action/README.md)** - Set stock handling option (restock/damage) for a refunded item
- **[calculateRefundTotal](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/calculate-refund-total/README.md)** - Calculate refund total based on current selections
- **[getRefundPlan](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-refund-plan/README.md)** - Read-only: query the engine's own per-source and order-level refund capacity, so a flow can present accurate options without recomputing them client-side
- **[processPartialRefund](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/process-partial-refund/README.md)** - Process a partial refund based on current selections, with optional headless multi-tender allocation (`openUI: false` + `legs`, including mixed gift-card destinations)
- **[redeemRefund](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/redeem-refund/README.md)** - Refund an already-captured payment onto a gift-card/redeem tender; credit-first — the flow must credit the destination before calling. Cash or card money is never refunded onto a gift card the host holds (`refund.giftCardFromOtherTender`); an extension's card (`extensionId`) or store credit can take it
- **[getRemainingRefundableQuantities](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-remaining-refundable-quantities/README.md)** - Get remaining refundable quantities for line items, custom sales, cart fees, and tips in the active order

#### Custom Tables & Extensions

- **[getCustomTables](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-custom-tables/README.md)** - Retrieve all custom tables from the local database
- **[getCustomTableData](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-custom-table-data/README.md)** - Retrieve data from a specific custom table with filtering and pagination
- **[getCustomTableFields](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-custom-table-fields/README.md)** - Retrieve field definitions (schema) for a specific custom table
- **[upsertCustomTableData](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/upsert-custom-table-data/README.md)** - Insert or update data in a custom table
- **[deleteCustomTableData](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/delete-custom-table-data/README.md)** - Delete a specific record from a custom table
- **[getCustomExtensions](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-custom-extensions/README.md)** - Retrieve all custom extensions from the local database
- **[getCurrentCompanyCustomExtensions](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-current-company-custom-extensions/README.md)** - Retrieve all custom extensions for the current company
- **[getCustomExtensionCustomTables](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-custom-extension-custom-tables/README.md)** - Retrieve custom tables associated with a specific extension

#### Secrets Storage

- **[getSecretsKeys](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-secrets-keys/README.md)** - Retrieve all secret keys for the current company or a specific extension
- **[getSecretVal](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-secret-val/README.md)** - Retrieve the value of a specific secret by key
- **[setSecretVal](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-secret-val/README.md)** - Create or update a secret key-value pair

#### Additional Commands on `command`

The `command` object also exports several actions that are documented in their own pages and are typically host-specific (Render-only, Manage-only, or optional host extensions):

- **Manage / optional host actions:** [generateAPIKey](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/generate-api-key/README.md), [navigateTo](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/navigate-to/README.md), [refreshResource](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/refresh-resource/README.md), [getMedia](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-media/README.md), [uploadMedia](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/upload-media/README.md), [getTaxTables](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-tax-tables/README.md), [getBranding](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-branding/README.md)
- **Entity / company lookups:** [getOutlets](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-outlets/README.md), [getStations](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-stations/README.md), [getUsers](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-users/README.md), [getRoles](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-roles/README.md)
- **Catalog management:** [addProduct](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-product/README.md), [editProduct](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/edit-product/README.md), [editProductVariants](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/edit-product-variants/README.md), [saveProduct](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/save-product/README.md), [saveProductSetup](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/save-product-setup/README.md), [deleteProductSetup](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/delete-product-setup/README.md), [editCustomer](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/edit-customer/README.md), [deleteProduct](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/delete-product/README.md), [getOutlets](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-outlets/README.md)
- **Refund/payment variants:** [getRefunds](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-refunds/README.md), [redeemPayment](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/redeem-payment/README.md), [extensionPayment](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/extension-payment/README.md), [integrationPayment](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/integration-payment/README.md) (`redeemRefund` and `getRefundPlan` are listed under Refund Actions above)
- **Messaging & layout:** [sendEmail](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/send-email/README.md), [sendSms](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/send-sms/README.md), [getSmartGridLayout](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-smart-grid-layout/README.md), [saveSmartGridLayout](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/save-smart-grid-layout/README.md)

#### Reference

- **[exampleFunction](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/example-function/README.md)** - Example/template function (for reference only)

For detailed documentation on each command, including parameter descriptions, response structures, and usage examples, see the [Commands Documentation](#commands-documentation) section below.

## Quick Start

```typescript
import { command } from '@final-commerce/command-frame';

// Get products from parent window
const products = await command.getProducts();

// Get customers from parent window
const customers = await command.getCustomers();

// Get categories from parent window
const categories = await command.getCategories();

// Add product to cart with optional discounts and fees
const addedProduct = await command.addProductToCart({
  variantId: '691df9c6c478bada1fb23d55',
  quantity: 1,
  discounts: [
    {
      amount: 10,
      isPercent: false,
      label: 'Discount',
    },
  ],
  notes: 'No onions',
});

// Add a discount to the specific item just added (if you didn't add it during creation)
await command.addProductDiscount({
  internalId: addedProduct.internalId,
  amount: 5,
  isPercent: true,
  label: 'Extra 5% Off',
});

// Add cart discount
await command.addCartDiscount({
  amount: 10,
  isPercent: false,
  label: 'Cart Discount',
});

// Get current context/environment
const context = await command.getContext();
console.log('Current user:', context.userId);
console.log('Current company:', context.companyName);
console.log('Current build:', context.buildName);

// Work with custom tables
const customTables = await command.getCustomTables();
console.log('Available custom tables:', customTables.customTables);

// Insert data into a custom table
await command.upsertCustomTableData({
  tableName: 'customer_preferences',
  data: {
    customerId: context.userId,
    theme: 'dark',
    notifications: true,
  },
});

// Query custom table data
const preferences = await command.getCustomTableData({
  tableName: 'customer_preferences',
  query: { customerId: context.userId },
});
```

For complete usage examples and detailed parameter descriptions, see the documentation for each command in the [Commands Documentation](#commands-documentation) section.

## Commands Documentation

Each command has detailed documentation with complete parameter descriptions, response structures, and multiple usage examples:

### [getCustomers](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-customers/README.md)

Retrieves a list of customers from the parent application's local database. Supports MongoDB query syntax for filtering, text search across name/email/phone fields, and pagination.

### [getProducts](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-products/README.md)

Retrieves a list of products from the parent application's local database. Supports filtering by name, SKU, status, product type, categories, tags, source, tax type and more, a `sort` applied before paging (`name`, `sku`, `barcode`, `status`, `createdAt`), inactive and draft products when `query.status` names them (only active otherwise), and on a POS another outlet's catalogue (`outletId`) and the products sold out at an outlet (`unavailableAt`).

### [addCustomer](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-customer/README.md)

Adds a new customer to the local database in the parent application. Supports full customer structure including addresses, metadata, notes, and tags.

### [assignCustomer](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/assign-customer/README.md)

Assigns an existing customer to the current active session/cart. The customer must exist in the local database.

### [getCategories](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-categories/README.md)

Retrieves a list of categories from the parent application's local database. Supports filtering by name, parent ID, and external ID.

### [getOrders](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-orders/README.md)

Retrieves a list of orders from the system with optional filtering, sorting, and pagination. Supports filtering by status, customer ID, session ID, and text search.

### [getCurrentCart](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-current-cart/README.md)

Retrieves the current cart object with all its contents including products, custom sales, discounts, fees, totals, and customer information.

### [getActiveOrder](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-active-order/README.md)

Retrieves the currently active order from the POS session. Returns the order set via `setActiveOrder`, or `null` if no order is active. Useful for checking order context before refunds, reprints, or other order-specific operations.

### [setActiveOrder](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-active-order/README.md)

Loads an order from the host local database by `orderId` and sets it as the active order in Redux.

### [getActiveCustomer](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-active-customer/README.md) / [setActiveCustomer](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-active-customer/README.md)

Read or set the active customer by id (`setActiveCustomer` loads from IndexedDB). Mirrors cart/session customer selection.

### [getActiveOutlet](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-active-outlet/README.md)

Read the active outlet for the POS context. The active outlet is host-owned selection context and cannot be set from the runtime (see the note above).

### [getActiveStation](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-active-station/README.md)

Read the active station. Host-owned selection context; not settable from the runtime.

### [getActiveSession](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-active-session/README.md)

Read the active register (cash) session. Host-owned selection context; not settable from the runtime.

### [getActiveUser](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-active-user/README.md) / [setActiveUser](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-active-user/README.md)

Read or set the active POS employee user; `setActiveUser` resolves role permissions when applicable.

### [setActiveRefund](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-active-refund/README.md)

Stages an order as the refund target for a given `orderId` (sets active order and seeds refund selection state). No UI opens — the host refund popup is disabled; build refund UI in the flow.

### [addCustomSale](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-custom-sale/README.md)

Adds a custom sale item to the cart in the parent window. Useful for adding non-product items like service fees, discounts, or custom charges. Accepts an optional `quantity` (defaults to 1).

### [editCustomSale](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/edit-custom-sale/README.md)

Edits an existing custom sale line by its `customSaleId` — label, price, quantity, applyTaxes, taxTableId. Only the fields provided are changed.

### [addProductToCart](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-product-to-cart/README.md)

Adds a product to the cart. Supports specifying quantity, applying discounts, fees, and notes in a single atomic operation.

### [addProductDiscount](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-product-discount/README.md)

Adds a discount to a specific product in the cart (identified by `internalId`). Supports both fixed amount and percentage discounts.

### [addCartDiscount](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-cart-discount/README.md)

Adds a discount to the entire cart. Supports both fixed amount and percentage discounts. Applies to the cart subtotal and affects all items.

### [removeCartDiscount](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/remove-cart-discount/README.md)

Removes the cart-level discount from the current cart. Clears any active cart discount and recalculates cart totals. Publishes a `cart-discount-removed` event on the `cart` topic.

### [getActiveProduct](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-active-product/README.md)

Retrieves the currently selected/active product in the POS interface. Returns the product that is currently being viewed or interacted with by the user, or `null` if no product is selected.

### [getContext](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-context/README.md)

Retrieves the current environment/context information from the parent application. Returns user, company, device, station, outlet, and build information including IDs, names, and other relevant details.

### Product Actions

### [removeProductFromCart](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/remove-product-from-cart/README.md)

Removes a product from the cart by its unique `internalId`. Publishes a `product-deleted` event on the `cart` topic.

### [updateCartItemQuantity](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/update-cart-item-quantity/README.md)

Updates the quantity of a cart item by its unique `internalId`. If quantity is set to 0, the item is removed. Includes stock validation when increasing quantity. Publishes `product-updated` or `product-deleted` events on the `cart` topic.

### [addProductNote](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-product-note/README.md)

Adds a note to a specific product in the cart (identified by `internalId`).

### [addProductFee](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-product-fee/README.md)

Adds a fee to a specific product in the cart (identified by `internalId`). Supports both fixed amount and percentage-based fees.

### [adjustInventory](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/adjust-inventory/README.md)

Adjusts the inventory/stock level for a specific product variant. Supports adding, subtracting, or setting stock to a specific value, optionally under one of the company's custom stock actions (`customActionId`).

### [getCustomStockActions](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-custom-stock-actions/README.md)

Lists the stock adjustment actions the company created for itself (`_id`, `name`, `baseAction`). Create, rename and delete them with `saveProductSetup` and `deleteProductSetup` (`type: 'customStockAction'`).

### [setVariantUnavailable](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-variant-unavailable/README.md)

Marks a variant "can't be sold here right now" at the active outlet, or removes the mark. `getProducts` returns it as `variant.unavailable`; `addProductToCart` refuses a marked variant.

### [setActiveProduct](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-active-product/README.md)

Sets a product as the active product in the POS interface by its variant ID. The active product represents the item currently being viewed or interacted with by the user.

### Product Reads & Variant Helpers

### [getProductVariants](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-product-variants/README.md)

Retrieves the variants of a single product (`productId`). Soft-deleted variants are left out unless `includeDeleted` is `true`.

### [getInventory](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-inventory/README.md)

Retrieves inventory rows for a product, optionally narrowed to one variant (`variantId`) and/or outlet (`outletId`). `quantity` is in the unit the variant is sold in, the same unit `adjustInventory` takes and the Hub shows: 36 for 36 bottles, 4.25 for 4.25 kg.

### [getStockHistory](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-stock-history/README.md)

Retrieves the stock-changes audit trail for a product, newest first, with `total` for paging (`limit`, `offset`). Filter by variant, outlets, `actions` and a date range. `quantity` and `updatedQuantity` are in the unit the variant is sold in, the same unit `getInventory` answers in.

### [getProductVisibility](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-product-visibility/README.md)

Returns `hiddenOutletIds`, the outlets where a product is hidden from the catalog. An outlet not in the list is visible there.

### [getProductSetup](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-product-setup/README.md)

Lists the live setup records of one `type`: `unit`, `unitFamily`, `modifier`, `bookingRuleSet`, `bookingResource` or `attribute`, optionally only some `ids`. Units and unit families include the ones that ship with the platform. Read from the till's local database, so it works offline. Create and edit records with `saveProductSetup`.

### [previewVariants](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/preview-variants/README.md)

Pure math, no writes. Generates the variant-matrix preview a create or edit screen shows while an operator picks attribute options: `additions` (new combos, ready for `saveProduct`'s `variants.add`), `existing` (variants whose combo survives) and `autoDeleteIds` (placeholder variants to put in `variants.remove`). Variants whose combo disappears are not returned; the caller removes them.

### [computeVariantChanges](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/compute-variant-changes/README.md)

Pure math, no writes. Diffs the variants as last loaded (`original`) with the operator's edits (`edited`), matched by `_id`, and returns only the fields that changed per variant, in the shape `saveProduct`'s `variants.change` takes. Stock is never in it; change it with `adjustInventory`.

### Order Actions

### [addOrderNote](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-order-note/README.md)

Adds a note to the current order/cart.

### [addCartFee](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-cart-fee/README.md)

Adds a fee to the entire cart. Supports both fixed amount and percentage-based fees.

### [removeCartFee](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/remove-cart-fee/README.md)

Removes a cart-level fee by zero-based index in `customFee`. Publishes a `cart-fee-removed` event on the `cart` topic with `{ feeIndex }`.

### [addNonRevenueItem](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-non-revenue-item/README.md)

Adds a non-revenue cart line (for example gift card liability). The host returns `externalId` as the unique line id; your extension reference is passed as param `id` and stored in line metadata as `refId`.

### [addCustomPayout](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-custom-payout/README.md)

Adds money given to the customer to the cart, such as a lottery prize or a bottle return: `label`, a positive `price` for each in minor units, and optional `quantity` and `reference` (ticket number). The mirror of `addCustomSale`: it is subtracted, never taxed and not a sale. When `cartTotal` ends below 0, finish with `payOutCash`.

### [editCustomPayout](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/edit-custom-payout/README.md)

Changes a payout line in the cart by its `externalId`; only the fields you pass are changed. Take the line off with `removeNonRevenueItem`.

### [reversePayout](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/reverse-payout/README.md)

Takes back a payout from an earlier order (`orderId`, and the payout line's `externalId`): the whole amount is added to the cart, untaxed and not a sale, and the customer pays it like any other total. Add the right payout beside it to correct an amount. Once it is paid, the ticket number can be paid out again. It needs the refund permission, and a payout that was put on a gift card (`giftCards` in the answer) must be paid back with that card.

### [payOutCash](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/pay-out-cash/README.md)

Completes an order with a total below 0 by giving the customer the difference in cash. The POS applies cash rounding, checks the drawer and takes the cash off it; show `cashPaid`. Every other payment command refuses such an order.

### [clearCart](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/clear-cart/README.md)

Clears all items from the current cart and resets cart-related state.

### [parkOrder](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/park-order/README.md)

Parks (saves) the current order for later retrieval. The cart is cleared after parking.

### [resumeParkedOrder](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/resume-parked-order/README.md)

Resumes a previously parked order by loading it back into the cart.

### [resumeOrder](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/resume-order/README.md)

Resumes any open order into the cart — the general form of `resumeParkedOrder`. Eligibility comes from the state pair: open payment (`unpaid` / `partially_paid` / `paid`) and open fulfillment (`pending` / `on_hold` / `in_progress` / `partially_fulfilled`). Unpaid orders land in `draft`; orders with captured money never return to `draft`.

### [setOrderMetadata](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-order-metadata/README.md)

Sets (string) or removes (`null`) metadata keys on an order by id, or on the live cart — carried onto the order when it's created. Stored on `order.metadata`, so it syncs with the order to other stations.

### [setOrderType](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-order-type/README.md)

Sets `order.orderType` — free text (`takeout`, `pickup`, `delivery`, …) or `null` to clear — on an order by id or on the live cart, carried onto the order when it's created. A label for display and `getOrders({ orderType })` only; nothing in the POS logic reads it.

### [setScheduledFor](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-scheduled-for/README.md)

Sets `order.scheduledFor` — when the customer wants the order, an ISO 8601 date-time stored in UTC, or `null` for as soon as possible — on an order by id or on the live cart, carried onto the order when it's created. `getOrders` filters by it (`scheduled`, `scheduledFrom`, `scheduledTo`) and sorts by it (`sortBy: 'scheduledFor'`); nothing in the POS logic acts on it, and the paid-order lock doesn't apply.

### [setTaxOverride](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-tax-override/README.md)

Turns all tax off — or back on — for one cart line (`internalId`) or the whole sale, before payment. Recorded as `taxOverride` `{ treatment: 'not_charged', source: 'staff', userId, at, stationId, note? }` on each untaxed line (products, bookings, custom sales) and on the cart/order in whole-sale mode, where lines added later come in untaxed too. The line keeps its product and tax group; tax-inclusive prices stay the same. Refused once the order has a payment on it (`itemsLocked`), and when turning tax off with no one signed in. Publishes cart `tax-override-changed`.

### [setOrderStatus](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-order-status/README.md)

Sets `order.customStatus` to one of the running flow's statuses, by `key` (or clears it). A status bound to a fulfillment state moves the order there through the state machine; one with `requiresPaymentState` fails until the order is paid accordingly. State changes elsewhere never touch the status.

### [getOrderStatuses](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-order-statuses/README.md)

Returns the running flow's status definitions `{ id, key, label, color?, icon?, fulfillmentState?, requiresPaymentState? }`, shipped with each deployed version.

### [assignOrderUser](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/assign-order-user/README.md)

Assigns (or unassigns, with `userId: null`) a user to an order by id or the live cart's existing order, under an optional `label`. `order.assignedUser` keeps everyone who had the order; entries without `unassignedAt` are current — one per label, or up to 10 with `mode: 'add'`; `unassign: true` takes one named user off. Separate from `posData.employee`. `credit: ['sales', 'tips']` makes the assignee earn a share of the order's sales and/or tips (tips are stored on each payment as `tip.shares`); omitted, a new assignment gets its label's status `credit` setting (nothing when the label is not a status or the flow has no statuses: credit is opt-in; `[]`, not `null`, removes a current holder's credit). Claiming a label someone else holds in `'replace'` mode needs `assign_orders`. Filter with `getOrders({ assignedUserId, assignedUserLabel })`.

### [releaseFromCart](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/release-from-cart/README.md)

Saves the order in the cart as-is — state unchanged, current cart contents kept — marks it `inCart.active: false` and resets the terminal. A cart that isn't an order yet becomes an unpaid draft. Unlike `clearCart`, nothing is discarded.

### [deleteParkedOrder](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/delete-parked-order/README.md)

Deletes a parked order from the system.

### [voidOrder](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/void-order/README.md)

Cancels an open (not-yet-completed) order: a pure void when nothing was captured, an automatic full refund of captured split legs when a deposit was taken; completed orders are rejected (`ORDER_NOT_VOIDABLE`) and go through the refund flow.

### [cashPayment](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/cash-payment/README.md)

Pays (part of) the current cart with cash. `amount` (minor units) is required — below the balance due it becomes a partial payment (fixed split leg). Pass `tenderedAmount` to have the POS compute the change (after cash rounding) with no POS-owned UI; `openChangeCalculator` is deprecated.

### [recordExternalPayment](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/record-external-payment/README.md)

Records a labelled payment of type `external` for money taken elsewhere. Omit `amount` to settle the whole balance; pass one for a partial leg. The order is paid and moves through the state machine like any tender; supports `checkoutFulfillmentTarget`. An optional `tip: { amount, tipTo? }` records a tip already paid there, on top of `amount`. Not the Custom Payments extension's billed `custom` tender.

### [getCashRoundingAmount](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-cash-rounding-amount/README.md)

Previews the company's cash-rounding setting for an amount (defaults to the cart's balance due). Returns the input unchanged when no setting is configured. Read-only — build flow-owned cash tender UIs on it.

### [createPaymentLink](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/create-payment-link/README.md)

Creates a hosted payment link for the current cart and texts or emails it to the customer. Exactly one of `email`/`phone` is required. Optional `amount` (integer minor units) charges part of what is left; omitted = all of it. The station creates the order (`unpaid × in_progress`, or `unpaid × on_hold` with `holdOrder: true`) before the link is requested; when the order in the cart is already part paid or already has a link, the link is for that order instead. The cart is cleared on success, and a created order is voided-but-kept on a failed send so the cashier can retry. Once a link is sent the order is locked: no edits and no other till payment, the rest is paid by more links (resume the order to send another). Adyen-only.

### [getSubscriptionPlans](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-subscription-plans/README.md)

The merchant's active subscription plans — lines, the plan's own `unitAmount` per period, `recurring` — and the lines' products exactly as `getProducts` serves them here. Each plan carries `unavailable` (why it cannot be sold on this till; `null` = it can) and `portionsToPick` (the composite portions the cashier picks for) — show them, do not work them out. `discount` (`percentOff` on periods 1…`discount.iterations`, applied by the host), `discountedUnitAmount` (the price of one of those periods) and `iterations` (the subscription ends after this many periods; `null` — until canceled): show them, never compute a price. Plans with the same `termGroupId` are one plan sold for different periods with the same `lines`: show the products once, let the buyer pick the term and sell its `_id`; never group plans by name.

### [createSubscription](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/create-subscription/README.md)

Subscribes the cart's customer (`customerId`) to a plan, with `picksSnapshot` — period 1's composite picks per portion. The host rings the plan up in the cart itself: one line per portion, the plan's `unitAmount` split over them; the flow sends no price. `email` is optional: only for a customer without one (the host saves it to the customer); the link goes to the customer's own email, returned as `linkEmail`. `firstPayment` is `{ method: 'link' }`: period 1 is not paid on the terminal. The current cart becomes period 1's unpaid order; returns `subscriptionId`, `status` (`incomplete` until period 1 is paid), `orderId` and `firstPayment` `{ status: 'linkReady', paymentLink?, delivery? }`. Wait for the order's `order-updated` with `paymentState: 'paid'`. A refusal voids the order and takes the plan's lines back out of the cart, the rest of the cart stays; an unconfirmed subscription leaves the order and names it in `reason`.

### [resendSubscriptionPaymentLink](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/resend-subscription-payment-link/README.md)

Sends period 1's payment link of a subscription (`subscriptionId`) again when `createSubscription` answered `delivery.email` or `sms` as `failed`. The same live link; no new link or order. Returns `firstPayment` with the new `delivery`.

### [startSubscriptionCheckout](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/start-subscription-checkout/README.md)

Storefront-only. Subscribes a website shopper to a plan: `planId`, `quantity` (whole, from 1), `picksSnapshot` — the plan's `portionsToPick` `quantity` times — and `contact` `{ email, name? }`. The flow sends no price and puts nothing in the cart: the server builds and prices period 1's order, writes the subscription and emails the payment link to `contact.email`; the shopper pays in My Account. Returns `subscriptionId`, `orderId`, `receiptId`, `serverTotal`, `currency` and `linkEmail`. A refusal resolves `{ success: false, reason }` and writes nothing.

### [chargeMoto](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/charge-moto/README.md)

Charges a keyed (card-not-present) MOTO sale for the current cart. Card fields are provider-encrypted (CSE) and opaque to the POS. Minimum charge is 50 minor units; `idempotencyKey` is held by the caller across retries, reuse it to replay, use a new one after changing the amount. Adyen-only.

### [startCheckout](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/start-checkout/README.md)

Takes an **online** payment on a published website. Creates a server-priced order from the current cart (the page never sends a price) and mounts the provider's hosted card fields into an element named by a **CSS selector** — not a DOM node, which cannot cross the `postMessage` boundary. It resolves when the shopper _can_ pay, not when they have: the outcome arrives on the [`checkout`](https://github.com/Final-Commerce/command-frame/blob/main/src/pubsub/topics/checkout/README.md) topic, where `payment-completed` is an authorisation rather than a settlement. This is the only tender available on a storefront; the till tenders above are refused there.

### [resumeCheckout](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/resume-checkout/README.md)

Finishes an online checkout the shopper was **redirected away from**. 3-D Secure and every redirect payment method send the shopper to their bank or wallet and back to your `returnUrl` as a fresh page load, at which point the charge is still not complete: the provider has handed the browser a one-time result in the URL that has to go back to the provider. `startCheckout` ran in the page that is now gone and cannot do it. Call this unconditionally when your checkout or confirmation screen mounts — on an ordinary visit it answers `{ resumed: false }` and does nothing. It also recovers the one-time `orderPassword` the redirect destroyed, and publishes the outcome on the [`checkout`](https://github.com/Final-Commerce/command-frame/blob/main/src/pubsub/topics/checkout/README.md) topic exactly as if the shopper had never left.

### [getGiftCard](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-gift-card/README.md)

Looks up a gift card by its number (spaces allowed) and answers its balance, `status` (`unsold` for an imported card a till has not sold yet), `faceValue` for a printed card and `locked: true` for one the shop locked. The server's answer is the truth at that moment; when it cannot be reached the host answers from the till's own copy and says `offline: true`. "No such card" and "no connection" are different answers, never a zero balance. On a website it also takes the card's `pin`.

### [getGiftCardSettings](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-gift-card-settings/README.md)

What the company sells gift cards for: `presetAmounts` (minor units, smallest first), `allowCustomAmount` and `maxAmount`. Read from the till's copy of the company, so it works offline and never refuses. `addGiftCardLoad` enforces the same rules, so render from this and let the host have the last word. On a website: `onlineEnabled`, the online `maxAmount` (500.00) and `maxPerOrder`.

### [addGiftCardLoad](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-gift-card-load/README.md)

Adds a gift-card sale or reload to the cart: a line for `amount` naming `cardNumber`. Nothing is put on the card here: the server credits it when the paid order reaches it, as a new card or a reload. Works offline. A printed card not sold yet with a `faceValue` is sold for exactly that amount (`amount-not-face-value` otherwise). Refuses a locked card (`card-locked`) and an amount the company's settings do not allow (`invalid-amount`). Remove the line with `removeNonRevenueItem({ externalId })`.

### [addEgiftCard](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-egift-card/README.md)

Adds an e-gift card to the cart: `amount` and `recipientEmail` (optional `recipientName`, `senderName`, `message`). Once the paid order reaches the server, it numbers the card and emails it to the recipient. The flow never sees or invents the number. Works offline (the email goes once the order syncs). Also on a website, under the online rules (`onlineEnabled`, a 500.00 cap, at most 5 cards an order).

### [redeemGiftCard](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/redeem-gift-card/README.md)

Pays the cart with a gift card. Connected, the server debits the card first, and only if the balance covers `amount` (default: the amount due) at that moment; then the payment goes on the order as a `redeem` tender, the one `redeemPayment` records. Offline, the till's own copy is checked and lowered, and the server applies the redemption when the order syncs (`offline: true`). The amount is never lowered to the balance: a card holding less is refused with `insufficient-balance` and its balance. Use this rather than `redeemPayment` for a gift card. Till-only.

### [applyGiftCard](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/apply-gift-card/README.md)

Pays a website order with a gift card, in part or in full. The page sends the card's number and PIN and never an amount: the server holds the card's balance or what is still due, whichever is less, and the card fields are made again for the rest. Answers every gift card on the order, `amountDue` and `covered`. A refusal resolves `{ success: false, code, reason }`; every refusal about the card itself is `not-found`, so a page never says which of the number and the PIN was wrong. Storefront-only.

### [removeGiftCard](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/remove-gift-card/README.md)

Takes one gift card (by its `holdId`), or all of them, off a website order. The held money goes back to the card and the card fields are made again for the new amount. Storefront-only.

### [completeCheckout](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/complete-checkout/README.md)

Places a website order that gift cards pay for in full. When `applyGiftCard` answers `covered: true` there is no card form, so this is the "Place order" button. Publishes `payment-completed` on the `checkout` topic as a card payment does. Storefront-only.

### [getMotoConfig](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-moto-config/README.md)

Returns what a flow needs to mount Adyen's card-entry fields for `chargeMoto`: the host-injected client key and environment, and the company's country. Never rejects for a missing piece; `available: false` carries the reason (`provider-unsupported`, `no-client-key`, `no-country`, `no-company`) so the flow can hide its manual card tender. Never bake a client key into a flow build. Adyen-only.

### [getLoyalty](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-loyalty/README.md)

Everything a loyalty screen needs about this sale: the company's programme (null when none is running), the member on the sale with their balance, rewards (`available`) and offers, `canJoin`, `mode` (`staff` at a staffed till; `customer` on a website or a station customers use themselves, where a card shows only after a code), `checkPending`, and the rewards already applied. Engage keeps every balance; the host asks it with its own sign-in. A flow never sees a token, a label, or a customer's email or phone.

### [findLoyaltyMember](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/find-loyalty-member/README.md)

Staff mode only: finds a card by its nine-digit number (typed or scanned), a phone or an email, makes it the member on this sale and links it to the cart's customer when it has none (`canLink`, then `link: true`). A card that is another customer's changes nothing and answers `otherCustomer: { name }`: ask the cashier, then `switchCustomer: true` puts the card's customer on the cart. Refused with `check_needed` in customer mode.

### [startLoyaltyCheck](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/start-loyalty-check/README.md)

Sends a 6-digit code to the phone or email typed, or to the contact on the card whose number was typed, so a customer can prove a card is theirs. Answers how the code went, never where. Limited per contact and per sale.

### [confirmLoyaltyCheck](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/confirm-loyalty-check/README.md)

Checks the code. Right: the proved card is the member on this sale for the rest of it; `member: null` with `canJoin` for someone who isn't a member yet. Five wrong codes use the check up.

### [joinLoyalty](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/join-loyalty/README.md)

Joins the customer on this sale. Staff mode: the cart's customer, with their details. Customer mode: the phone or email a confirmed check proved, and the name typed; anything else is ignored.

### [applyLoyaltyReward](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/apply-loyalty-reward/README.md)

Holds a reward (`rewardId`), an offer on the member's card (`grantId`) or a coupon `code` at Engage and puts its discount on the cart in one call, under the label Engage reads back off the saved order. Cart-wide kinds take the cart's one discount slot and are refused (`cart_discount_taken`) rather than overwrite another discount; product kinds go on lines. The host releases it when it comes off the cart and settles it when the sale is paid.

### [removeLoyaltyReward](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/remove-loyalty-reward/README.md)

Takes an applied reward or offer off the cart and gives its stamps or points back.

### [tapToPayPayment](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/tap-to-pay-payment/README.md)

Initiates a tap-to-pay payment for the current cart. May request tip if tip functionality is enabled.

### [terminalPayment](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/terminal-payment/README.md)

Initiates a terminal payment for the current cart. May request tip if tip functionality is enabled.

### [cardPayment](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/card-payment/README.md)

Takes a card payment on whichever card reader the station has: a connected Bluetooth reader first, then the station's cloud terminal, then Tap to Pay on the device. Same parameters and response as `terminalPayment` (without `paymentType`), plus `reader` in the response. Throws `CARD_READER_NOT_FOUND` when there is no reader.

### [partialPayment](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/partial-payment/README.md)

Initiates a partial/split payment for the current cart. Can open the split payment UI or process a payment with a specified amount.

### Customer Actions

### [addCustomerNote](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-customer-note/README.md)

Adds a note to a customer's record. Requires the customer ID.

### [removeCustomerNote](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/remove-customer-note/README.md)

Removes a note from a customer's record. Only the note `_id` is required; Render resolves the parent customer in local storage, updates Redux when the affected customer is active/selected, and publishes `customer-note-deleted` on the `customers` topic.

### [removeCustomerFromCart](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/remove-customer-from-cart/README.md)

Removes the currently assigned customer from the cart.

### System Actions

### [goToStationHome](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/go-to-station-home/README.md)

Navigates to the station home page.

### [openCashDrawer](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/open-cash-drawer/README.md)

Opens the cash drawer (if connected to a compatible device). Pass `log: true` or a `note` to write a "drawer opened" line in the cash ledger.

### [addCash](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/add-cash/README.md)

Records cash put into the drawer (a float top-up) in the open session's cash ledger. It does not open the drawer.

### [removeCash](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/remove-cash/README.md)

Records cash taken out of the drawer (a cash drop) in the open session's cash ledger. It does not open the drawer.

### [getCashTransactions](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-cash-transactions/README.md)

Returns the cash ledger of a register session, newest first: cash sales, cash refunds, cash added and removed, and logged drawer openings.

### [getCashDrawerBalance](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-cash-drawer-balance/README.md)

Returns the cash the drawer should hold now, as the POS computes it.

### [getCashDrawerSetting](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-cash-drawer-setting/README.md)

Returns the station's "When to open the cash drawer" printer setting as `policy`: `everySale`, `never`, or `null` when the station never sent one. The POS never opens the drawer by itself after a sale, so a flow reads this and calls `openCashDrawer` when it should.

### [recordExpense](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/record-expense/README.md)

Records an expense, the same record Manage's Expenses page saves: `spentOn` (`YYYY-MM-DD`), `grossAmountMinor`, one of `categoryId` or `defaultCategoryKey`, and optional payee, payment method, description, tax, outlet, reference number and receipts (`receiptIds` from `uploadExpenseReceipt`). Saved by the server, so it needs a connection, and the server applies Manage's rules. It does not touch the cash ledger: call `removeCash` too when cash left the drawer.

### [getExpenseOptions](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-expense-options/README.md)

Returns the built-in expense categories, the company's own categories and the payment method names, for an expense form. Needs a connection.

### [uploadExpenseReceipt](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/upload-expense-receipt/README.md)

Stores a receipt photo or PDF (`base64`, `filename`) and returns its `receipt._id`, to send in `receiptIds` of `recordExpense`. JPG, PNG, WebP, HEIC or PDF, at most 20 MB. Receipts are private, so there is no URL. Needs a connection.

### [getReturnRequests](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-return-requests/README.md)

Lists shoppers' return requests on online orders, newest first, optionally by `status` (`requested`, `accepted`, `declined`). Each has the order, the items, how they come back and the shopper's note. Needs a connection.

### [acceptReturnRequest](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/accept-return-request/README.md)

Accepts a return request that is still `requested`. The shopper is emailed the answer. It does not refund anything: refund the order as usual once the items are back. Needs a connection.

### [declineReturnRequest](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/decline-return-request/README.md)

Declines a return request that is still `requested`, with an optional `reason` shown to the shopper. Needs a connection.

### [uploadMedia](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/upload-media/README.md)

Uploads a file (`base64`, `filename`, `mimeType`) and returns its public `url`, to put in a product's or variant's `images` with `saveProduct`. Needs a connection. `folder` is not used on a station.

### [openBarcodeScanner](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/open-barcode-scanner/README.md)

Opens the camera barcode scanner on an Adyen S1F4 Pro or S1F2. The scanned code reaches the register like a hardware scanner's (focused field, otherwise the cart); it is not returned.

### [showNotification](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/show-notification/README.md)

Shows a notification message to the user.

### [showConfirmation](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/show-confirmation/README.md)

Shows a confirmation dialog to the user. The actual promise resolution (accept/decline) is handled by the parent application's handler system.

### [authenticateUser](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/authenticate-user/README.md)

Triggers user authentication for specific roles. Shows an authentication dialog in the parent application.

### [checkPermission](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/check-permission/README.md)

Checks whether the ACTIVE user's role grants a permission (canonical keys such as `issue_refunds`). Pure read of `role.permissions` — intended for UI pre-gating only; command handlers still enforce their own guards.

### Time Clock

### [getTimeClockStatus](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-time-clock-status/README.md)

Read-only query of the active employee's time-clock state (`out`, `clocked-in`, or `on-break`). `workedMs` is a snapshot at call time; flows tick a running shift timer client-side from `entry.clockInTime` rather than re-polling.

### [clockIn](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/clock-in/README.md)

Starts a shift for the active employee. Throws if the employee already has an open shift. Returns the same shape as `getTimeClockStatus`.

### [clockOut](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/clock-out/README.md)

Ends the active employee's shift. A break must be ended first. Returns the same shape as `getTimeClockStatus`.

### [startBreak](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/start-break/README.md)

Starts a break on the active employee's shift. Returns the same shape as `getTimeClockStatus`.

### [endBreak](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/end-break/README.md)

Ends the active employee's break and adds its whole minutes to the shift's break time. Returns the same shape as `getTimeClockStatus`.

### [getClockedInEmployees](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-clocked-in-employees/README.md)

Lists everyone in the company who has an open shift, on a break or not, earliest clock-in first. Optional `outletId` filter.

### [getTipSettings](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-tip-settings/README.md)

Read-only: the tips setting this station runs on, as the POS resolved it (the station's own setting, else its outlet's, the running flow's, the company's, else the built-in default). Returns `enabled` and the configured `presets` (`{ percent, label? }`), plus `noTipLabel` / `customTipLabel` when saved. A flow that collects tips itself shows its tip step only when `enabled`.

### [getTimeClockEntries](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-time-clock-entries/README.md)

Read-only query of the shifts that clocked in between two of the shop's local days (`from` / `to`, `YYYY-MM-DD`, inclusive), filterable by `employeeIds`, `roleIds` (the employee's current role) and `outletId`. Completed shifts only unless `status: 'all'`. Each row carries `workedMs` (clock-out − clock-in − breaks); the response names the `timeZone` and exact range searched. Reads the station's local copy, so it works offline.

### [getTipSettings](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-tip-settings/README.md)

Read-only: the tips setting this station runs on, as the POS resolved it (the station's own setting, else its outlet's, the running flow's, the company's, else the built-in default). Returns `enabled` and the configured `presets` (`{ percent, label? }`), plus `noTipLabel` / `customTipLabel` when saved. A flow that collects tips itself shows its tip step only when `enabled`.

### [getTimeClockEntries](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-time-clock-entries/README.md)

Read-only query of the shifts that clocked in between two of the shop's local days (`from` / `to`, `YYYY-MM-DD`, inclusive), filterable by `employeeIds`, `roleIds` (the employee's current role) and `outletId`. Completed shifts only unless `status: 'all'`. Each row carries `workedMs` (clock-out − clock-in − breaks); the response names the `timeZone` and exact range searched. Reads the station's local copy, so it works offline.

### [switchUser](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/switch-user/README.md)

Switches the current user to a different user. Supports three modes: dialog (select from all users), role (select from users with specific roles), or specific (switch to a specific user).

### [print](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/print/README.md)

Prints content to a connected printer or opens the browser print dialog. Supports multiple print types: images (base64-encoded), HTML content, DOM elements via selectors, and receipts. Publishes events on the `print` topic when print actions are initiated, completed, or encounter errors.

### Refund Actions

### [initiateRefund](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/initiate-refund/README.md)

**Deprecated** — stages the specified (or active) order as the refund target; the host-side popup is disabled, no UI opens. Build refund UI in the flow with `getRefundPlan` / `getRemainingRefundableQuantities` / `processPartialRefund` / `redeemRefund`.

### [selectAllRefundItems](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/select-all-refund-items/README.md)

Selects all remaining refundable items (line items, custom sales, cart fees, and tips) for a full refund.

### [resetRefundDetails](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/reset-refund-details/README.md)

Clears all refund selections (quantities, custom sales, cart fees, tips, and stock actions).

### [setRefundStockAction](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-refund-stock-action/README.md)

Sets the stock handling option for a refunded line item (restock or mark as damaged).

### [calculateRefundTotal](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/calculate-refund-total/README.md)

Calculates and returns a preview of the refund total based on current refund selections, without processing the refund.

### [processPartialRefund](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/process-partial-refund/README.md)

Processes a partial refund based on the current refund selections in the refund details state.

### [getRemainingRefundableQuantities](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-remaining-refundable-quantities/README.md)

Gets the remaining refundable quantities for all line items, custom sales, cart fees, and tips in the active order.

### Custom Tables & Extensions

### [getCustomTables](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-custom-tables/README.md)

Retrieves a list of all custom tables from the parent application's local database. Custom tables allow you to store and manage custom data structures specific to your business needs.

### [getCustomTableData](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-custom-table-data/README.md)

Retrieves data from a specific custom table. Supports MongoDB-style filtering, pagination with offset and limit parameters, and type-safe generic responses.

### [getCustomTableFields](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-custom-table-fields/README.md)

Retrieves the field definitions (schema) for a specific custom table. Returns field metadata including name, type (string, number, boolean, date, json-string), required status, default values, and reference relationships.

### [upsertCustomTableData](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/upsert-custom-table-data/README.md)

Inserts new data or updates existing data in a custom table. If the data includes an `_id` field, it updates the existing record; otherwise, it creates a new one. Supports type-safe generic operations.

### [deleteCustomTableData](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/delete-custom-table-data/README.md)

Deletes a specific record from a custom table by its unique `_id`. The deletion is permanent and synchronized with the central database.

### [getCustomExtensions](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-custom-extensions/README.md)

Retrieves all custom extensions from the local database. Extensions are additional features or modules that can be installed in the Final Commerce ecosystem, each potentially having associated custom tables.

### [getCustomExtensionCustomTables](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-custom-extension-custom-tables/README.md)

Retrieves all custom tables associated with a specific custom extension. Useful for discovering and managing the data structures created by installed extensions.

### Secrets Storage

### [getSecretsKeys](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-secrets-keys/README.md)

Retrieves all secret keys for the current company or a specific extension. Supports both company-level and extension-scoped secrets. Returns an array of key names without their values.

### [getSecretVal](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/get-secret-val/README.md)

Retrieves the value of a specific secret by its key. Supports both company-level and extension-scoped secrets. Returns the key-value pair.

### [setSecretVal](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/set-secret-val/README.md)

Creates or updates a secret key-value pair. Supports both company-level and extension-scoped secrets. Automatically handles create vs update (upsert behavior).

### Reference

### [exampleFunction](https://github.com/Final-Commerce/command-frame/blob/main/src/actions/example-function/README.md)

An example/template function for reference. See the documentation for the structure to follow when creating new commands.

## Pub/Sub System

The library includes a pub/sub system that allows iframe apps to subscribe to topics and receive events published by the host application (Render).

### Available Topics

#### Customer Events

- **[customers](https://github.com/Final-Commerce/command-frame/blob/main/src/pubsub/topics/customers/README.md)** - Customer lifecycle events
  - `customer-created` - Published when a new customer is created
  - `customer-updated` - Published when a customer's information is updated
  - `customer-note-added` - Published when a note is added to a customer
  - `customer-note-deleted` - Published when a note is deleted from a customer
  - `customer-assigned` - Published when a customer is assigned to the cart
  - `customer-unassigned` - Published when a customer is unassigned from the cart
  - `set-active-customer` - Published when the active customer is set
  - `get-active-customer` - Reserved for host publish of active customer snapshots (see topic README)

#### Order Events

- **[orders](https://github.com/Final-Commerce/command-frame/blob/main/src/pubsub/topics/orders/README.md)** - Order lifecycle events
  - `order-created` - Published when a new order is created
  - `order-updated` - Published when an order is updated (includes merged active order after partial updates)
  - `set-active-order` - Published when the active order is set
  - `get-active-order` - Reserved for host publish of active order snapshots (see topic README)

#### Refund Events

- **[refunds](https://github.com/Final-Commerce/command-frame/blob/main/src/pubsub/topics/refunds/README.md)** - Refund lifecycle events
  - `refund-created` - Published when a refund is created
  - `refund-updated` - Published when a refund is updated
  - `set-active-refund` - Published when refund selection / active refund state changes
  - `get-active-refund` - Reserved for host publish (see topic README)

#### Product Events

- **[products](https://github.com/Final-Commerce/command-frame/blob/main/src/pubsub/topics/products/README.md)** - Product sync events
  - `product-created` - Published when a product is created
  - `product-updated` - Published when a product is updated
  - `set-active-product` - Published when the active product changes
  - `get-active-product` - Reserved for host publish (see topic README)

#### Cart Events

- **[cart](https://github.com/Final-Commerce/command-frame/blob/main/src/pubsub/topics/cart/README.md)** - Cart operation events
  - `cart-created` - Published when a cart is created
  - `customer-assigned` - Published when a customer is assigned to the cart
  - `product-added` - Published when a product is added to the cart
  - `product-updated` - Published when a cart item's quantity is updated
  - `product-deleted` - Published when a product is removed from the cart
  - `cart-discount-added` - Published when a discount is added to the cart
  - `cart-discount-removed` - Published when a discount is removed from the cart
  - `cart-fee-added` - Published when a fee is added to the cart
  - `cart-fee-removed` - Published when a fee is removed from the cart

#### Payment Events

- **[payments](https://github.com/Final-Commerce/command-frame/blob/main/src/pubsub/topics/payments/README.md)** - Payment processing events
  - `payment-done` - Published when a payment is successfully completed
  - `payment-err` - Published when a payment fails

#### Split Payment Events

- **[split-payments](https://github.com/Final-Commerce/command-frame/blob/main/src/pubsub/topics/split-payments/README.md)** - In-progress split-payment session updates (mirror of the host's `splitPayment` slice)
  - `split-payment-updated` - Published whenever the host's split-payment slice mutates (partial added, reset, etc.) and once on handshake; payload carries the full current slice or `null`

#### Print Events

- **[print](https://github.com/Final-Commerce/command-frame/blob/main/src/pubsub/topics/print/README.md)** - Print action events
  - `print-started` - Published when a print action is initiated
  - `print-completed` - Published when a print action completes successfully
  - `print-error` - Published when a print action encounters an error

#### Outlet, station, session, and user context

- **[outlet](https://github.com/Final-Commerce/command-frame/blob/main/src/pubsub/topics/outlet/README.md)** - `set-active-outlet`, `get-active-outlet`
- **[station](https://github.com/Final-Commerce/command-frame/blob/main/src/pubsub/topics/station/README.md)** - `set-active-station`, `get-active-station`
- **[session](https://github.com/Final-Commerce/command-frame/blob/main/src/pubsub/topics/session/README.md)** - `set-active-session`, `get-active-session`
- **[users](https://github.com/Final-Commerce/command-frame/blob/main/src/pubsub/topics/users/README.md)** - `set-active-user`, `get-active-user`

For detailed documentation on each topic and its events, including payload structures and usage examples, see the [Pub/Sub Documentation](https://github.com/Final-Commerce/command-frame/blob/main/src/pubsub/README.md).

## Examples

See the [example/](https://github.com/Final-Commerce/command-frame/tree/main/example) folder for a working React + Vite demo application that demonstrates how to use this library in a real-world scenario.

To run the example:

```bash
cd example
npm install
npm run dev
```

## Debugging

Enable debug logging by setting the debug flag before importing:

```typescript
(window as any).__POSTMESSAGE_DEBUG__ = true;
import { command } from '@final-commerce/command-frame';
```

This will log all postMessage communication to the console, including:

- Request details (action name, parameters, request ID)
- Response details (success status, data, errors)
- Timing information
- Origin validation

## Type Safety

All commands are fully typed with TypeScript. Import types for use in your code:

```typescript
import type {
  // Data Retrieval
  GetCustomersParams,
  GetCustomersResponse,
  GetCustomers,
  GetProductsParams,
  GetProductsResponse,
  GetProducts,
  GetCategoriesParams,
  GetCategoriesResponse,
  GetCategories,
  GetOrdersParams,
  GetOrdersResponse,
  GetOrders,
  GetContext,
  GetContextResponse,
  GetFinalContext,
  GetFinalContextResponse,
  GetCurrentCart,
  GetCurrentCartResponse,
  GetActiveOrder,
  GetActiveOrderResponse,
  SetActiveOrder,
  SetActiveOrderParams,
  SetActiveOrderResponse,
  GetActiveCustomer,
  GetActiveCustomerResponse,
  SetActiveCustomer,
  SetActiveCustomerParams,
  SetActiveCustomerResponse,
  GetActiveOutlet,
  GetActiveOutletResponse,
  GetActiveStation,
  GetActiveStationResponse,
  GetActiveSession,
  GetActiveSessionResponse,
  GetActiveUser,
  GetActiveUserResponse,
  SetActiveUser,
  SetActiveUserParams,
  SetActiveUserResponse,
  SetActiveRefund,
  SetActiveRefundParams,
  SetActiveRefundResponse,
  GetActiveProductResponse,
  GetActiveProduct,
  // Product Actions
  AddProductDiscountParams,
  AddProductDiscountResponse,
  AddProductDiscount,
  AddProductToCartParams,
  AddProductToCartResponse,
  AddProductToCart,
  RemoveProductFromCartParams,
  RemoveProductFromCartResponse,
  RemoveProductFromCart,
  UpdateCartItemQuantityParams,
  UpdateCartItemQuantityResponse,
  UpdateCartItemQuantity,
  AddProductNoteParams,
  AddProductNoteResponse,
  AddProductNote,
  AddProductFeeParams,
  AddProductFeeResponse,
  AddProductFee,
  AdjustInventoryParams,
  AdjustInventoryResponse,
  AdjustInventory,
  SetVariantUnavailableParams,
  SetVariantUnavailableResponse,
  SetVariantUnavailable,
  SetActiveProductParams,
  SetActiveProductResponse,
  SetActiveProduct,
  // Order Actions
  AddCustomSaleParams,
  AddCustomSaleResponse,
  AddCustomSale,
  AddCartDiscountParams,
  AddCartDiscountResponse,
  AddCartDiscount,
  RemoveCartDiscountResponse,
  RemoveCartDiscount,
  AddOrderNoteParams,
  AddOrderNoteResponse,
  AddOrderNote,
  AddCartFeeParams,
  AddCartFeeResponse,
  AddCartFee,
  ClearCartResponse,
  ClearCart,
  ParkOrderResponse,
  ParkOrder,
  ResumeParkedOrderParams,
  ResumeParkedOrderResponse,
  ResumeParkedOrder,
  ResumeOrderParams,
  ResumeOrderResponse,
  ResumeOrder,
  SetOrderMetadataParams,
  SetOrderMetadataResponse,
  SetOrderMetadata,
  SetOrderTypeParams,
  SetOrderTypeResponse,
  SetOrderType,
  SetScheduledForParams,
  SetScheduledForResponse,
  SetScheduledFor,
  SetTaxOverrideParams,
  SetTaxOverrideResponse,
  SetTaxOverride,
  SetOrderStatusParams,
  SetOrderStatusResponse,
  SetOrderStatus,
  GetOrderStatusesResponse,
  GetOrderStatuses,
  AssignOrderUserParams,
  AssignOrderUserResponse,
  AssignOrderUser,
  ReleaseFromCartResponse,
  ReleaseFromCart,
  DeleteParkedOrderParams,
  DeleteParkedOrderResponse,
  DeleteParkedOrder,
  CashPaymentParams,
  CashPaymentResponse,
  RecordExternalPaymentParams,
  RecordExternalPaymentResponse,
  RecordExternalPayment,
  CashPayment,
  CreatePaymentLinkParams,
  CreatePaymentLinkResponse,
  CreatePaymentLink,
  ChargeMotoParams,
  ChargeMotoResponse,
  ChargeMotoCardFields,
  ChargeMoto,
  TapToPayPaymentParams,
  TapToPayPaymentResponse,
  TapToPayPayment,
  TerminalPaymentParams,
  TerminalPaymentResponse,
  TerminalPayment,
  CardPaymentParams,
  CardPaymentResponse,
  CardPayment,
  CardReaderType,
  PartialPaymentParams,
  PartialPaymentResponse,
  PartialPayment,
  // Customer Actions
  AddCustomerParams,
  AddCustomerResponse,
  AddCustomer,
  AssignCustomerParams,
  AssignCustomerResponse,
  AssignCustomer,
  AddCustomerNoteParams,
  AddCustomerNoteResponse,
  AddCustomerNote,
  RemoveCustomerFromCartResponse,
  RemoveCustomerFromCart,
  // System Actions
  GoToStationHomeResponse,
  GoToStationHome,
  OpenCashDrawerParams,
  OpenCashDrawerResponse,
  OpenCashDrawer,
  AddCashParams,
  AddCashResponse,
  AddCash,
  RemoveCashParams,
  RemoveCashResponse,
  RemoveCash,
  AddCustomPayoutParams,
  AddCustomPayoutResponse,
  AddCustomPayout,
  EditCustomPayoutParams,
  EditCustomPayoutResponse,
  EditCustomPayout,
  ReversePayoutParams,
  ReversePayoutResponse,
  ReversePayout,
  PayOutCashParams,
  PayOutCashResponse,
  PayOutCash,
  CashEntry,
  GetCashTransactionsParams,
  GetCashTransactionsResponse,
  GetCashTransactions,
  GetCashDrawerBalanceResponse,
  GetCashDrawerBalance,
  GetCashDrawerSettingResponse,
  GetCashDrawerSetting,
  CFExpense,
  RecordExpenseParams,
  RecordExpenseResponse,
  RecordExpense,
  GetExpenseOptionsResponse,
  GetExpenseOptions,
  CFExpenseReceipt,
  UploadExpenseReceiptParams,
  UploadExpenseReceiptResponse,
  UploadExpenseReceipt,
  CFReturnRequest,
  GetReturnRequestsParams,
  GetReturnRequestsResponse,
  GetReturnRequests,
  AcceptReturnRequestParams,
  AcceptReturnRequestResponse,
  AcceptReturnRequest,
  DeclineReturnRequestParams,
  DeclineReturnRequestResponse,
  DeclineReturnRequest,
  UploadMediaParams,
  UploadMediaResponse,
  UploadMedia,
  OpenBarcodeScannerResponse,
  OpenBarcodeScanner,
  ShowNotificationParams,
  ShowNotificationResponse,
  ShowNotification,
  ShowConfirmationParams,
  ShowConfirmationResponse,
  ShowConfirmation,
  AuthenticateUserParams,
  AuthenticateUserResponse,
  AuthenticateUser,
  SwitchUserParams,
  SwitchUserResponse,
  SwitchUser,
  // Time Clock
  GetTimeClockStatusResponse,
  GetTimeClockStatus,
  TimeClockEntry,
  ClockInResponse,
  ClockIn,
  ClockOutResponse,
  ClockOut,
  StartBreakResponse,
  StartBreak,
  EndBreakResponse,
  EndBreak,
  ClockedInEmployee,
  GetClockedInEmployeesParams,
  GetClockedInEmployeesResponse,
  GetClockedInEmployees,
  // Refund Actions
  InitiateRefundParams,
  InitiateRefundResponse,
  InitiateRefund,
  SelectAllRefundItemsParams,
  SelectAllRefundItemsResponse,
  SelectAllRefundItems,
  ResetRefundDetailsResponse,
  ResetRefundDetails,
  SetRefundStockActionParams,
  SetRefundStockActionResponse,
  SetRefundStockAction,
  CalculateRefundTotalResponse,
  CalculateRefundTotal,
  ProcessPartialRefundParams,
  ProcessPartialRefundResponse,
  ProcessPartialRefund,
  GetRemainingRefundableQuantitiesParams,
  GetRemainingRefundableQuantitiesResponse,
  GetRemainingRefundableQuantities,
  // Secrets Storage
  GetSecretsKeysParams,
  GetSecretsKeysResponse,
  GetSecretsKeys,
  GetSecretValParams,
  GetSecretValResponse,
  GetSecretVal,
  SetSecretValParams,
  SetSecretValResponse,
  SetSecretVal,
  // Reference
  ExampleFunctionParams,
  ExampleFunctionResponse,
  ExampleFunction,
  // Common Types (Directly exported)
  CFProduct,
  CFProductVariant,
  CFProductType,
  CFCustomer,
  CFActiveCustomer,
  CFCustomerNote,
  CFOrder,
  CFActiveOrder,
  CFActiveCart,
  CFActiveProduct,
  CFActiveCustomSales,
  CFLineItem,
  CFCustomSale,
  CFDiscount,
  CFCustomFee,
  CFDiscountDetail,
  CFFeeDetail,
  CFDiscountLineItem,
  CFFeeLineItem,
  CFTax,
  CFAddress,
  CFMetadataItem,
  CFActiveUser,
  CFActiveOutlet,
  CFActiveStation,
  CFSession,
  CFActiveRefundDetails,
  CFContext,
} from '@final-commerce/command-frame';
```

**Note:** The library exports useful types like `CFProduct`, `CFActiveCart`, `CFCustomer`, etc., we recommend using them in your code to type args for components displaying Products/ Customers / Variations / Orders etc

## License

MIT

See [LICENSE](LICENSE) file for details.
