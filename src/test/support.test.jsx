/** Help & support: customers raise requests; super admins answer them. */
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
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
const admin = { id: 5, name: 'Kumar', userType: 'AU', userTypeDescription: 'Admin', primary_phone: '9876543210', token };
const superAdmin = { id: 1, name: 'Owner', userType: 'SU', userTypeDescription: 'Super Admin', primary_phone: '9000000000', token };

const renderAt = async (path) => {
  window.history.pushState({}, '', path);
  const { default: App } = await import('../App');
  return render(<App />);
};

const ok = (data, message = '') => Promise.resolve({ data: { result: true, message, data } });

describe('Help & support', () => {
  beforeEach(() => {
    axiosMock.mockReset();
    localStorage.clear();
  });

  it('customer sends a request to CustomerSupport/Create and sees the team reply', async () => {
    localStorage.setItem('user', JSON.stringify(admin));
    const mine = [{ id: 3, title: 'Receipt not printing', typeId: 1, type: 'Problem or error', description: 'Blank page', statusId: 3, status: 'Resolved', reply: 'Please update the app.', createdDt: '2026-12-10T10:00:00' }];
    axiosMock.mockImplementation(({ url }) => {
      if (url === 'CustomerSupport/Mine') return ok(mine);
      if (url === 'CustomerSupport/Create') return ok({ id: 4 }, 'Request #4 sent. Our team will contact you soon.');
      return ok([]);
    });
    await renderAt('/support');

    expect(await screen.findByText('Please update the app.')).toBeInTheDocument();
    expect(screen.getByLabelText(/phone number to call you on/i)).toHaveValue('9876543210');

    fireEvent.mouseDown(screen.getByLabelText(/what is it about/i));
    fireEvent.click(within(await screen.findByRole('listbox')).getByText('Payment or plan'));
    fireEvent.change(screen.getByLabelText(/^subject/i), { target: { value: 'Plan not renewed' } });
    fireEvent.change(screen.getByLabelText(/describe the problem/i), { target: { value: 'I paid yesterday but it still says expired.' } });
    fireEvent.click(screen.getByRole('button', { name: /send request/i }));

    await waitFor(() => expect(axiosMock.mock.calls.some(([cfg]) => cfg.url === 'CustomerSupport/Create')).toBe(true));
    const call = axiosMock.mock.calls.find(([cfg]) => cfg.url === 'CustomerSupport/Create')[0];
    expect(call.method).toBe('post');
    expect(call.data).toEqual({ typeId: 2, title: 'Plan not renewed', description: 'I paid yesterday but it still says expired.', contactNumber: '9876543210' });
    expect(call.data.customerId).toBeUndefined();
  });

  it('does not send an incomplete request', async () => {
    localStorage.setItem('user', JSON.stringify(admin));
    axiosMock.mockImplementation(() => ok([]));
    await renderAt('/support');
    fireEvent.click(await screen.findByRole('button', { name: /send request/i }));
    expect(await screen.findByText(/please choose what it is about/i)).toBeInTheDocument();
    expect(axiosMock.mock.calls.some(([cfg]) => cfg.url === 'CustomerSupport/Create')).toBe(false);
  });

  it('super admin inbox lists open requests with counts', async () => {
    localStorage.setItem('user', JSON.stringify(superAdmin));
    axiosMock.mockImplementation(({ url }) =>
      url === 'CustomerSupport/List'
        ? ok({
            items: [{ id: 9, title: 'Cannot add helper', accountName: 'Lakshmi', contactNumber: '9000000001', product: 'DigiMoi', type: 'Login or account', statusId: 1, status: 'Open', createdDt: '2026-12-11T05:00:00' }],
            total: 1,
            counts: { Open: 1, 'In progress': 2, Resolved: 0, Closed: 4 },
          })
        : ok([])
    );
    await renderAt('/support-requests');
    expect(await screen.findByRole('heading', { name: /^support requests$/i })).toBeInTheDocument();
    expect(await screen.findByText('Lakshmi')).toBeInTheDocument();
    expect(screen.getByText(/#9 Cannot add helper/)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('tab', { name: /all\s*7/i })).toBeInTheDocument());
  });
});
