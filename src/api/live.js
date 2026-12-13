import { auth, call } from './mahal';

/** Live videos (API: Live/*). Every call resolves to { ok, message, data } and never throws. */
export const liveList = () => call({ method: 'get', url: 'Live/List', headers: auth() });
export const liveActivity = (id) => call({ method: 'get', url: 'Live/Activity', params: { id }, headers: auth() });
export const liveReact = (id, kind) => call({ method: 'post', url: 'Live/React', data: { id, kind }, headers: auth() });
export const liveComment = (id, text) => call({ method: 'post', url: 'Live/Comment', data: { id, text }, headers: auth() });
export const liveDeleteComment = (id) => call({ method: 'post', url: 'Live/DeleteComment', data: { id }, headers: auth() });
export const liveReport = (id, text) => call({ method: 'post', url: 'Live/Report', data: { id, text }, headers: auth() });
export const liveHours = () => call({ method: 'get', url: 'Live/Hours', headers: auth() });
export const liveBuyHours = (hours) => call({ method: 'post', url: 'Live/BuyHours', data: { hours }, headers: auth() });
export const liveStart = (body) => call({ method: 'post', url: 'Live/Start', data: body, headers: auth() });
export const liveMine = () => call({ method: 'get', url: 'Live/Mine', headers: auth() });
export const liveBeat = (id) => call({ method: 'post', url: 'Live/Beat', data: { id }, headers: auth() });
export const liveOnAir = (id) => call({ method: 'post', url: 'Live/OnAir', data: { id }, headers: auth() });
export const liveEnd = (id) => call({ method: 'post', url: 'Live/End', data: { id }, headers: auth() });
