/** DigiMoi: the renew screen once access has ended, and the pages that stay open while locked. */
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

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
const reply = (data, result = true, message = 'OK') => Promise.resolve({ data: { result, message, data } });
const STATUS = {
  plan: 'Free', paid: false, endDate: '2026-12-01T00:00:00Z', daysLeft: 0, receipts: 10, receiptLimit: 300, grace: false,
  canAddEntries: false, canAddReceipts: false, reason: 'trial_ended',
  accessEnd: '2027-03-20T00:00:00Z', locked: true, keepDataUntil: '2027-06-18T00:00:00Z', passAvailableUntil: null,
};

describe('DigiMoi lock', () => {
  beforeEach(() => {
    axiosMock.mockReset();
    localStorage.setItem('user', JSON.stringify({ userType: 'AU', primary_phone: '9876500000', name: 'Arun' }));
  });
  afterEach(() => localStorage.clear());

  it('shows the renew screen with ₹149 a month, the yearly plans and the data-keeping date', async () => {
    axiosMock.mockImplementation((cfg) => (cfg?.url === 'Plan/Status' ? reply(STATUS) : reply(null)));
    const { PlanLimitDialog } = await import('../components/billing/PlanLimit');
    render(<MemoryRouter initialEntries={['/dashboard']}><PlanLimitDialog /></MemoryRouter>);
    expect(await screen.findByText('DigiMoi is locked')).toBeInTheDocument();
    expect(screen.getByText(/ended on 20 March 2027/)).toBeInTheDocument();
    expect(screen.getByText(/renew by 18 June 2027/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /pay ₹149 a month/i })).toHaveAttribute('href', '/checkout?product=moitech&cycle=monthly');
    expect(screen.getByRole('link', { name: /choose a yearly plan/i })).toHaveAttribute('href', '/checkout?product=moitech');
    expect(screen.queryByText(/buy the ₹299 pass/i)).not.toBeInTheDocument();
  });

  it('stays out of the way on the checkout page', async () => {
    axiosMock.mockImplementation((cfg) => (cfg?.url === 'Plan/Status' ? reply(STATUS) : reply(null)));
    const { PlanLimitDialog } = await import('../components/billing/PlanLimit');
    render(<MemoryRouter initialEntries={['/checkout?product=moitech&cycle=monthly']}><PlanLimitDialog /></MemoryRouter>);
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.queryByText('DigiMoi is locked')).not.toBeInTheDocument();
  });

  it('is not shown while access lasts, or to Mahal users', async () => {
    axiosMock.mockImplementation(() => reply({ ...STATUS, locked: false }));
    const { PlanLimitDialog } = await import('../components/billing/PlanLimit');
    const { unmount } = render(<MemoryRouter initialEntries={['/dashboard']}><PlanLimitDialog /></MemoryRouter>);
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.queryByText('DigiMoi is locked')).not.toBeInTheDocument();
    unmount();
    localStorage.setItem('user', JSON.stringify({ userType: 'MU' }));
    axiosMock.mockImplementation(() => reply(STATUS));
    render(<MemoryRouter initialEntries={['/dashboard']}><PlanLimitDialog /></MemoryRouter>);
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.queryByText('DigiMoi is locked')).not.toBeInTheDocument();
  });

  it('knows which pages stay open while locked', async () => {
    const { OPEN_WHILE_LOCKED } = await import('../components/billing/DigiMoiLock');
    ['/checkout', '/pay/order_1', '/invoice/x', '/support', '/terms'].forEach((p) => expect(OPEN_WHILE_LOCKED.test(p)).toBe(true));
    ['/dashboard', '/function', '/moi-receipt', '/checkouts'].forEach((p) => expect(OPEN_WHILE_LOCKED.test(p)).toBe(false));
  });
});
