// SheerID verification IDs are opaque alphanumeric tokens. Reject anything
// that could alter the request path (slashes, dot segments, query or
// fragment markers) before it reaches the upstream URL. This closes the
// CodeQL js/request-forgery findings on this route: the host was already
// fixed, but an unencoded verificationId allowed path injection into other
// SheerID REST paths with this server as the caller.
const VERIFICATION_ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;

export function isValidVerificationId(value: unknown): value is string {
  return typeof value === "string" && VERIFICATION_ID_PATTERN.test(value);
}

export function parseUserId(value: unknown): number | null {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    return null;
  }
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

