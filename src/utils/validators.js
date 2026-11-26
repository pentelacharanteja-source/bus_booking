export const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v || '');
export const isMobile = (v) => /^[6-9]\d{9}$/.test(v || '');
export const required = (v) => (v && String(v).trim() ? '' : 'This field is required');
