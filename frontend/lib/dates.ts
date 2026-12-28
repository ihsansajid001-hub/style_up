// The backend sends times in UTC as 2026-12-28 20:04:11. Without the Z a browser reads them as local time.
export const serverDate = (value: string) =>
  /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d/.test(value) ? `${value.slice(0, 19).replace(' ', 'T')}Z` : value;
