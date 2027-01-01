// The same rule the server checks, so people hear about it before sending.
export const PASSWORD_HINT = 'At least 8 characters, with a capital letter, a small letter, a number and a symbol';

export const passwordOk = (p) => p.length >= 8 && p.length <= 64 && /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p) && /[^A-Za-z0-9]/.test(p);
