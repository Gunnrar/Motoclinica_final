<?php
/**
 * MotoClinica - Authentication & Role Guard Functions
 * 
 * Manages user session state and enforces authentication/authorization boundaries.
 */

declare(strict_types=1);

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

/**
 * Checks whether the current visitor is authenticated.
 *
 * @return bool
 */
function isAuthenticated(): bool
{
    return !empty($_SESSION['user_id']);
}

/**
 * Checks whether the current authenticated user has the 'admin' role.
 *
 * @return bool
 */
function isAdmin(): bool
{
    return isAuthenticated() && isset($_SESSION['role']) && $_SESSION['role'] === 'admin';
}

/**
 * Gets the current logged-in user ID.
 *
 * @return int|null
 */
function getCurrentUserId(): ?int
{
    return isset($_SESSION['user_id']) ? (int)$_SESSION['user_id'] : null;
}

/**
 * Gets the current logged-in user role.
 *
 * @return string|null
 */
function getCurrentUserRole(): ?string
{
    return $_SESSION['role'] ?? null;
}

/**
 * Enforces authentication. Redirects to login page if user is not logged in.
 *
 * @param string $redirectUrl
 * @return void
 */
function require_login(string $redirectUrl = '/auth/login.php'): void
{
    if (!isAuthenticated()) {
        require_once __DIR__ . '/helpers.php';
        setFlashMessage('error', 'You must log in to access this page.');
        header('Location: ' . $redirectUrl);
        exit;
    }
}

/**
 * Enforces administrator role. Aborts or redirects if not an admin.
 *
 * @param string $redirectUrl
 * @return void
 */
function require_admin(string $redirectUrl = '/index.php'): void
{
    require_login();
    if (!isAdmin()) {
        require_once __DIR__ . '/helpers.php';
        setFlashMessage('error', 'Access denied. Administrator privileges required.');
        header('Location: ' . $redirectUrl);
        exit;
    }
}
