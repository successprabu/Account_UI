import axios from 'axios';
import { BASE_URL } from '../components/common/CommonApiURL';

/**
 * Client for support requests (API: CustomerSupportController).
 * Every call resolves to { ok, message, data } and never throws, so screens can show the message.
 */

const token = () => {
  try {
    return JSON.parse(localStorage.getItem('user'))?.token || '';
  } catch (e) {
    return '';
  }
};

const call = async (config) => {
  try {
    const res = await axios({ baseURL: BASE_URL, timeout: 20000, headers: { Authorization: `Bearer ${token()}` }, ...config });
    const body = res.data || {};
    return { ok: body.result !== false, message: body.message || '', data: body.data };
  } catch (err) {
    const body = err?.response?.data;
    const status = err?.response?.status;
    let message = body?.message;
    if (!message) {
      if (status === 401) message = 'Your session has ended. Please sign in again.';
      else if (status === 403) message = 'Only super admins can answer support requests.';
      else if (!err?.response) message = 'Could not reach the server. Check your connection and try again.';
      else message = 'Something went wrong. Please try again.';
    }
    return { ok: false, message, data: body?.data, status };
  }
};

/** Request types, in the same order as the API (used when the Options call fails). */
export const SUPPORT_TYPES = [
  { id: 1, name: 'Problem or error' },
  { id: 2, name: 'Payment or plan' },
  { id: 3, name: 'Login or account' },
  { id: 4, name: 'How do I…' },
  { id: 5, name: 'New feature idea' },
  { id: 6, name: 'Other' },
];

export const SUPPORT_STATUSES = [
  { id: 1, name: 'Open' },
  { id: 2, name: 'In progress' },
  { id: 3, name: 'Resolved' },
  { id: 4, name: 'Closed' },
];

export const STATUS_TONE = { Open: 'info', 'In progress': 'warning', Resolved: 'success', Closed: 'neutral' };

export const createSupportRequest = (form) =>
  call({
    method: 'post',
    url: 'CustomerSupport/Create',
    data: { typeId: Number(form.typeId), title: form.title, description: form.description, contactNumber: form.contactNumber },
  });

export const supportOptions = () => call({ method: 'get', url: 'CustomerSupport/Options' });

export const mySupportRequests = () => call({ method: 'get', url: 'CustomerSupport/Mine' });

export const closeSupportRequest = (id) => call({ method: 'post', url: 'CustomerSupport/Close', data: { id } });

export const getSupportRequest = (id) => call({ method: 'get', url: 'CustomerSupport/Get', params: { id } });

export const listSupportRequests = ({ statusId, search, page = 1, pageSize = 20 } = {}) =>
  call({ method: 'get', url: 'CustomerSupport/List', params: { statusId: statusId || undefined, search: search || undefined, page, pageSize } });

export const updateSupportRequest = (id, statusId, remark) =>
  call({ method: 'post', url: 'CustomerSupport/Update', data: { id, statusId, remark: remark || null } });

// The API stores UTC without a zone marker; read it as UTC and show local time.
const parseUtc = (v) => (v ? new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(v) ? v : `${v}Z`) : null);
export const fmtDate = (v) => {
  const d = parseUtc(v);
  return d ? d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
};
