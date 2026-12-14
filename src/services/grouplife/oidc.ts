// Sign-in to the Group Life API, as the front-end guide sets out: OIDC authorization code with PKCE
// against the Group Life identity provider (Keycloak). The API takes only these tokens; this app's
// own login is separate and stays as it is.
//
// Tokens are kept in sessionStorage, so each browser tab signs in on its own. That lets maker and
// checker (for example underwriter-1 and underwriter-2) work side by side in two browsers.
import { computed, reactive } from 'vue';
import { GL_KEYCLOAK } from './mode';

const env = import.meta.env;
export const OIDC_ISSUER: string = (env.VITE_GROUPLIFE_OIDC_ISSUER || '').replace(/\/$/, '');
export const OIDC_CLIENT_ID: string = env.VITE_GROUPLIFE_OIDC_CLIENT_ID || 'group-life-web';
/** The audience the guide requires on the access token. Checked after sign-in, to explain a 401 early. */
export const OIDC_AUDIENCE: string = env.VITE_GROUPLIFE_OIDC_AUDIENCE || 'api://group-life-local';

const endpoint = (name: 'auth' | 'token' | 'logout') => `${OIDC_ISSUER}/protocol/openid-connect/${name}`;
const redirectUri = () => `${window.location.origin}/grouplife/signed-in`;

const STORE = 'gl.oidc';
const PENDING = 'gl.oidc.pending';

type Tokens = { accessToken: string; refreshToken?: string; idToken?: string; expiresAt: number; refreshExpiresAt?: number };

function readStored(): Tokens | null {
    try {
        return JSON.parse(sessionStorage.getItem(STORE) || 'null');
    } catch {
        return null;
    }
}

export const glAuth = reactive<{ tokens: Tokens | null; error: string }>({ tokens: readStored(), error: '' });

function save(t: Tokens | null) {
    glAuth.tokens = t;
    if (t) sessionStorage.setItem(STORE, JSON.stringify(t));
    else sessionStorage.removeItem(STORE);
}

export function decodeJwt(token?: string): Record<string, any> {
    if (!token || token.split('.').length < 2) return {};
    try {
        const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(decodeURIComponent(escape(atob(part.padEnd(part.length + ((4 - (part.length % 4)) % 4), '=')))));
    } catch {
        return {};
    }
}

export const glClaims = computed(() => decodeJwt(glAuth.tokens?.accessToken));

/** Signed in, with a token that is still valid or can still be renewed. */
export const glSignedIn = computed(() => {
    // Without a Group Life identity provider, this app's own login is the sign-in.
    if (!GL_KEYCLOAK) return true;
    const t = glAuth.tokens;
    if (!t) return false;
    return t.expiresAt > Date.now() || (!!t.refreshToken && (!t.refreshExpiresAt || t.refreshExpiresAt > Date.now()));
});

// ---------- PKCE helpers ----------
function b64url(bytes: Uint8Array): string {
    let s = '';
    bytes.forEach((b) => (s += String.fromCharCode(b)));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const random = (n: number) => b64url(crypto.getRandomValues(new Uint8Array(n)));

async function challengeFor(verifier: string): Promise<{ challenge: string; method: 'S256' | 'plain' }> {
    // crypto.subtle exists only on secure origins (https, or localhost). On a plain-http address the
    // challenge falls back to "plain", which Keycloak accepts unless the client demands S256.
    if (window.crypto?.subtle) {
        const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
        return { challenge: b64url(new Uint8Array(digest)), method: 'S256' };
    }
    return { challenge: verifier, method: 'plain' };
}

/** Send the browser to the identity provider. `returnTo` is the app path to come back to. */
export async function signIn(returnTo: string = window.location.pathname + window.location.search) {
    const verifier = random(48);
    const state = random(16);
    const nonce = random(16);
    const { challenge, method } = await challengeFor(verifier);
    sessionStorage.setItem(PENDING, JSON.stringify({ verifier, state, nonce, returnTo }));
    const url = new URL(endpoint('auth'));
    url.search = new URLSearchParams({
        client_id: OIDC_CLIENT_ID,
        response_type: 'code',
        scope: 'openid profile',
        redirect_uri: redirectUri(),
        state,
        nonce,
        code_challenge: challenge,
        code_challenge_method: method
    }).toString();
    window.location.assign(url.toString());
}

async function tokenRequest(params: Record<string, string>): Promise<Tokens> {
    let response: Response;
    try {
        response = await fetch(endpoint('token'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ client_id: OIDC_CLIENT_ID, ...params })
        });
    } catch {
        throw new Error(`The Group Life sign-in server (${new URL(OIDC_ISSUER).host}) cannot be reached.`);
    }
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error_description || body.error || `Sign-in failed (${response.status}).`);
    const now = Date.now();
    return {
        accessToken: body.access_token,
        refreshToken: body.refresh_token,
        idToken: body.id_token,
        expiresAt: now + (Number(body.expires_in) || 300) * 1000,
        refreshExpiresAt: body.refresh_expires_in ? now + Number(body.refresh_expires_in) * 1000 : undefined
    };
}

/** Finish sign-in on the redirect page. Returns the path to go back to. */
export async function completeSignIn(query: Record<string, any>): Promise<string> {
    const pending = JSON.parse(sessionStorage.getItem(PENDING) || 'null');
    sessionStorage.removeItem(PENDING);
    if (query.error) throw new Error(query.error_description || query.error);
    if (!pending || !query.code) throw new Error('No sign-in was in progress in this tab. Start again.');
    if (query.state !== pending.state) throw new Error('The sign-in response did not match this tab’s request. Start again.');
    const tokens = await tokenRequest({ grant_type: 'authorization_code', code: String(query.code), redirect_uri: redirectUri(), code_verifier: pending.verifier });
    if (tokens.idToken && decodeJwt(tokens.idToken).nonce !== pending.nonce) throw new Error('The sign-in response failed its check. Start again.');
    save(tokens);
    glAuth.error = '';
    return pending.returnTo || '/grouplife';
}

let refreshing: Promise<boolean> | null = null;

/** Renew the access token silently. Resolves false when the user has to sign in again. */
export function renew(): Promise<boolean> {
    const t = glAuth.tokens;
    if (!t?.refreshToken) return Promise.resolve(false);
    if (refreshing) return refreshing;
    const pending: Promise<boolean> = tokenRequest({ grant_type: 'refresh_token', refresh_token: t.refreshToken })
        .then((n) => {
            save({ ...n, idToken: n.idToken || t.idToken, refreshToken: n.refreshToken || t.refreshToken });
            return true;
        })
        .catch(() => {
            save(null);
            return false;
        })
        .finally(() => {
            refreshing = null;
        });
    refreshing = pending;
    return pending;
}

/** A valid access token, renewed first when it is about to expire; undefined when signed out. */
export async function accessToken(): Promise<string | undefined> {
    const t = glAuth.tokens;
    if (!t) return undefined;
    if (t.expiresAt - Date.now() < 30_000 && !(await renew())) return undefined;
    return glAuth.tokens?.accessToken;
}

/** Forget the session here and end it at the identity provider. */
export function signOut() {
    const idToken = glAuth.tokens?.idToken;
    save(null);
    const url = new URL(endpoint('logout'));
    url.search = new URLSearchParams({
        client_id: OIDC_CLIENT_ID,
        post_logout_redirect_uri: `${window.location.origin}/grouplife`,
        ...(idToken ? { id_token_hint: idToken } : {})
    }).toString();
    window.location.assign(url.toString());
}

/** Drop the local session only, for example after the API refused the token. */
export function forgetSession(message = '') {
    save(null);
    glAuth.error = message;
}

/** Whether the token carries the audience the API expects. */
export const audienceOk = computed(() => {
    if (!GL_KEYCLOAK) return true;
    const aud = glClaims.value.aud;
    if (aud === undefined) return true;
    return (Array.isArray(aud) ? aud : [aud]).includes(OIDC_AUDIENCE);
});
