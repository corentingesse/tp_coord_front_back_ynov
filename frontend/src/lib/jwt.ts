'use client';

/**
 * Decodes a JWT token without verification
 * @param token The JWT token string
 * @returns The decoded payload or null if invalid
 */
function decodeJWT(token: string): any | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }
    
    // Decode the payload (second part)
    const payload = parts[1];
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decoded);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
}

/**
 * Extracts the user ID from the JWT token stored in localStorage
 * @returns The user ID as a string or null if not found
 */
export function getUserIdFromToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  
  const token = localStorage.getItem('auth_token');
  if (!token) {
    return null;
  }
  
  const decoded = decodeJWT(token);
  if (!decoded) {
    return null;
  }
  
  // JWT typically has 'sub' (subject) or 'user_id' or 'id' field
  // Adjust based on your backend JWT structure
  return decoded.sub || decoded.user_id || decoded.id || decoded.userId || null;
}

/**
 * Gets the full decoded JWT payload
 * @returns The decoded payload or null if invalid
 */
export function getTokenPayload(): any | null {
  if (typeof window === 'undefined') {
    return null;
  }
  
  const token = localStorage.getItem('auth_token');
  if (!token) {
    return null;
  }
  
  return decodeJWT(token);
}
