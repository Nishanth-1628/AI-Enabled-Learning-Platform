export function getSafeRedirectPath(
  nextParam: string | null | undefined,
  origin: string,
  host: string,
  fallback = '/dashboard'
): string {
  if (!nextParam) return fallback;
  try {
    const target = URL.parse(nextParam, origin);
    if (
      target &&
      ['http:', 'https:'].includes(target.protocol) &&
      target.host === host &&
      !target.pathname.startsWith('//')
    ) {
      return `${target.pathname}${target.search}${target.hash}`;
    }
  } catch {
    // Fall through to safe default
  }
  return fallback;
}

export function sanitizeNextPath(
  nextParam: string | null | undefined,
  fallback = '/dashboard'
): string {
  if (!nextParam) return fallback;
  if (
    nextParam.startsWith('/') &&
    !nextParam.startsWith('//') &&
    !nextParam.includes('://')
  ) {
    return nextParam;
  }
  return fallback;
}
