/**
 * Premium print line: the account's own name (and phone, short line) printed at the foot of receipt slips, the moi
 * book and thank-you cards. brand = { name, phone, line } from MoiPlus/Brand, or null (then MySuccess shows).
 */
export const brandLine = (brand) => (brand?.name ? [brand.name, brand.phone, brand.line].filter(Boolean).join(' · ') : '');
