/** Mahal free month banner and the AutoPay page the app opens. */
import { render, screen } from '@testing-library/react';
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
const reply = (data, result = true, message = 'OK') => Promise.resolve({ data: { result, message, data } });
const PLAN = { plan: 'Free trial', cycle: 'trial', paid: false, endDate: '2026-12-20T00:00:00Z', daysLeft: 5, ended: false, monthly: 4999, yearly: 49999, autoPay: false, isOwner: true };

describe('Mahal plan', () => {
  beforeEach(() => axiosMock.mockReset());

  it('warns in the last week of the free month and links to the plans', async () => {
    axiosMock.mockImplementation((cfg) => (cfg?.url === 'MahalBooking/Plan' ? reply(PLAN) : reply(null)));
    const { MahalPlanBanner } = await import('../components/billing/PlanLimit');
    render(<MemoryRouter><MahalPlanBanner /></MemoryRouter>);
    expect(await screen.findByText(/your free month ends on/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /choose a plan/i })).toHaveAttribute('href', '/checkout?product=mahal');
  });

  it('says new bookings are paused once the free month has ended', async () => {
    axiosMock.mockImplementation(() => reply({ ...PLAN, daysLeft: 0, ended: true }));
    const { MahalPlanBanner } = await import('../components/billing/PlanLimit');
    render(<MemoryRouter><MahalPlanBanner /></MemoryRouter>);
    expect(await screen.findByText(/your free month has ended/i)).toBeInTheDocument();
  });

  it('shows nothing on a paid plan', async () => {
    axiosMock.mockImplementation(() => reply({ ...PLAN, paid: true, plan: 'Yearly', daysLeft: 200 }));
    const { MahalPlanBanner } = await import('../components/billing/PlanLimit');
    const { container } = render(<MemoryRouter><MahalPlanBanner /></MemoryRouter>);
    await new Promise((r) => setTimeout(r, 50));
    expect(container).toBeEmptyDOMElement();
  });
});

describe('AutoPay page from the app', () => {
  it('shows the plan, the price per year and the button', async () => {
    axiosMock.mockReset();
    axiosMock.mockImplementation((cfg) => (cfg?.url === 'AutoPay/PayInfo'
      ? reply({ key: 'rzp_live_x', subscriptionId: 'sub_1', title: 'Mahal Management', cycle: 'yearly', rupees: 49999, status: 'created', phone: '9876500000', name: 'Ravi', done: false })
      : reply(null)));
    const { default: AutoPayPage } = await import('../components/screen/AutoPayPage');
    render(
      <MemoryRouter initialEntries={['/pay/autopay/sub_1?t=abc']}>
        <Routes><Route path="/pay/autopay/:subscriptionId" element={<AutoPayPage />} /></Routes>
      </MemoryRouter>,
    );
    expect(await screen.findByText('Mahal Management')).toBeInTheDocument();
    expect(screen.getByText(/49,999/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /turn on autopay/i })).toBeEnabled();
    const call = axiosMock.mock.calls.map(([c]) => c).find((c) => c?.url === 'AutoPay/PayInfo');
    expect(call).toMatchObject({ params: { subscriptionId: 'sub_1', t: 'abc' } });
  });
});
