import { auth, call } from './mahal';

/** Client for plan auto-renewal (API: AutoPayController) using Razorpay Subscriptions. All need sign-in. */
const R = 'AutoPay/';

/** Creates a Razorpay subscription; resolves data { keyId, subscriptionId, amount, name, plan, billingCycle }. */
export const startAutoPay = (plan, billingCycle) => call({ method: 'post', url: `${R}Start`, data: { plan, billingCycle }, headers: auth() });
/** Sends Checkout's handler response for checking and turning the plan on. */
export const verifyAutoPay = (r) => call({
  method: 'post',
  url: `${R}Verify`,
  data: { razorpaySubscriptionId: r.razorpay_subscription_id, razorpayPaymentId: r.razorpay_payment_id, razorpaySignature: r.razorpay_signature },
  headers: auth(),
});
/** data { subscription, autoPay } of one product (moitech, mahal, construction) for the signed-in account. */
export const myAutoPay = (product = 'moitech') => call({ method: 'get', url: `${R}Mine`, params: { product }, headers: auth() });
/** Stops renewal of that product's plan at the end of the paid period. */
export const cancelAutoPay = (product = 'moitech') => call({ method: 'post', url: `${R}Cancel`, params: { product }, headers: auth() });

/** The signed-in owner's payments with invoice links: [{ orderId, number, date, item, amount, url }]. */
export const myInvoices = (product) => call({ method: 'get', url: 'Payment/myinvoices', params: product ? { product } : {}, headers: auth() });
/** One invoice (link from the list, the pay page or the app). */
export const getInvoice = (orderId, t) => call({ method: 'get', url: 'Payment/invoice', params: { orderId, t } });

/**
 * Switches on plans whose payment Razorpay took but our server did not record (a closed browser or a failed check).
 * data: { activated: [{ orderId, paymentId, plan, billingCycle }] }.
 */
export const reconcilePayments = () => call({ method: 'post', url: 'Payment/reconcile', headers: auth() });

/** Super admin: checks one Razorpay payment (pay_…) step by step and switches its plan on if it was missed. */
export const recheckPayment = (paymentId) => call({ method: 'post', url: 'Payment/recheck', data: { paymentId }, headers: auth() });

/** The checkout reports a failed payment ({ orderId, paymentId, reason }) or a closed window ({ orderId, cancelled: true }). */
export const reportPaymentFailure = (r) => call({ method: 'post', url: 'Payment/failed', data: r });

/** Super admin: payment orders with status tabs (Captured = needs attention, Created, Paid, Failed). */
export const listPaymentOrders = ({ status, search, page = 1, pageSize = 25 } = {}) =>
  call({ method: 'get', url: 'Payment/admin/list', params: { status: status || undefined, search: search || undefined, page, pageSize }, headers: auth() });
export const scanPayments = () => call({ method: 'post', url: 'Payment/admin/scan', headers: auth(), timeout: 120000 });
export const adminActivatePlan = (orderId, force = false, note = '') =>
  call({ method: 'post', url: 'Payment/admin/activate', data: { orderId, force, note }, headers: auth() });
