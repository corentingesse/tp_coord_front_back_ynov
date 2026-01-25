'use client';

/**
 * Retrieves the authentication token from localStorage
 * @returns The JWT token string or null if not found
 */
export function getAuthToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return localStorage.getItem('auth_token');
}

/**
 * Sets the authentication token in localStorage
 * @param token The JWT token to store
 */
export function setAuthToken(token: string): void {
  if (typeof window === 'undefined') {
    return;
  }
  localStorage.setItem('auth_token', token);
}

/**
 * Removes the authentication token from localStorage
 */
export function removeAuthToken(): void {
  if (typeof window === 'undefined') {
    return;
  }
  localStorage.removeItem('auth_token');
}

/**
 * Checks if the user is authenticated
 * @returns true if a token exists, false otherwise
 */
export function isAuthenticated(): boolean {
  return getAuthToken() !== null;
}
