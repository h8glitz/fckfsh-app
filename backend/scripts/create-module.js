#!/usr/bin/env node

/**
 * Module Structure Template Generator
 * 
 * Creates a new module with standard directory structure and boilerplate files.
 * 
 * Usage:
 *   node scripts/create-module.js <module-name>
 * 
 * Example:
 *   node scripts/create-module.js payments
 */

const fs = require('fs');
const path = require('path');

const moduleName = process.argv[2];

if (!moduleName) {
  console.error('Error: Module name is required');
  console.log('Usage: node scripts/create-module.js <module-name>');
  process.exit(1);
}

// Convert module name to proper cases
const pascalCase = moduleName.charAt(0).toUpperCase() + moduleName.slice(1);
const camelCase = moduleName.charAt(0).toLowerCase() + moduleName.slice(1);

const modulePath = path.join(__dirname, '..', 'modules', moduleName);

// Check if module already exists
if (fs.existsSync(modulePath)) {
  console.error(`Error: Module "${moduleName}" already exists at ${modulePath}`);
  process.exit(1);
}

console.log(`Creating module: ${moduleName}`);
console.log(`Location: ${modulePath}`);

// Create directory structure
const directories = [
  modulePath,
  path.join(modulePath, 'controllers'),
  path.join(modulePath, 'services'),
  path.join(modulePath, 'routes'),
  path.join(modulePath, 'validation'),
  path.join(modulePath, 'tests'),
];

directories.forEach(dir => {
  fs.mkdirSync(dir, { recursive: true });
  console.log(`✓ Created ${dir}`);
});

// Generate files

// 1. index.js (Public Interface)
const indexContent = `/**
 * ${pascalCase} Module
 * 
 * Public interface for the ${moduleName} module.
 * Only functions exported here are accessible to other modules.
 */

module.exports = {
  // Public API - export service functions other modules need
  // Example: get${pascalCase}: require('./services/${camelCase}Service').get${pascalCase},
  
  // Routes for server.js registration
  routes: require('./routes/${camelCase}Routes'),
};
`;

fs.writeFileSync(path.join(modulePath, 'index.js'), indexContent);
console.log('✓ Created index.js');

// 2. Controller
const controllerContent = `/**
 * ${pascalCase} Controller
 * 
 * Handles HTTP requests/responses for ${moduleName} domain.
 * Thin layer - delegates to services for business logic.
 */

const ${camelCase}Service = require('../services/${camelCase}Service');
const { AppError } = require('../../shared').utils;

/**
 * Get all ${moduleName}
 */
async function getAll(req, res, next) {
  try {
    const items = await ${camelCase}Service.getAll();
    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
}

/**
 * Get ${moduleName} by ID
 */
async function getById(req, res, next) {
  try {
    const { id } = req.params;
    const item = await ${camelCase}Service.getById(id);
    
    if (!item) {
      throw new AppError('${pascalCase} not found', 404);
    }
    
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
}

/**
 * Create new ${moduleName}
 */
async function create(req, res, next) {
  try {
    const data = req.body;
    const item = await ${camelCase}Service.create(data);
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
}

/**
 * Update ${moduleName}
 */
async function update(req, res, next) {
  try {
    const { id } = req.params;
    const data = req.body;
    const item = await ${camelCase}Service.update(id, data);
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete ${moduleName}
 */
async function remove(req, res, next) {
  try {
    const { id } = req.params;
    await ${camelCase}Service.remove(id);
    res.json({ success: true, message: '${pascalCase} deleted' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};
`;

fs.writeFileSync(
  path.join(modulePath, 'controllers', `${camelCase}Controller.js`),
  controllerContent,
);
console.log(`✓ Created controllers/${camelCase}Controller.js`);

// 3. Service
const serviceContent = `/**
 * ${pascalCase} Service
 * 
 * Business logic for ${moduleName} domain.
 */

const { ${pascalCase} } = require('../../database'); // Assuming ${pascalCase} model exists
const { AppError } = require('../../shared').utils;

/**
 * Get all ${moduleName}
 */
async function getAll() {
  return await ${pascalCase}.findAll();
}

/**
 * Get ${moduleName} by ID
 */
async function getById(id) {
  return await ${pascalCase}.findByPk(id);
}

/**
 * Create new ${moduleName}
 */
async function create(data) {
  // Add validation logic here
  return await ${pascalCase}.create(data);
}

/**
 * Update ${moduleName}
 */
async function update(id, data) {
  const item = await ${pascalCase}.findByPk(id);
  
  if (!item) {
    throw new AppError('${pascalCase} not found', 404);
  }
  
  return await item.update(data);
}

/**
 * Delete ${moduleName}
 */
async function remove(id) {
  const item = await ${pascalCase}.findByPk(id);
  
  if (!item) {
    throw new AppError('${pascalCase} not found', 404);
  }
  
  return await item.destroy();
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};
`;

fs.writeFileSync(
  path.join(modulePath, 'services', `${camelCase}Service.js`),
  serviceContent,
);
console.log(`✓ Created services/${camelCase}Service.js`);

// 4. Routes
const routesContent = `/**
 * ${pascalCase} Routes
 * 
 * Express routes for ${moduleName} endpoints.
 */

const express = require('express');
const router = express.Router();
const ${camelCase}Controller = require('../controllers/${camelCase}Controller');
const { authMiddleware } = require('../../shared').middleware;

// Example routes - customize as needed

/**
 * GET /api/${moduleName}
 * Get all ${moduleName}
 */
router.get('/', authMiddleware, ${camelCase}Controller.getAll);

/**
 * GET /api/${moduleName}/:id
 * Get ${moduleName} by ID
 */
router.get('/:id', authMiddleware, ${camelCase}Controller.getById);

/**
 * POST /api/${moduleName}
 * Create new ${moduleName}
 */
router.post('/', authMiddleware, ${camelCase}Controller.create);

/**
 * PUT /api/${moduleName}/:id
 * Update ${moduleName}
 */
router.put('/:id', authMiddleware, ${camelCase}Controller.update);

/**
 * DELETE /api/${moduleName}/:id
 * Delete ${moduleName}
 */
router.delete('/:id', authMiddleware, ${camelCase}Controller.remove);

module.exports = router;
`;

fs.writeFileSync(
  path.join(modulePath, 'routes', `${camelCase}Routes.js`),
  routesContent,
);
console.log(`✓ Created routes/${camelCase}Routes.js`);

// 5. Validation (placeholder)
const validationContent = `/**
 * ${pascalCase} Validation
 * 
 * Input validation middleware for ${moduleName} endpoints.
 */

/**
 * Validate create ${moduleName} request
 */
function validateCreate(req, res, next) {
  const { /* add required fields */ } = req.body;
  
  // Add validation logic
  
  next();
}

/**
 * Validate update ${moduleName} request
 */
function validateUpdate(req, res, next) {
  const { /* add fields */ } = req.body;
  
  // Add validation logic
  
  next();
}

module.exports = {
  validateCreate,
  validateUpdate,
};
`;

fs.writeFileSync(
  path.join(modulePath, 'validation', `${camelCase}Validation.js`),
  validationContent,
);
console.log(`✓ Created validation/${camelCase}Validation.js`);

// 6. Test file
const testContent = `/**
 * ${pascalCase} Integration Tests
 */

const request = require('supertest');
const app = require('../../server');

describe('${pascalCase} API', () => {
  describe('GET /api/${moduleName}', () => {
    it('should return all ${moduleName}', async () => {
      const response = await request(app)
        .get('/api/${moduleName}')
        .set('Authorization', 'Bearer <test-token>');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });
  
  describe('GET /api/${moduleName}/:id', () => {
    it('should return ${moduleName} by ID', async () => {
      // Add test implementation
    });
  });
  
  describe('POST /api/${moduleName}', () => {
    it('should create new ${moduleName}', async () => {
      // Add test implementation
    });
  });
  
  // Add more tests as needed
});
`;

fs.writeFileSync(
  path.join(modulePath, 'tests', `${camelCase}.integration.test.js`),
  testContent,
);
console.log(`✓ Created tests/${camelCase}.integration.test.js`);

// 7. README.md
const readmeContent = `# ${pascalCase} Module

## Purpose

[Describe the purpose of this module]

## Dependencies

**Database Models**:
- \`${pascalCase}\` - [Description]

**Other Modules**:
- \`database\` - Data access
- \`shared\` - Middleware, utilities
- [Add other module dependencies]

## Public API

\`\`\`javascript
const ${moduleName}Module = require('./modules/${moduleName}');

// Service functions
// ${moduleName}Module.get${pascalCase}(id)

// Routes
app.use('/api/${moduleName}', ${moduleName}Module.routes);
\`\`\`

## Internal Structure

\`\`\`
${moduleName}/
├── controllers/         # HTTP request handlers
│   └── ${camelCase}Controller.js
├── services/            # Business logic
│   └── ${camelCase}Service.js
├── routes/              # Express routes
│   └── ${camelCase}Routes.js
├── validation/          # Input validation
│   └── ${camelCase}Validation.js
├── tests/               # Module tests
│   └── ${camelCase}.integration.test.js
├── index.js             # Public interface
└── README.md            # This file
\`\`\`

## Endpoints

- \`GET /api/${moduleName}\` - Get all ${moduleName}
- \`GET /api/${moduleName}/:id\` - Get ${moduleName} by ID
- \`POST /api/${moduleName}\` - Create new ${moduleName}
- \`PUT /api/${moduleName}/:id\` - Update ${moduleName}
- \`DELETE /api/${moduleName}/:id\` - Delete ${moduleName}

## Usage Examples

\`\`\`javascript
// Get ${moduleName}
const response = await fetch('/api/${moduleName}', {
  headers: { 'Authorization': 'Bearer <token>' }
});
const ${moduleName} = await response.json();

// Create ${moduleName}
const response = await fetch('/api/${moduleName}', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer <token>',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ /* data */ })
});
\`\`\`

## Testing

\`\`\`bash
# Run module tests
npm test -- ${moduleName}
\`\`\`

## Notes

[Add any additional notes, gotchas, or important information]

---

**Created**: ${new Date().toISOString().split('T')[0]}  
**Module Version**: 1.0.0
`;

fs.writeFileSync(path.join(modulePath, 'README.md'), readmeContent);
console.log('✓ Created README.md');

// Success message
console.log('');
console.log('✅ Module created successfully!');
console.log('');
console.log('Next steps:');
console.log('1. Update service functions in services/${camelCase}Service.js');
console.log('2. Customize routes in routes/${camelCase}Routes.js');
console.log('3. Add validation logic in validation/${camelCase}Validation.js');
console.log('4. Update README.md with module details');
console.log('5. Register module in server.js:');
console.log('');
console.log('   const ${moduleName}Module = require(\'./modules/${moduleName}\');');
console.log('   app.use(\'/api/${moduleName}\', ${moduleName}Module.routes);');
console.log('');
console.log('6. Write tests in tests/${camelCase}.integration.test.js');

