const sensitiveKeys = /token|secret|authorization|cookie|email|body|html/i;

function redact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redact);
  if (!value || typeof value !== 'object') return value;

  return Object.fromEntries(
    Object.entries(value).map(([key, nestedValue]) => [
      key,
      sensitiveKeys.test(key) ? '[redacted]' : redact(nestedValue),
    ]),
  );
}

export const logger = {
  error(message: string, context?: Record<string, unknown>) {
    console.error(message, context ? redact(context) : undefined);
  },
};
