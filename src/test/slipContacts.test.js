/** Receipt slips for thermal printers, and reading contacts files. */
import { describe, expect, it } from 'vitest';
import { slipHtml } from '../components/moitech/receiptSlip';
import { cleanPhone, parseVcf } from '../components/moitech/contacts';

describe('receipt slip', () => {
  const entry = { id: 42, initial: 'K', name: 'குமார்', villageName: 'மதுரை', oldAmount: 500, newAmount: 501, amount: 1001, payMode: 'Online', createdDt: '2026-12-11T10:00:00Z' };
  const fn = { functionName: 'Arun weds Priya', funPersionNames: 'Arun & Priya', functionDate: '2026-12-20', mahalName: 'SRM Mahal' };

  it('has the function, the giver, the amounts and the receipt number', () => {
    const html = slipHtml(entry, fn, 58, { title: 'மொய் ரசீது', online: 'Online' });
    expect(html).toContain('size: 58mm auto');
    expect(html).toContain('Arun weds Priya');
    expect(html).toContain('K. குமார்');
    expect(html).toContain('மதுரை');
    expect(html).toContain('#42');
    expect(html).toContain('₹1,001');
    expect(html).toContain('மொய் ரசீது');
    expect(html).toContain('Online');
  });

  it('uses an 80 mm page and escapes text', () => {
    const html = slipHtml({ ...entry, name: '<b>x</b>' }, fn, 80);
    expect(html).toContain('size: 80mm auto');
    expect(html).not.toContain('<b>x</b>');
    expect(html).toContain('&lt;b&gt;x&lt;/b&gt;');
  });

  it('shows a short reference for entries saved offline', () => {
    expect(slipHtml({ ...entry, id: 0, clientRef: 'abc-123-def456' }, fn)).toContain('#DEF456');
  });
});

describe('contacts', () => {
  it('keeps Indian mobile numbers as 10 digits', () => {
    expect(cleanPhone('+91 98765 43210')).toBe('9876543210');
    expect(cleanPhone('098765-43210')).toBe('9876543210');
    expect(cleanPhone('98765 43210')).toBe('9876543210');
  });

  it('reads names and numbers from a .vcf file', () => {
    const vcf = [
      'BEGIN:VCARD', 'VERSION:3.0', 'FN:Lakshmi Ravi', 'TEL;TYPE=CELL:+91 90000 00001', 'END:VCARD',
      'BEGIN:VCARD', 'VERSION:2.1', 'N:Kumar;Senthil;;;', 'TEL;CELL:9000000002', 'TEL;HOME:0442222222', 'END:VCARD',
      'BEGIN:VCARD', 'VERSION:2.1', 'FN;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=E0=AE=AE=E0=AF=80=E0=AE=A9=E0=AE=BE', 'TEL:9000000003', 'END:VCARD',
    ].join('\r\n');
    expect(parseVcf(vcf)).toEqual([
      { name: 'Lakshmi Ravi', phone: '9000000001' },
      { name: 'Senthil Kumar', phone: '9000000002' },
      { name: 'மீனா', phone: '9000000003' },
    ]);
  });
});
