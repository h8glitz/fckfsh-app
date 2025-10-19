#!/usr/bin/env node
/**
 * Automated Swagger Endpoint Check
 * Verifies that Swagger UI is accessible and properly configured
 * 
 * Usage: node check-swagger-endpoint.js [port]
 * Default port: 5000
 */

const http = require('http');

const PORT = process.argv[2] || 5000;
const SWAGGER_PATH = '/api-docs';
const BASE_URL = `http://localhost:${PORT}`;

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
};

const log = {
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  warning: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  section: (msg) => console.log(`\n${colors.blue}══════ ${msg} ══════${colors.reset}\n`),
};

function makeRequest(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: PORT,
      path: path,
      method: 'GET',
      timeout: 5000,
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data,
        });
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    req.end();
  });
}

async function checkSwagger() {
  log.section('Swagger Endpoint Validation');

  // Check 1: Server is running
  log.info(`Checking server at ${BASE_URL}...`);
  try {
    const healthResponse = await makeRequest('/');
    if (healthResponse.statusCode === 200 || healthResponse.statusCode === 404) {
      log.success('Server is running');
    } else {
      log.error(`Unexpected server response: ${healthResponse.statusCode}`);
      process.exit(1);
    }
  } catch (error) {
    log.error(`Server is NOT running: ${error.message}`);
    log.info('\nTo start the server:');
    log.info('  cd backend');
    log.info('  npm start');
    log.info('\nThen run this script again.');
    process.exit(1);
  }

  // Check 2: Swagger UI endpoint exists
  log.info(`Checking Swagger UI at ${BASE_URL}${SWAGGER_PATH}...`);
  try {
    const swaggerResponse = await makeRequest(SWAGGER_PATH);
    
    if (swaggerResponse.statusCode === 200) {
      log.success('Swagger UI endpoint is accessible');
    } else if (swaggerResponse.statusCode === 301 || swaggerResponse.statusCode === 302) {
      log.success('Swagger UI endpoint redirects (OK)');
    } else {
      log.error(`Swagger UI returned status: ${swaggerResponse.statusCode}`);
      process.exit(1);
    }
  } catch (error) {
    log.error(`Cannot access Swagger UI: ${error.message}`);
    process.exit(1);
  }

  // Check 3: Swagger JSON spec endpoint
  log.info('Checking OpenAPI spec...');
  try {
    const specResponse = await makeRequest('/api-docs/swagger.json');
    
    if (specResponse.statusCode === 200) {
      log.success('OpenAPI spec is available');
      
      try {
        const spec = JSON.parse(specResponse.body);
        
        // Validate spec structure
        if (spec.openapi && spec.info && spec.paths) {
          log.success('OpenAPI spec is valid JSON');
          
          // Count endpoints
          const pathCount = Object.keys(spec.paths).length;
          let endpointCount = 0;
          
          Object.values(spec.paths).forEach(methods => {
            endpointCount += Object.keys(methods).length;
          });
          
          log.success(`Found ${pathCount} paths with ${endpointCount} endpoints`);
          
          // Check for common endpoints
          const hasAuth = spec.paths['/api/auth/login'] || spec.paths['/api/auth/register'];
          const hasUsers = spec.paths['/api/users'] || spec.paths['/api/user'];
          const hasBrands = spec.paths['/api/brands'];
          
          if (hasAuth) log.success('Auth endpoints documented');
          else log.warning('Auth endpoints not found in spec');
          
          if (hasUsers) log.success('User endpoints documented');
          else log.warning('User endpoints not found in spec');
          
          if (hasBrands) log.success('Brand endpoints documented');
          else log.warning('Brand endpoints not found in spec');
          
          // Check for schemas
          if (spec.components && spec.components.schemas) {
            const schemaCount = Object.keys(spec.components.schemas).length;
            log.success(`Found ${schemaCount} schemas defined`);
          } else {
            log.warning('No schemas found in spec');
          }
          
        } else {
          log.error('OpenAPI spec is missing required fields (openapi, info, paths)');
          process.exit(1);
        }
      } catch (parseError) {
        log.error('OpenAPI spec is not valid JSON');
        process.exit(1);
      }
    } else {
      log.error(`OpenAPI spec returned status: ${specResponse.statusCode}`);
      process.exit(1);
    }
  } catch (error) {
    log.error(`Cannot access OpenAPI spec: ${error.message}`);
    process.exit(1);
  }

  // Summary
  log.section('Validation Summary');
  log.success('✓ ALL SWAGGER CHECKS PASSED!');
  log.info('\nSwagger UI is accessible at:');
  log.info(`  ${colors.blue}${BASE_URL}${SWAGGER_PATH}${colors.reset}`);
  log.info('\nNext steps:');
  log.info('  1. Open the URL above in your browser');
  log.info('  2. Verify the UI renders correctly');
  log.info('  3. Test "Try it out" functionality on sample endpoints');
  log.info('  4. Verify all your modules are documented');
  
  process.exit(0);
}

// Run the check
checkSwagger().catch((error) => {
  log.error(`Unexpected error: ${error.message}`);
  process.exit(1);
});

