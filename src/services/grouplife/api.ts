// Client for the Group Life Administration API (/grouplife/api/v1).
// Errors are RFC 9457 problem details; callers switch on `code`, and `detail` is safe to show to staff.
import { accessToken, renew, forgetSession } from './oidc';
import { GL_KEYCLOAK, GL_LOCAL } from './mode';
import { localSend } from './local';
import { useAuthStore } from '@/stores/sys-auth/authenticate';

export const GL_BASE: string = (import.meta.env.VITE_GROUPLIFE_API_URL || 'http://localhost:8080/grouplife/api/v1').replace(/\/$/, '');

export { ApiProblem } from './problem';
export type { FieldError } from './problem';
import { ApiProblem } from './problem';

export type Paged<T> = { content: T[]; page: number; size: number; totalElements: number; totalPages: number };

type Query = Record<string, string | number | boolean | null | undefined | (string | number)[]>;

function appToken(): string | undefined {
    try {
        return useAuthStore().user?.token;
    } catch {
        return undefined;
    }
}

/** Thrown before any call when no one is signed in to Group Life in this tab. */
export const NOT_SIGNED_IN = 'not-signed-in';

export function buildUrl(path: string, query?: Query): string {
    const url = new URL(GL_BASE + path);
    Object.entries(query || {}).forEach(([key, value]: [string, Query[string]]) => {
        if (value === undefined || value === null || value === '') return;
        (Array.isArray(value) ? value : [value]).forEach((v) => url.searchParams.append(key, String(v)));
    });
    return url.toString();
}

async function send(method: string, path: string, opts: { query?: Query; body?: unknown; form?: FormData; raw?: boolean } = {}, retried = false): Promise<any> {
    // Built-in mode: the Group Life service runs inside this app.
    if (GL_LOCAL) return localSend(method, path, opts);

    const headers: Record<string, string> = { Accept: 'application/json, application/problem+json, text/csv' };
    // A server with its own sign-in (Keycloak) takes its token; otherwise send this app's login token.
    const t = GL_KEYCLOAK ? await accessToken() : appToken();
    if (!t && GL_KEYCLOAK) throw new ApiProblem(401, { code: NOT_SIGNED_IN, detail: 'Sign in to Group Life to continue.' });
    if (t) headers.Authorization = `Bearer ${t}`;
    let body: BodyInit | undefined;
    if (opts.form) body = opts.form;
    else if (opts.body !== undefined) {
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify(opts.body);
    }

    let response: Response;
    try {
        response = await fetch(buildUrl(path, opts.query), { method, headers, body });
    } catch {
        // In development, say exactly which address failed and where it is configured.
        const detail = import.meta.env.DEV
            ? `No Group Life API is answering at ${GL_BASE}. Start the Group Life service there, or set VITE_GROUPLIFE_API_URL in .env to its address and restart "npm run dev". (If the server is up, add ${window.location.origin} to grouplife.security.allowed-origins in its settings; the list is empty by default.)`
            : `Unable to reach the Group Life API (${new URL(GL_BASE).host}). Check the network or VPN and try again.`;
        throw new ApiProblem(0, { detail });
    }

    if (!response.ok) {
        const text = await response.text();
        let parsed: any = text;
        try {
            parsed = text ? JSON.parse(text) : {};
        } catch {
            /* plain text body */
        }
        if (response.status === 401) {
            // The guide: a 401 means the token is missing or expired. Renew it silently once and retry;
            // if that fails, drop the Group Life session so the page offers sign-in again.
            if (!GL_KEYCLOAK) throw new ApiProblem(401, { ...(typeof parsed === 'object' ? parsed : {}), detail: 'The Group Life API did not accept your login.' });
            if (!retried && (await renew())) return send(method, path, opts, true);
            const message = 'Your Group Life sign-in has expired or was not accepted. Sign in again.';
            forgetSession(message);
            throw new ApiProblem(401, { ...(typeof parsed === 'object' ? parsed : {}), code: NOT_SIGNED_IN, detail: message });
        }
        throw new ApiProblem(response.status, parsed);
    }

    if (opts.raw) return response;
    if (response.status === 204) return null;
    const text = await response.text();
    if (!text) return null;
    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

export const gl = {
    get: <T = any>(path: string, query?: Query): Promise<T> => send('GET', path, { query }),
    post: <T = any>(path: string, body?: unknown, query?: Query): Promise<T> => send('POST', path, { body: body ?? {}, query }),
    put: <T = any>(path: string, body?: unknown): Promise<T> => send('PUT', path, { body: body ?? {} }),
    del: <T = any>(path: string): Promise<T> => send('DELETE', path),
    upload: <T = any>(path: string, form: FormData): Promise<T> => send('POST', path, { form }),
    /** Fetch a CSV with the token and save it as a file. Nothing is written to storage or the console. */
    async download(path: string, fileName: string, query?: Query) {
        const response = (await send('GET', path, { query, raw: true })) as Response;
        const blob = await response.blob();
        const disposition = response.headers.get('Content-Disposition') || '';
        const name = /filename="?([^";]+)"?/.exec(disposition)?.[1] || fileName;
        const href = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = href;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(href), 1000);
    }
};

/** Short lists come back as plain arrays, long ones paged; read either. */
export function rowsOf<T = any>(data: T[] | Paged<T> | null | undefined): T[] {
    if (!data) return [];
    return Array.isArray(data) ? data : data.content || [];
}
