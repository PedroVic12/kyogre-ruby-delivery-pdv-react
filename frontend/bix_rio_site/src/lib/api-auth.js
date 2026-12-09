import { timingSafeEqual } from "node:crypto";

export function hasValidBearerToken(header, expectedToken) {
  if (!expectedToken || !header?.startsWith("Bearer ")) return false;

  const supplied = Buffer.from(header.slice(7));
  const expected = Buffer.from(expectedToken);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}
