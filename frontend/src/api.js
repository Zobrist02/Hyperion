const TOKEN_KEY = 'hyperion.jwt';
const SESSION_KEYS = [
    TOKEN_KEY,
    'hyperion.userId',
    'hyperion.name',
    'hyperion.role'
];

export async function api(path, options = {}) {
    const headers = {
        Accept: 'application/json'
    };

    const token = localStorage.getItem(TOKEN_KEY);
    const isAuthenticatedRequest = Boolean(token && options.auth !== false);

    if (isAuthenticatedRequest) {
        headers.Authorization = 'Bearer ' + token;
    }

    if (options.body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(path, {
        method: options.method || 'GET',
        headers,
        body: options.body === undefined
            ? undefined
            : JSON.stringify(options.body)
    });

    if (!response.ok) {
        let message = 'Request failed (' + response.status + ')';

        const data = await response.json().catch(() => null);
        message = data?.error || data?.message || message;

        if (response.status === 401 && isAuthenticatedRequest) {
            SESSION_KEYS.forEach(key => localStorage.removeItem(key));
            window.dispatchEvent(new Event('hyperion:session-expired'));
        }

        throw new Error(message);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}