// Address of the backend API.
// '/api' works everywhere: in development Vite forwards it to the backend (see vite.config.ts),
// and in production the site and the API share one domain.
export const API_URL: string = import.meta.env.VITE_API_URL || '/api';
