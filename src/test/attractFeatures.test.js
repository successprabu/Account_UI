/** Moi calculator helpers (public site) and the summary card drawing. */
import { describe, expect, it, vi } from 'vitest';
import { amountsIn, auspicious } from '../../site/lib/moiCalc';
import { drawSummary } from '../components/moitech/SummaryCardDialog';

describe('moi calculator', () => {
  it('suggests amounts ending in 1', () => {
    expect(auspicious(1001)).toBe(1001);
    expect(auspicious(1000)).toBe(1001);
    expect(auspicious(1050)).toBe(1101);
    expect(auspicious(101)).toBe(101);
    expect(auspicious(2600)).toBe(3001);
    expect(auspicious(12345)).toBe(13001);
    expect(auspicious(0)).toBe(0);
  });

  it('reads amounts from pasted notebook text', () => {
    expect(amountsIn('501\n1001 201, 2,001\n1,00,001')).toEqual([501, 1001, 201, 2001, 100001]);
    expect(amountsIn('500,1001')).toEqual([500, 1001]);
    expect(amountsIn('no numbers')).toEqual([]);
  });
});

describe('summary card', () => {
  it('draws the totals, or nothing when the browser cannot draw', () => {
    const text = [];
    const ctx = new Proxy(
      { measureText: () => ({ width: 10 }), createLinearGradient: () => ({ addColorStop: () => {} }), fillText: (s) => text.push(s) },
      { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? vi.fn() : undefined), set: () => true }
    );
    const canvas = { getContext: () => ctx };
    const L = { title: 'Moi summary', total: 'Total moi', guests: 'Guests', villages: 'Villages', cash: 'Cash', online: 'Online', gold: 'Gold', topVillages: 'Top villages', guestsCount: '{{n}} guests', thanks: 'Thanks' };
    const data = { function: { functionName: 'Arun weds Priya' }, guests: 412, total: 523101, online: 23101, cash: 500000, villages: 37, topVillages: [{ village: 'Madurai', guests: 80, amount: 90000 }], goldGrams: 8, goldGifts: 2 };
    drawSummary(canvas, data, L, true);
    expect(text).toContain('Arun weds Priya');
    expect(text).toContain('₹5,23,101');
    expect(text).toContain('412');
    expect(text).toContain('80 guests');
    expect(text).toContain('DigiMoi · mysuccessai.in');

    text.length = 0;
    drawSummary(canvas, data, L, false);
    expect(text).not.toContain('₹5,23,101');
    expect(() => drawSummary({ getContext: () => null }, data, L)).not.toThrow();
  });
});
