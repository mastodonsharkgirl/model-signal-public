/** Build-time mount path; the standalone deployment continues to use /. */
export const appUrl = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + path.replace(/^\//, '');
