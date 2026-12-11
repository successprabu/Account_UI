/** Digital moi receipt: the thank-you message links to it, and the public page shows the guest's receipt. */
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
const admin = { id: 5, name: 'Kumar', userType: 'AU', userTypeDescription: 'Admin', primary_phone: '9876543210', functionId: 7, customerID: 5, token };

const renderAt = async (path) => {
  window.history.pushState({}, '', path);
  const { default: App } = await import('../App');
  return render(<App />);
};
const ok = (data) => Promise.resolve({ data: { result: true, message: '', data } });

describe('Digital moi receipt', () => {
  beforeEach(() => {
    axiosMock.mockReset();
    localStorage.clear();
  });

  it('shows the guest their receipt and an invitation to try DigiMoi', async () => {
    axiosMock.mockImplementation(({ url, params }) =>
      url === 'Family/Receipt' && params?.t === '42-abcDEF123456_-xy'
        ? ok({ receiptNo: 42, name: 'K. Senthil', villageName: 'Madurai', amount: 1001, oldAmount: 500, newAmount: 501, payMode: 'Cash', createdDt: '2026-12-11T10:00:00', functionName: 'Arun weds Priya', funPersionNames: 'Arun & Priya', functionDate: '2026-12-20', mahalName: 'SRM Mahal' })
        : ok([])
    );
    await renderAt('/receipt/42-abcDEF123456_-xy');
    expect(await screen.findByText('K. Senthil')).toBeInTheDocument();
    expect(screen.getByText('Arun weds Priya')).toBeInTheDocument();
    expect(screen.getByText('#42')).toBeInTheDocument();
    const cta = screen.getByRole('link', { name: /try digimoi free/i });
    expect(cta.getAttribute('href')).toContain('utm_source=moi_receipt');
  });

  it('says when a receipt link is not valid', async () => {
    axiosMock.mockRejectedValue({ response: { status: 400, data: { result: false, message: 'This receipt link is not valid.' } } });
    await renderAt('/receipt/1-wrong');
    expect(await screen.findByText(/this receipt link is not valid/i)).toBeInTheDocument();
  });

  it('thank-you message carries the guest receipt link', async () => {
    localStorage.setItem('user', JSON.stringify(admin));
    localStorage.setItem('i18nextLng', 'en');
    axiosMock.mockImplementation(({ url }) =>
      url === 'Family/Thanks'
        ? ok({
            function: { id: 7, functionName: 'Arun weds Priya', funPersionNames: 'Arun & Priya' },
            items: [{ id: 42, villageName: 'Madurai', name: 'Senthil', initial: 'K', phoneNo: '9000000001', amount: 1001, thankedDt: null, receiptUrl: 'https://mysuccessai.in/receipt/42-abc' }],
            total: 1,
            withPhone: 1,
            thanked: 0,
          })
        : ok({ thankedDt: '2026-12-11T10:00:00' })
    );
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    await renderAt('/thank-givers');
    await screen.findByText(/Madurai · 9000000001/);
    const send = screen.getAllByRole('button', { name: /^send$/i });
    fireEvent.click(send[send.length - 1]);
    await waitFor(() => expect(open).toHaveBeenCalled());
    const url = decodeURIComponent(open.mock.calls[0][0]);
    expect(url).toContain('https://wa.me/919000000001');
    expect(url).toContain('https://mysuccessai.in/receipt/42-abc');
    expect(url).toContain('Recorded with DigiMoi');
    open.mockRestore();
  });
});
