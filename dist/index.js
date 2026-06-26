// src/index.ts
import { createRemoteJWKSet, jwtVerify } from "jose";
var ACCESS_COOKIE = "__Secure-fleet_at";
var jwksCache = /* @__PURE__ */ new Map();
function getJwks(url) {
  let jwks = jwksCache.get(url);
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL(url));
    jwksCache.set(url, jwks);
  }
  return jwks;
}
function readToken(request) {
  const auth = request.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) return auth.slice(7);
  const cookie = request.headers.get("cookie");
  if (!cookie) return null;
  for (const part of cookie.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === ACCESS_COOKIE) return v.join("=");
  }
  return null;
}
async function requireUser(request, opts) {
  const token = readToken(request);
  if (!token) throw new Response("Unauthorized", { status: 401 });
  try {
    const { payload } = await jwtVerify(token, getJwks(opts.jwksUrl), {
      issuer: opts.issuer,
      audience: opts.audience,
      // Defense-in-depth: only ever accept EdDSA signatures (the JWKS
      // publishes EdDSA-only keys) and require an expiry so a token can
      // never outlive its intended short TTL.
      algorithms: ["EdDSA"],
      requiredClaims: ["exp"]
    });
    return {
      sub: String(payload.sub),
      email: payload.email ?? null,
      name: payload.name ?? null,
      scopes: payload.scopes ?? []
    };
  } catch {
    throw new Response("Unauthorized", { status: 401 });
  }
}
export {
  requireUser
};
