//import { useAuthStore } from '@/stores/auth';
import { useAuthStore } from '@/stores/sys-auth/authenticate';

export const fetchWrapper = {
    get: request('GET'),
    post: request('POST'),
    put: request('PUT'),
    delete: request('DELETE')
};

function request(method: string) {
    return (url: any, body?: any) => {
        const requestOptions: any = {
            method,
            //headers: {"Access-Control-Allow-Origin": "*", "Accept": "*/*", "Access-Control-Allow-Credentials": "*", "Access-Control-Allow-Headers": "Origin, X-Requested-With, Content-Type, Accept",  "Access-Control-Allow-Methods": "Origin, X-Requested-With, Content-Type, Accept", "Content-Type": "application/json"}
            headers: authHeader(url)
        };
        if (body) {
            requestOptions.headers['Content-Type'] = 'application/json';
            requestOptions.body = JSON.stringify(body);
        }
        return fetch(url, requestOptions)
            .then(handleResponse)
            .catch((error: unknown) => Promise.reject(normalizeFetchError(error, url)));
    };
}

// helper functions

function authHeader(url: any) {
    // return auth header with jwt if user is logged in and request is to the api url
    const { user } = useAuthStore();
    const isLoggedIn = !!user?.token;
    const isApiUrl = typeof url === 'string' && url.startsWith(import.meta.env.VITE_API_URL);
    // Sign-in and password calls must not carry an old token. The server
    // rejects a bad or expired JWT before it reads the new credentials.
    const isAuthCall = typeof url === 'string' && url.includes('/auth/');
    if (isLoggedIn && isApiUrl && !isAuthCall) {
        return { Authorization: `Bearer ${user.token}` };
    } else {
        return {};
    }
}

function handleResponse(response: any) {
    return response.text().then((text: string) => {
        let data: any;

        try {
            data = text ? JSON.parse(text) : null;
        } catch (e) {
            data = text; // fallback to raw text if not JSON
        }

        if (!response.ok) {
            const { user, logout } = useAuthStore();
            if ([401, 403].includes(response.status) && user) {
                logout();
            }

            // Extract meaningful error message
            const error = typeof data === 'string'
                ? data
                : data?.message || response.statusText;

            return Promise.reject(error);
        }

        return data;
    });
}

function normalizeFetchError(error: unknown, url: string): string {
    const host = extractHost(url);

    if (typeof error === 'string') {
        return error;
    }

    if (error instanceof TypeError) {
        return `Unable to reach ${host}. Please check network/VPN/SSL and try again.`;
    }

    const maybeMessage = (error as { message?: string })?.message;
    if (maybeMessage) {
        return maybeMessage;
    }

    return 'An unexpected error occurred. Please try again.';
}

function extractHost(url: string): string {
    try {
        return new URL(url).host;
    } catch (_error) {
        return 'the server';
    }
}
