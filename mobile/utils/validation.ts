export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPassword(password: string): boolean {
  return password.length >= 8;
}

export function isValidPhone(phone: string): boolean {
  return /^\+[1-9]\d{6,14}$/.test(phone.trim());
}

export function formatPhoneE164(countryCode: string, number: string): string {
  const digits = number.replace(/\D/g, '');
  return `+${countryCode.replace(/\D/g, '')}${digits}`;
}
