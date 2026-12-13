/** Live videos: the related-people list, watching up to 4 together, reactions and comments. */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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
vi.mock('hls.js', () => ({ default: { isSupported: () => false } }));

const reply = (data, result = true, message = 'OK') => Promise.resolve({ data: { result, message, data } });
const item = (id, extra = {}) => ({
  id, title: `Wedding ${id}`, name: `Person ${id}`, place: 'Madurai', status: 'live', since: new Date().toISOString(),
  viewers: id, reactions: 0, comments: 0, reports: 0, reason: 'In your contacts', score: 80, mine: false,
  playbackUrl: `https://cdn.example/${id}.m3u8`, product: 'DigiMoi', ...extra,
});
const activity = (id, extra = {}) => ({
  id, title: `Wedding ${id}`, name: `Person ${id}`, place: 'Madurai', status: 'live', playbackUrl: `https://cdn.example/${id}.m3u8`,
  since: new Date().toISOString(), viewers: 3, reactions: { like: 2, love: 0, pray: 1 }, myReaction: null,
  comments: [{ id: 1, name: 'Ravi', text: 'Congratulations!', createdDt: new Date().toISOString(), canDelete: false }],
  reason: 'In your contacts', canEnd: false, ...extra,
});

describe('Live page', () => {
  beforeEach(() => {
    axiosMock.mockReset();
    localStorage.setItem('user', JSON.stringify({ userType: 'NU', token: 't' }));
  });
  afterEach(() => localStorage.clear());

  const renderPage = async () => {
    const { default: LivePage } = await import('../components/screen/live/LivePage');
    render(<MemoryRouter><LivePage /></MemoryRouter>);
  };

  it('lists related live videos and lets you pick at most 4 to watch together', async () => {
    axiosMock.mockImplementation((cfg) => {
      if (cfg.url === 'Live/List') return reply({ items: [1, 2, 3, 4, 5].map((i) => item(i)), maxAtOnce: 4 });
      if (cfg.url === 'Live/Activity') return reply(activity(cfg.params.id));
      return reply(null);
    });
    await renderPage();
    expect(await screen.findByText('Wedding 1')).toBeInTheDocument();
    expect(screen.getAllByText('In your contacts').length).toBe(5);
    const boxes = screen.getAllByRole('checkbox', { name: /pick to watch together/i });
    [0, 1, 2, 3].forEach((i) => fireEvent.click(boxes[i]));
    expect(boxes[4]).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /watch 4 together/i }));
    expect(await screen.findByText('Watching 4')).toBeInTheDocument();
    await waitFor(() => expect(axiosMock.mock.calls.filter(([c]) => c.url === 'Live/Activity').length).toBeGreaterThanOrEqual(4));
  });

  it('shows reactions and comments, and sends a comment', async () => {
    axiosMock.mockImplementation((cfg) => {
      if (cfg.url === 'Live/List') return reply({ items: [item(7)], maxAtOnce: 4 });
      if (cfg.url === 'Live/Activity') return reply(activity(7));
      if (cfg.url === 'Live/Comment') return reply(activity(7, { comments: [...activity(7).comments, { id: 2, name: 'Me', text: 'Vazhthukkal', createdDt: '', canDelete: true }] }));
      return reply(null);
    });
    await renderPage();
    fireEvent.click(await screen.findByText('Wedding 7'));
    expect(await screen.findByText('Congratulations!')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /👍 2/ })).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText('Write a comment'), { target: { value: 'Vazhthukkal' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(await screen.findByText('Vazhthukkal')).toBeInTheDocument();
    expect(axiosMock.mock.calls.find(([c]) => c.url === 'Live/Comment')[0].data).toEqual({ id: 7, text: 'Vazhthukkal' });
  });

  it('says so when no one related is live', async () => {
    axiosMock.mockImplementation((cfg) => (cfg.url === 'Live/List' ? reply({ items: [] }) : reply(null)));
    await renderPage();
    expect(await screen.findByText(/no one you know is live right now/i)).toBeInTheDocument();
  });
});
