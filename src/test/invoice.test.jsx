/** Our invoice page for a paid plan or pass, and plans read per product. */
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
const INVOICE = {
  title: 'Tax invoice',
  number: 'MS/2026-27/0007',
  date: '2026-12-12T05:00:00Z',
  seller: { name: 'MySuccess Technologies', address: 'Bangalore', gstin: '29ABCDE1234F1Z5', email: 'support@mysuccessai.in', phone: '+91 80503 86769', website: 'mysuccessai.in' },
  buyer: { name: 'Ravi', phone: '9876500000' },
  item: 'DigiMoi Standard plan (1 year)',
  sac: '998314',
  amount: 999,
  taxable: 846.61,
  gstRate: 18,
  gst: 152.39,
  paymentId: 'pay_1',
  paidBy: 'Razorpay (UPI / card / net banking)',
};

const renderInvoice = async () => {
  const { default: InvoicePage } = await import('../components/screen/InvoicePage');
  render(
    <MemoryRouter initialEntries={['/invoice/order_1?t=abc']}>
      <Routes><Route path="/invoice/:orderId" element={<InvoicePage />} /></Routes>
    </MemoryRouter>,
  );
};

describe('Invoice page', () => {
  beforeEach(() => axiosMock.mockReset());

  it('shows the number, the buyer, the GST included and the total', async () => {
    axiosMock.mockImplementation((cfg) => (cfg?.url === 'Payment/invoice' ? reply(INVOICE) : reply(null)));
    await renderInvoice();
    expect(await screen.findByText('MS/2026-27/0007')).toBeInTheDocument();
    expect(screen.getByText('GSTIN: 29ABCDE1234F1Z5')).toBeInTheDocument();
    expect(screen.getByText('Ravi')).toBeInTheDocument();
    expect(screen.getByText('GST @ 18%')).toBeInTheDocument();
    expect(screen.getByText('₹999.00')).toBeInTheDocument();
    const call = axiosMock.mock.calls.map(([c]) => c).find((c) => c?.url === 'Payment/invoice');
    expect(call).toMatchObject({ params: { orderId: 'order_1', t: 'abc' } });
  });

  it('without a GSTIN it is a plain invoice with no GST line', async () => {
    axiosMock.mockImplementation(() => reply({ ...INVOICE, title: 'Invoice', seller: { ...INVOICE.seller, gstin: null }, sac: null, gstRate: 0, gst: 0, taxable: 999 }));
    await renderInvoice();
    expect(await screen.findByText('MS/2026-27/0007')).toBeInTheDocument();
    expect(screen.queryByText(/GST @/)).not.toBeInTheDocument();
    expect(screen.queryByText(/GSTIN/)).not.toBeInTheDocument();
  });

  it('a wrong link says so', async () => {
    axiosMock.mockImplementation(() => reply(null, false, 'This invoice link is not valid.'));
    await renderInvoice();
    expect(await screen.findByText('This invoice link is not valid.')).toBeInTheDocument();
  });
});

describe('Plans per product', () => {
  it('AutoPay status and stop are asked for one product', async () => {
    axiosMock.mockReset();
    axiosMock.mockImplementation(() => reply({}));
    const { myAutoPay, cancelAutoPay } = await import('../api/autoPay');
    await myAutoPay('mahal');
    await cancelAutoPay('construction');
    const calls = axiosMock.mock.calls.map(([c]) => c).filter(Boolean);
    expect(calls.find((c) => c.url === 'AutoPay/Mine')).toMatchObject({ params: { product: 'mahal' } });
    expect(calls.find((c) => c.url === 'AutoPay/Cancel')).toMatchObject({ params: { product: 'construction' } });
  });
});
