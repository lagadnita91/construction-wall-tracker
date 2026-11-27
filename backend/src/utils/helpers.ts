export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function isValidIsoDate(val: unknown): val is string {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val);
}
