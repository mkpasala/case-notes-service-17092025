# JWT Authentication Guide

This service now uses proper JWT (JSON Web Token) authentication instead of the previous simulation approach.

## Quick Start

### 1. Set up environment variables
```bash
cp .env.example .env
# Edit .env and set a strong JWT_SECRET
```

### 2. Generate sample tokens for testing
```bash
npm run generate:samples
```

### 3. Test authentication
```bash
# Get a sample admin token
TOKEN=$(curl -s http://localhost:3000/api/auth/sample-tokens | jq -r '.tokens.admin')

# Use the token to access protected routes
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/notes
```

## Authentication Endpoints

### POST /api/auth/login
Generate a JWT token with custom payload.

**Request:**
```json
{
  "username": "user123",
  "tenantId": "tenant-001",
  "roles": ["admin"],
  "longLived": false
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": "1h",
  "user": {
    "username": "user123",
    "tenantId": "tenant-001",
    "roles": ["admin"]
  }
}
```

### GET /api/auth/sample-tokens
Get pre-generated tokens for different user roles.

**Response:**
```json
{
  "message": "Sample tokens for testing",
  "tokens": {
    "admin": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "case_worker": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "viewer": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "multi_role": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "usage": {
    "description": "Use these tokens in Authorization header",
    "format": "Bearer <token>",
    "example": "curl -H \"Authorization: Bearer <token>\" http://localhost:3000/api/notes"
  }
}
```

### POST /api/auth/verify
Verify a JWT token and get decoded payload.

**Request:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:**
```json
{
  "valid": true,
  "decoded": {
    "sub": "admin-user-001",
    "tenantId": "tenant-001",
    "roles": ["admin"],
    "iat": 1695367890,
    "exp": 1695371490,
    "iss": "case-notes-service",
    "aud": "case-notes-api"
  }
}
```

## Token Generation Scripts

### Generate specific tokens
```bash
# Generate admin token
npm run generate:token admin

# Generate case worker token for specific tenant/user
npm run generate:token case_worker tenant-002 worker-456

# Generate viewer token
npm run generate:token viewer
```

### Generate all sample tokens
```bash
npm run generate:samples
```

## Using Tokens

### In HTTP Headers
```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" http://localhost:3000/api/notes
```

### In code
```javascript
fetch('/api/notes', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
```

## User Roles

- **admin**: Full access to all resources across all tenants
- **case_worker**: Access to participants they're assigned to within their tenant
- **viewer**: Read-only access to resources within their tenant

## Token Structure

JWT tokens contain the following payload:
```json
{
  "sub": "user-id",           // User identifier
  "tenantId": "tenant-001",   // Tenant identifier for multi-tenancy
  "roles": ["admin"],         // Array of user roles
  "iat": 1695367890,          // Issued at timestamp
  "exp": 1695371490,          // Expiration timestamp
  "iss": "case-notes-service", // Issuer
  "aud": "case-notes-api"     // Audience
}
```

## Security Notes

1. **JWT_SECRET**: Always use a strong, random secret in production
2. **Token Expiration**: Default tokens expire in 1 hour
3. **HTTPS**: Always use HTTPS in production
4. **Token Storage**: Store tokens securely on the client side
5. **Validation**: All protected routes validate token signature, expiration, and payload structure

## Migration from Simulation Auth

The service has been migrated from simulation-based JWT authentication to proper JWT validation:

- **Before**: Base64-encoded JSON payloads
- **After**: Cryptographically signed JWT tokens with expiration

### Breaking Changes
- Authorization headers must now contain valid signed JWT tokens
- Tokens have expiration times
- Invalid or expired tokens return 401 Unauthorized
- Token structure includes standard JWT claims (iat, exp, iss, aud)

### Compatibility
- The user payload structure remains the same (sub, tenantId, roles)
- All existing authorization logic continues to work
- Route protection and role-based access control unchanged
