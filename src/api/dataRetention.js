import { auth, call } from './mahal';

/** Super admin: DigiMoi accounts past the 6-month keeping period (API: DataRetention/*). */
export const listDataRetention = () => call({ method: 'get', url: 'DataRetention/List', headers: auth() });
export const removeAccountData = (customerId, confirmPhone) =>
  call({ method: 'post', url: 'DataRetention/Remove', data: { customerId, confirmPhone }, headers: auth() });
