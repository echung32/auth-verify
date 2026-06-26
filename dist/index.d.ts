interface VerifyOptions {
    jwksUrl: string;
    issuer: string;
    audience: string;
}
interface VerifiedUser {
    sub: string;
    email: string | null;
    name: string | null;
    scopes: string[];
}
declare function requireUser(request: Request, opts: VerifyOptions): Promise<VerifiedUser>;

export { type VerifiedUser, type VerifyOptions, requireUser };
