// Secret-shaped fixtures, assembled at runtime so no literal secret-looking
// string ever appears in source — otherwise FOX's own pre-commit/pre-push
// secret scan (correctly) refuses to commit the test suite.
const body = 'abcdefghijklmnopqrstuvwxyz123456';
export const FAKE_OPENAI = ['sk', body].join('-');
export const FAKE_GITHUB = ['ghp', body].join('_');
export const FAKE_AWS = ['AK', 'IA', 'ABCDEFGHIJKLMNOP'].join('');
const pemTag = ['RSA', 'PRIVATE', 'KEY'].join(' ');
export const FAKE_PEM = `-----BEGIN ${pemTag}-----\nMIIBOgIBAAJBA...\n-----END ${pemTag}-----`;
export const PEM_HEADER = `BEGIN ${pemTag}`;
