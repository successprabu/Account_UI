/** Super-admin Payments screen: needs-attention list and switching a plan on. */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const axiosMock = vi.fn();
vi.mock('axios', () => {
  const fn = (...args) => axiosMock(...args);
  const instance = Object.assign(fn, {
    get: vi.fn(() => Promise.resolve({ data: { result: true, data: [] } })),
    post: vi.fn(() => Promise.resolve({ data: { result: true, data: [] } })),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  });
  instance.create = () => instance;
  return { default: instance };
});

const token = 'eyJhbGciOiJub25lIn0.' + btoa(JSON.stringify({ exp: 4102444800 })).replace(/=+$/, '') + '.';
const superAdmin = { id: 1, name: 'Owner', userType: 'SU', userTypeDescription: 'Super Admin', primary_phone: '9000000000', token };
const ok = (data, message = '') => Promise.resolve({ data: { result: true, message, data } });

const renderAt = async (path) => {
  window.history.pushState({}, '', path);
  const { default: App } = await import('../App');
  return render(<App />);
};

describe('Payments', () => {
  beforeEach(() => {
    axiosMock.mockReset();
    localStorage.clear();
  });

  it('lists payments that need attention and switches the plan on', async () => {
    localStorage.setItem('user', JSON.stringify(superAdmin));
    axiosMock.mockImplementation(({ url }) => {
      if (url === 'Payment/admin/list')
        return ok({
          items: [{ orderId: 'order_1', paymentId: 'pay_1', amount: 99, plan: 'standard', billingCycle: 'monthly', primary_phone: '9524410585', customerName: 'Prabu', product: 'DigiMoi', status: 'Captured', failReason: 'FK error', createdDt: '2026-12-11T10:00:00' }],
          total: 1,
          counts: { Captured: 1, Created: 2, Paid: 5, Failed: 1, Cancelled: 1 },
        });
      if (url === 'Payment/admin/activate') return ok(null, 'Payment found in Razorpay. Plan switched on.');
      return ok([]);
    });
    await renderAt('/payments');
    expect(await screen.findByText('Prabu')).toBeInTheDocument();
    expect(screen.getByText('Paid, plan not on')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('tab', { name: /all\s*10/i })).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /switch plan on/i }));
    fireEvent.click(await screen.findByRole('button', { name: /check and switch on/i }));
    await waitFor(() => expect(axiosMock.mock.calls.some(([cfg]) => cfg.url === 'Payment/admin/activate')).toBe(true));
    const call = axiosMock.mock.calls.find(([cfg]) => cfg.url === 'Payment/admin/activate')[0];
    expect(call.data).toEqual({ orderId: 'order_1', force: false, note: '' });
  });
});
