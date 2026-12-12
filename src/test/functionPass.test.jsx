/** DigiMoi Function Pass: the terms must be ticked before paying; plan data stays consistent. */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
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

const PLANS = {
  tier: 'Free',
  active: false,
  premium: false,
  owner: true,
  functions: [
    { id: 7, functionName: 'Arun wedding', functionDate: '2027-02-10T00:00:00', passUntil: null, passActive: false, trial: true, passEnds: '2027-05-11T00:00:00' },
    { id: 9, functionName: 'Kavi ear piercing', functionDate: '2027-03-01T00:00:00', passUntil: null, passActive: false, trial: false, passEnds: '2027-05-30T00:00:00' },
  ],
  prices: { pass: 299, standardYearly: 999, premiumYearly: 1999 },
  passDays: 90,
};

const reply = (data, result = true, message = 'OK') => Promise.resolve({ data: { result, message, data } });

describe('Function pass', () => {
  beforeEach(() => {
    axiosMock.mockReset();
    localStorage.setItem('user', JSON.stringify({ id: 1, primary_phone: '9876500000', userType: 'AU', token: 't' }));
  });

  it('shows how the pass works and pays only after the terms are ticked', async () => {
    axiosMock.mockImplementation((cfg) => {
      if (cfg.url === 'MoiPlus/Plans') return reply(PLANS);
      if (cfg.url === 'MoiPlus/PassOrder') return reply(null, false, 'Payment could not start. Please try again.');
      return reply(null);
    });
    const { default: PassBuyDialog } = await import('../components/billing/PassBuyDialog');
    render(<MemoryRouter><PassBuyDialog open functionId={9} onClose={() => {}} /></MemoryRouter>);

    expect(await screen.findByText('Kavi ear piercing')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /kavi ear piercing/i })).toBeChecked();
    expect(screen.getByText(/one-time payment\. there is no autopay/i)).toBeInTheDocument();
    expect(screen.getByText(/entries for this function stay open until/i)).toBeInTheDocument();

    const pay = screen.getByRole('button', { name: /pay ₹299/i });
    expect(pay).toBeDisabled();
    fireEvent.click(screen.getByRole('checkbox', { name: /i have read how the pass works/i }));
    expect(pay).toBeEnabled();
    fireEvent.click(pay);
    await waitFor(() => expect(axiosMock.mock.calls.some(([c]) => c.url === 'MoiPlus/PassOrder')).toBe(true));
    const order = axiosMock.mock.calls.find(([c]) => c.url === 'MoiPlus/PassOrder')[0];
    expect(order.data).toEqual({ functionId: 9, acceptTerms: true });
  });

  it('tells a paid account that no pass is needed', async () => {
    axiosMock.mockImplementation(() => reply({ ...PLANS, active: true, tier: 'Standard' }));
    const { default: PassBuyDialog } = await import('../components/billing/PassBuyDialog');
    render(<MemoryRouter><PassBuyDialog open onClose={() => {}} /></MemoryRouter>);
    expect(await screen.findByText(/your plan already covers all your functions/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /pay ₹/i })).not.toBeInTheDocument();
  });

  it('the pay page from the app shows what is being paid for', async () => {
    axiosMock.mockImplementation((cfg) => (cfg.url === 'Payment/payinfo'
      ? reply({ orderId: 'order_1', key: 'rzp_live_x', amount: 29900, rupees: 299, currency: 'INR', status: 'Created', plan: 'Pass', title: 'DigiMoi function pass', detail: 'Arun wedding · 10 Feb 2027', phone: '9876500000', name: 'Ravi' })
      : reply(null)));
    const { default: PayPage } = await import('../components/screen/PayPage');
    render(
      <MemoryRouter initialEntries={['/pay/order_1?t=abc']}>
        <Routes><Route path="/pay/:orderId" element={<PayPage />} /></Routes>
      </MemoryRouter>,
    );
    expect(await screen.findByText('DigiMoi function pass')).toBeInTheDocument();
    expect(screen.getByText('Arun wedding · 10 Feb 2027')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /pay ₹299/i })).toBeEnabled();
    expect(axiosMock.mock.calls[0][0]).toMatchObject({ url: 'Payment/payinfo', params: { orderId: 'order_1', t: 'abc' } });
  });
});

describe('DigiMoi plan data', () => {
  it('has four plans and a value for each in every compare row', async () => {
    const { ACCESS_TERMS, MOI_COMPARE, MOI_PLANS, PASS_TERMS, keepDataUntil, passEndDate } = await import('../components/billing/moiPlans');
    expect(MOI_PLANS.map((p) => p.id)).toEqual(['free', 'pass', 'standard', 'premium']);
    expect(MOI_PLANS.map((p) => p.price)).toEqual([0, 299, 999, 1999]);
    MOI_COMPARE.forEach((row) => expect(row).toHaveLength(5));
    expect(PASS_TERMS.join(' ')).toMatch(/97 days in total from the day you registered/);
    expect(PASS_TERMS.join(' ')).toMatch(/₹149 a month/);
    expect(ACCESS_TERMS.join(' ')).toMatch(/within 3 months of the end date/);
    // 97 days from registration; older accounts count from 13 Dec 2026.
    expect(passEndDate(new Date(2027, 0, 1))).toEqual(new Date(2027, 3, 8));
    expect(passEndDate(new Date(2025, 5, 1))).toEqual(new Date(2027, 2, 20));
    expect(keepDataUntil(new Date(2027, 3, 8))).toEqual(new Date(2027, 6, 8));
  });
});
