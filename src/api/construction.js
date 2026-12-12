import { auth, call } from './mahal';

/** Construction (SiteFlow) owner pages on the website (API: ConstructionController). Admins (user type CU) only. */
const R = 'Construction/';

/** data { projects, totals, isAdmin } with today's numbers, spent and % of budget per site. */
export const getConProjects = () => call({ method: 'get', url: `${R}Projects`, headers: auth() });
/** Without projectId: every site's costs; with it: one site's split, months, top materials. */
export const getConCosts = (projectId) => call({ method: 'get', url: `${R}Costs`, params: { projectId: projectId || undefined }, headers: auth() });
/** type: Subcontractor | Supplier → data { items: [{ name, billed, paid, due, sites }], totals } */
export const getConParties = (type) => call({ method: 'get', url: `${R}Parties`, params: { type }, headers: auth() });
export const getConPartyLedger = (type, name) => call({ method: 'get', url: `${R}PartyLedger`, params: { type, name }, headers: auth() });
/** Who changed what (corrections, removals, approvals, budget and wage changes). */
export const getConHistory = (projectId, days = 30) =>
  call({ method: 'get', url: `${R}History`, params: { projectId: projectId || undefined, days }, headers: auth() });
