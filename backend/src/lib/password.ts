import bcrypt from 'bcryptjs';

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(hash: string, password: string) {
  return bcrypt.compare(password, hash);
}

export function passwordPolicy(password: string) {
  return password.length >= 12 && /[A-ZÄÖÜ]/.test(password) && /[a-zäöüß]/.test(password) && /\d/.test(password);
}
