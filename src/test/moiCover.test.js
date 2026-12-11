/** Front page of the printed Moi book. */
import { describe, expect, it } from 'vitest';
import { coverHtml, defaultCover, splitCouple } from '../components/moitech/moiCover';

describe('moi book front page', () => {
  it('splits the couple from the function names', () => {
    expect(splitCouple('Arun & Priya')).toEqual(['Arun', 'Priya']);
    expect(splitCouple('Arun weds Priya')).toEqual(['Arun', 'Priya']);
    expect(splitCouple('அருண் மற்றும் பிரியா')).toEqual(['அருண்', 'பிரியா']);
    expect(splitCouple('Kumar family')).toEqual(['Kumar family', '']);
  });

  it('starts from the function and prints names, date, venue, symbol and totals', () => {
    const c = defaultCover({ functionName: 'Wedding', funPersionNames: 'Arun & Priya', functionDate: '2026-12-20', mahalName: 'SRM Mahal' });
    expect(c).toMatchObject({ title: 'Wedding', groom: 'Arun', bride: 'Priya', venue: 'SRM Mahal', symbol: 'pillaiyar' });
    const html = coverHtml({ ...c, hosts: 'Kumar & Lakshmi' }, { groom: 'மணமகன்' }, { givers: 412, villages: 37, amount: 523101 });
    expect(html).toContain('Arun');
    expect(html).toContain('Priya');
    expect(html).toContain('மணமகன்');
    expect(html).toContain('SRM Mahal');
    expect(html).toContain('Kumar &amp; Lakshmi');
    expect(html).toContain('₹5,23,101');
    expect(html).toContain('>உ<');
  });

  it('shows a single name and hides totals when asked', () => {
    const html = coverHtml({ ...defaultCover({}), groom: 'Kumar family', bride: '', symbol: 'cross', showTotals: false }, {}, { givers: 1, villages: 1, amount: 100 });
    expect(html).toContain('Kumar family');
    expect(html).not.toContain('weds');
    expect(html).not.toContain('₹100');
    expect(html).toContain('<svg');
  });
});
