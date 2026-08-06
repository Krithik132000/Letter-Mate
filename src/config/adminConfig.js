// Demo-only credentials. Production must replace this with a secure backend
// identity provider and never store passwords in browser storage.
export const INSTITUTIONS = [
  { institutionId: 'default', institutionName: 'Your College' },
  { institutionId: 'greenfield', institutionName: 'Greenfield Institute' },
];
export const ADMIN_ACCOUNTS = [{ username: 'krithik', password: 'karasuno' }];
export const ADMIN_CONFIG = { ...ADMIN_ACCOUNTS[0], sessionDurationMs: 30 * 60 * 1000 };
