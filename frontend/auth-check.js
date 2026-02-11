/**
 * auth-check.js
 * Common utility for protecting routes in the frontend.
 * Checks for a valid JWT and matches the required role.
 */

async function checkAccess(requiredRole = null) {
    const token = localStorage.getItem('access_token');
    const loginPath = '/index.html';

    if (!token) {
        console.warn('No access token found. Redirecting to login.');
        window.location.href = loginPath;
        return;
    }

    try {
        const response = await fetch('/auth/verify-access', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Session expired or invalid');
        }

        const data = await response.json();

        // If we are on the login page but already have a valid session, redirect forward
        if (window.location.pathname.endsWith('index.html') && !window.location.pathname.includes('demo') && !window.location.pathname.includes('dashboard')) {
            // Already handled by specific page logic if needed, but usually we just allow it
        }

        // Role based check
        if (requiredRole && data.role !== requiredRole && data.role !== 'admin') {
            console.error(`Access denied. Required role: ${requiredRole}, User role: ${data.role}`);
            window.location.href = loginPath;
        }

        // Store latest user data
        localStorage.setItem('user', JSON.stringify({
            email: data.email,
            role: data.role
        }));

        return data;
    } catch (err) {
        console.error('Auth check failed:', err);
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
        window.location.href = loginPath;
    }
}

function logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    window.location.href = '/index.html';
}
