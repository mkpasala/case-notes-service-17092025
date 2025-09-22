#!/usr/bin/env node

/**
 * Simple CLI utility to generate JWT tokens for development/testing
 * Usage: ts-node scripts/generateToken.ts [role] [tenantId] [userId]
 */

import { generateToken, generateLongLivedToken, sampleTokens } from '../src/utils/jwtUtils';
import { Role } from '../src/types';

const args = process.argv.slice(2);

if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
  console.log(`
JWT Token Generator for Case Notes Service

Usage: 
  ts-node scripts/generateToken.ts [options]
  ts-node scripts/generateToken.ts <role> [tenantId] [userId]

Options:
  --samples, -s    Generate sample tokens for all roles
  --help, -h       Show this help message

Examples:
  ts-node scripts/generateToken.ts admin                           # Generate admin token
  ts-node scripts/generateToken.ts case_worker tenant-001 user-123 # Generate specific token
  ts-node scripts/generateToken.ts --samples                       # Generate all sample tokens
`);
  process.exit(0);
}

if (args[0] === '--samples' || args[0] === '-s') {
  console.log('Sample JWT Tokens:');
  console.log('================');
  
  const tokens = {
    admin: sampleTokens.admin(),
    case_worker: sampleTokens.caseWorker(),
    viewer: sampleTokens.viewer(),
    multi_role: sampleTokens.multiRole()
  };

  Object.entries(tokens).forEach(([role, token]) => {
    console.log(`\n${role.toUpperCase()}:`);
    console.log(`Bearer ${token}`);
    console.log(`\nCurl example:`);
    console.log(`curl -H "Authorization: Bearer ${token}" http://localhost:3000/api/notes\n`);
  });
  
  process.exit(0);
}

const role = args[0] as Role;
const tenantId = args[1] || 'tenant-001';
const userId = args[2] || `${role}-user-001`;

const validRoles: Role[] = ['admin', 'case_worker', 'viewer'];

if (!validRoles.includes(role)) {
  console.error(`Error: Invalid role "${role}". Valid roles are: ${validRoles.join(', ')}`);
  process.exit(1);
}

try {
  const token = generateLongLivedToken({
    sub: userId,
    tenantId: tenantId,
    roles: [role]
  });

  console.log(`JWT Token Generated Successfully:`);
  console.log(`================================`);
  console.log(`Role: ${role}`);
  console.log(`User ID: ${userId}`);
  console.log(`Tenant ID: ${tenantId}`);
  console.log(`Token: ${token}`);
  console.log(`\nAuthorization Header:`);
  console.log(`Bearer ${token}`);
  console.log(`\nCurl example:`);
  console.log(`curl -H "Authorization: Bearer ${token}" http://localhost:3000/api/notes`);
  
} catch (error) {
  console.error('Error generating token:', error);
  process.exit(1);
}
