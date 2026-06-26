# auth-verify

Tiny offline verifier for [auth-gateway](https://github.com/echung32/auth-gateway)
EdDSA access tokens. Verifies a request's `Authorization: Bearer` token (or the
`__Secure-fleet_at` cookie) against auth-gateway's published JWKS — no network call
to auth-gateway per request, only a cached JWKS fetch with transparent key rotation.

> This package is developed in the [auth-gateway](https://github.com/echung32/auth-gateway)
> monorepo (`packages/auth-verify`) and mirrored here, tagged `v1`, so downstream
> resource workers can consume it without an npm account.

## Install

```bash
pnpm add github:echung32/auth-verify#v1
```

Peer dependency: `jose` (`^5 || ^6`).

## Usage

```ts
import { requireUser } from "auth-verify";

const AUTH = {
  jwksUrl: "https://auth.ethanchung.dev/.well-known/jwks.json",
  issuer: "https://auth.ethanchung.dev",
  audience: "fleet",
};

export default {
  async fetch(request: Request): Promise<Response> {
    let user;
    try {
      user = await requireUser(request, AUTH); // Bearer header OR __Secure-fleet_at cookie
    } catch (res) {
      return res as Response; // a 401 Response on missing/invalid/expired token
    }
    return Response.json({ hello: user.sub });
  },
};
```

`requireUser` verifies the signature, `iss`, `aud`, and `exp`, caches the JWKS in
module scope, and re-fetches on an unknown `kid`. On any failure it **throws a
`Response` with status 401** — catch it and return it.

```ts
interface VerifiedUser {
  sub: string;          // "gh|<github-id>"
  email: string | null;
  name: string | null;
  scopes: string[];
}
```

See the full integration guide in auth-gateway:
[`docs/integrating-auth-gateway.md`](https://github.com/echung32/auth-gateway/blob/master/docs/integrating-auth-gateway.md).

## Develop

```bash
pnpm install
pnpm test    # vitest
pnpm build   # tsup -> dist/
```

The compiled `dist/` is **committed** to this repo: consumers install via
`github:echung32/auth-verify#v1`, and modern pnpm refuses to run a git
dependency's build script without an `allowBuilds` allowlist entry. Shipping
prebuilt output keeps the install zero-config. **After changing `src/`, run
`pnpm build` and commit the updated `dist/` before re-tagging.**
