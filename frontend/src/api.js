const TOKEN_KEY = 'hyperion.jwt';
const SESSION_KEYS = [
    TOKEN_KEY,
    'hyperion.userId',
    'hyperion.name',
    'hyperion.role'
];

let refreshInFlight = null;

async function request(path, options, token) {
    const headers = {
        Accept: 'application/json'
    };

    if (token && options.auth !== false) {
        headers.Authorization = 'Bearer ' + token;
    }

    if (options.body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    return fetch(path, {
        method: options.method || 'GET',
        headers,
        credentials: 'include',
        body: options.body === undefined
            ? undefined
            : JSON.stringify(options.body)
    });
}

async function errorMessage(response) {
    const data = await response.json().catch(() => null);
    return data?.error || data?.message || 'Request failed (' + response.status + ')';
}

async function refreshAccessToken() {
    if (!refreshInFlight) {
        refreshInFlight = (async () => {
            const response = await fetch('/auth/refresh', {
                method: 'POST',
                headers: { Accept: 'application/json' },
                credentials: 'include'
            });

            if (!response.ok) {
                const error = new Error(await errorMessage(response));
                error.status = response.status;
                throw error;
            }

            const data = await response.json();
            localStorage.setItem(TOKEN_KEY, data.jwt);
            return data.jwt;
        })();
    }

    try {
        return await refreshInFlight;
    } finally {
        refreshInFlight = null;
    }
}

function clearSession() {
    SESSION_KEYS.forEach(key => localStorage.removeItem(key));
    window.dispatchEvent(new Event('hyperion:session-expired'));
}

export async function api(path, options = {}) {
    const token = localStorage.getItem(TOKEN_KEY);
    const isAuthenticatedRequest = Boolean(token && options.auth !== false);

    let response = await request(path, options, token);

    if (response.status === 401 && isAuthenticatedRequest) {
        let refreshedToken;

        try {
            refreshedToken = await refreshAccessToken();
        } catch (error) {
            if (error.status === 401) {
                clearSession();
                throw new Error('Your session has expired. Please sign in again.', { cause: error });
            }

            throw error;
        }

        response = await request(path, options, refreshedToken);
    }

    if (!response.ok) {
        throw new Error(await errorMessage(response));
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}