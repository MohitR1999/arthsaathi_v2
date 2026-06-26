/** Single typed read of the Vite env (with a dev/test fallback). */
export const env = {
  BFF_URL: import.meta.env.VITE_BFF_URL ?? 'http://localhost:4000',
};
