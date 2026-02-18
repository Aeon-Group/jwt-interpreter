/**
 * JWT Decoder — Pure logic module, no DOM dependencies.
 */

const CLAIM_DESCRIPTIONS = {
  iss: 'Issuer — Who created and signed this token',
  sub: 'Subject — The user or entity this token represents',
  aud: 'Audience — The recipient(s) this token is intended for',
  exp: 'Expiration Time — When this token expires',
  nbf: 'Not Before — Token is not valid before this time',
  iat: 'Issued At — When this token was created',
  jti: 'JWT ID — Unique identifier for this token',
  typ: 'Type — The type of token',
  alg: 'Algorithm — The signing algorithm used',
  kid: 'Key ID — Identifier for the signing key',
  name: 'Full Name — The user\'s full name',
  email: 'Email — The user\'s email address',
  email_verified: 'Email Verified — Whether the email has been verified',
  picture: 'Picture — URL of the user\'s profile picture',
  given_name: 'Given Name — The user\'s first name',
  family_name: 'Family Name — The user\'s last name',
  locale: 'Locale — The user\'s locale/language preference',
  nonce: 'Nonce — A random value to prevent replay attacks',
  at_hash: 'Access Token Hash — Hash of the access token',
  azp: 'Authorized Party — The party to which the token was issued',
  scope: 'Scope — The permissions granted by this token',
  roles: 'Roles — The roles assigned to the user',
  permissions: 'Permissions — Specific permissions granted',
};

const ALGORITHM_DESCRIPTIONS = {
  HS256: 'HMAC using SHA-256 (symmetric)',
  HS384: 'HMAC using SHA-384 (symmetric)',
  HS512: 'HMAC using SHA-512 (symmetric)',
  RS256: 'RSASSA-PKCS1-v1_5 using SHA-256 (asymmetric)',
  RS384: 'RSASSA-PKCS1-v1_5 using SHA-384 (asymmetric)',
  RS512: 'RSASSA-PKCS1-v1_5 using SHA-512 (asymmetric)',
  ES256: 'ECDSA using P-256 and SHA-256 (asymmetric)',
  ES384: 'ECDSA using P-384 and SHA-384 (asymmetric)',
  ES512: 'ECDSA using P-521 and SHA-512 (asymmetric)',
  PS256: 'RSASSA-PSS using SHA-256 (asymmetric)',
  PS384: 'RSASSA-PSS using SHA-384 (asymmetric)',
  PS512: 'RSASSA-PSS using SHA-512 (asymmetric)',
  EdDSA: 'Edwards-curve Digital Signature Algorithm (asymmetric)',
  none: 'No digital signature or MAC (unsigned)',
};

/**
 * Decode a base64url string to a UTF-8 string.
 */
function base64urlDecode(str) {
  // Replace base64url chars with standard base64
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  // Pad with '=' to make length a multiple of 4
  const pad = base64.length % 4;
  if (pad) {
    base64 += '='.repeat(4 - pad);
  }
  try {
    const decoded = atob(base64);
    // Convert binary string to UTF-8
    return decodeURIComponent(
      decoded
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
  } catch (e) {
    throw new Error('Invalid base64url encoding');
  }
}

/**
 * Format a UNIX timestamp to a human-readable date string.
 */
function formatTimestamp(ts) {
  try {
    const date = new Date(ts * 1000);
    if (isNaN(date.getTime())) return String(ts);
    return date.toLocaleString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZoneName: 'short',
    });
  } catch {
    return String(ts);
  }
}

/**
 * Check if a value is a UNIX timestamp (reasonable range).
 */
function isTimestamp(key, value) {
  const timestampKeys = ['exp', 'iat', 'nbf', 'auth_time', 'updated_at'];
  return timestampKeys.includes(key) && typeof value === 'number' && value > 946684800 && value < 32503680000;
}

/**
 * Get human-readable description for a claim.
 */
function describeClaim(key, value) {
  const desc = CLAIM_DESCRIPTIONS[key];
  let formatted = typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value);

  if (isTimestamp(key, value)) {
    formatted = formatTimestamp(value);
  }

  return {
    key,
    value,
    formattedValue: formatted,
    description: desc || null,
    isTimestamp: isTimestamp(key, value),
  };
}

/**
 * Determine token validity status based on exp and nbf claims.
 */
function getTokenStatus(payload) {
  const now = Math.floor(Date.now() / 1000);

  if (payload.exp && typeof payload.exp === 'number') {
    if (now > payload.exp) {
      const ago = formatTimeDistance(now - payload.exp);
      return { status: 'expired', message: `Expired ${ago} ago`, emoji: '⚠️' };
    }
  }

  if (payload.nbf && typeof payload.nbf === 'number') {
    if (now < payload.nbf) {
      const until = formatTimeDistance(payload.nbf - now);
      return { status: 'not-yet-valid', message: `Not valid for another ${until}`, emoji: '🚫' };
    }
  }

  if (payload.exp && typeof payload.exp === 'number') {
    const remaining = formatTimeDistance(payload.exp - now);
    return { status: 'valid', message: `Valid — expires in ${remaining}`, emoji: '✅' };
  }

  return { status: 'no-expiry', message: 'No expiration set', emoji: 'ℹ️' };
}

/**
 * Format a time distance in seconds to a human-readable string.
 */
function formatTimeDistance(seconds) {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  return `${days}d ${hours}h`;
}

/**
 * Describe the signing algorithm.
 */
function describeAlgorithm(alg) {
  return ALGORITHM_DESCRIPTIONS[alg] || `Unknown algorithm: ${alg}`;
}

/**
 * Main decode function. Returns a structured result object.
 */
function decodeJWT(token) {
  const result = {
    raw: token,
    header: null,
    payload: null,
    signature: null,
    headerJSON: null,
    payloadJSON: null,
    claims: [],
    status: null,
    algorithmDescription: null,
    errors: [],
    segments: { header: '', payload: '', signature: '' },
  };

  if (!token || typeof token !== 'string') {
    result.errors.push('Please paste a JWT token to decode');
    return result;
  }

  // Trim whitespace
  const trimmed = token.trim();

  // Split into parts
  const parts = trimmed.split('.');
  if (parts.length !== 3) {
    result.errors.push(
      `A JWT must have exactly 3 segments separated by dots (header.payload.signature). Found ${parts.length} segment${parts.length === 1 ? '' : 's'}.`
    );
    return result;
  }

  result.segments = {
    header: parts[0],
    payload: parts[1],
    signature: parts[2],
  };

  // Decode header
  try {
    const headerStr = base64urlDecode(parts[0]);
    result.header = JSON.parse(headerStr);
    result.headerJSON = JSON.stringify(result.header, null, 2);
  } catch (e) {
    result.errors.push(`Header decode failed: ${e.message}`);
  }

  // Decode payload
  try {
    const payloadStr = base64urlDecode(parts[1]);
    result.payload = JSON.parse(payloadStr);
    result.payloadJSON = JSON.stringify(result.payload, null, 2);
  } catch (e) {
    result.errors.push(`Payload decode failed: ${e.message}`);
  }

  // Signature (keep as raw base64url)
  result.signature = parts[2];

  // Build claim descriptions
  if (result.payload) {
    for (const [key, value] of Object.entries(result.payload)) {
      result.claims.push(describeClaim(key, value));
    }
  }

  // Token status
  if (result.payload) {
    result.status = getTokenStatus(result.payload);
  }

  // Algorithm description
  if (result.header && result.header.alg) {
    result.algorithmDescription = describeAlgorithm(result.header.alg);
  }

  return result;
}

// Example JWT for demo purposes
const EXAMPLE_JWT =
  'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6InRlc3Qta2V5LTEyMyJ9.eyJpc3MiOiJodHRwczovL2F1dGguZXhhbXBsZS5jb20iLCJzdWIiOiJ1c2VyXzQyIiwiYXVkIjoibXktYXBwLnh5eiIsImV4cCI6MTgzOTM2MDAwMCwiaWF0IjoxNzM5MjAwMDAwLCJuYmYiOjE3MzkyMDAwMDAsImp0aSI6ImFiYzEyMy14eXotNzg5IiwibmFtZSI6IkFkYSBMb3ZlbGFjZSIsImVtYWlsIjoiYWRhQGV4YW1wbGUuY29tIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsInJvbGVzIjpbImFkbWluIiwiZWRpdG9yIl0sInBlcm1pc3Npb25zIjpbInJlYWQ6ZGF0YSIsIndyaXRlOmRhdGEiLCJkZWxldGU6ZGF0YSJdfQ.signature-placeholder';
