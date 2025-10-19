const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'FCKFSH API',
      version: '1.0.0',
      description: `API documentation for FCKFSH fashion platform.
      
FCKFSH is a Telegram-based fashion platform where users can create brands, participate in fashion shows, trade items, and build their fashion empire.`,
      contact: {
        name: 'API Support',
        email: 'support@fckfsh.app',
      },
      license: {
        name: 'Proprietary',
      },
    },
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Development server',
      },
      {
        url: 'https://api.fckfsh.app',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT token obtained from /api/auth/login',
        },
      },
      schemas: {
        // Common schemas
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Error message',
            },
            errors: {
              type: 'array',
              description: 'Array of validation errors',
              items: {
                type: 'object',
                properties: {
                  msg: { type: 'string' },
                  param: { type: 'string' },
                  location: { type: 'string' },
                },
              },
            },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer', description: 'User ID' },
            username: { type: 'string', description: 'Username (3-50 characters)' },
            telegramId: { type: 'integer', description: 'Telegram user ID' },
            balance: { type: 'number', description: 'User balance (coins)' },
            level: { type: 'integer', description: 'User level' },
            experience: { type: 'integer', description: 'Experience points' },
            referralCode: { type: 'string', description: 'Referral code' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        Brand: {
          type: 'object',
          properties: {
            id: { type: 'integer', description: 'Brand ID' },
            name: { type: 'string', description: 'Brand name (3-50 characters)' },
            description: { type: 'string', description: 'Brand description (max 500 characters)' },
            logoUrl: { type: 'string', description: 'Brand logo URL (S3)' },
            ownerId: { type: 'integer', description: 'Brand owner user ID' },
            memberCount: { type: 'integer', description: 'Number of members' },
            maxMembers: { type: 'integer', description: 'Maximum allowed members' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        Item: {
          type: 'object',
          properties: {
            id: { type: 'integer', description: 'Item ID' },
            name: { type: 'string', description: 'Item name' },
            description: { type: 'string', description: 'Item description' },
            category: {
              type: 'string',
              enum: ['clothing', 'accessory', 'shoes', 'other'],
              description: 'Item category',
            },
            rarity: {
              type: 'string',
              enum: ['common', 'uncommon', 'rare', 'epic', 'legendary'],
              description: 'Item rarity',
            },
            price: { type: 'number', description: 'Item price (coins)' },
            imageUrl: { type: 'string', description: 'Item image URL (S3)' },
            modelUrl: { type: 'string', description: '3D model URL (S3, GLB format)' },
            brandId: { type: 'integer', description: 'Brand ID (if branded item)' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Shop: {
          type: 'object',
          properties: {
            id: { type: 'integer', description: 'Shop listing ID' },
            itemId: { type: 'integer', description: 'Item ID' },
            price: { type: 'number', description: 'Listing price' },
            quantity: { type: 'integer', description: 'Available quantity' },
            available: { type: 'boolean', description: 'Is available for purchase' },
          },
        },
        Show: {
          type: 'object',
          properties: {
            id: { type: 'integer', description: 'Show ID' },
            name: { type: 'string', description: 'Show name (3-100 characters)' },
            description: { type: 'string', description: 'Show description (max 1000 characters)' },
            category: {
              type: 'string',
              enum: ['rookie', 'amateur', 'pro', 'elite', 'legendary'],
              description: 'Show category',
            },
            status: {
              type: 'string',
              enum: ['registration', 'active', 'voting', 'completed', 'abandoned'],
              description: 'Show status',
            },
            startDate: { type: 'string', format: 'date-time', description: 'Show start date' },
            endDate: { type: 'string', format: 'date-time', description: 'Show end date' },
            maxParticipants: { type: 'integer', description: 'Maximum participants' },
            participantCount: { type: 'integer', description: 'Current participant count' },
            ownerId: { type: 'integer', description: 'Show owner ID' },
            ownerType: { type: 'string', enum: ['user', 'brand'], description: 'Owner type' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        News: {
          type: 'object',
          properties: {
            id: { type: 'integer', description: 'News article ID' },
            title: { type: 'string', description: 'Article title' },
            content: { type: 'string', description: 'Article content' },
            imageUrl: { type: 'string', description: 'Article image URL (S3)' },
            authorId: { type: 'integer', description: 'Author user ID' },
            published: { type: 'boolean', description: 'Is published' },
            views: { type: 'integer', description: 'View count' },
            likes: { type: 'integer', description: 'Like count' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        File: {
          type: 'object',
          properties: {
            id: { type: 'integer', description: 'File metadata ID' },
            filename: { type: 'string', description: 'Original filename' },
            systemFilename: { type: 'string', description: 'System-generated filename' },
            s3Key: { type: 'string', description: 'S3 object key' },
            category: {
              type: 'string',
              enum: ['avatars', 'logos', 'news', 'items/images', 'items/models', 'shows'],
              description: 'File category',
            },
            mimeType: { type: 'string', description: 'File MIME type' },
            size: { type: 'integer', description: 'File size (bytes)' },
            uploadedBy: { type: 'integer', description: 'Uploader user ID' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Pagination: {
          type: 'object',
          properties: {
            page: { type: 'integer', description: 'Current page number' },
            limit: { type: 'integer', description: 'Items per page' },
            total: { type: 'integer', description: 'Total items' },
            totalPages: { type: 'integer', description: 'Total pages' },
          },
        },
      },
      responses: {
        UnauthorizedError: {
          description: 'Unauthorized - invalid or missing JWT token',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
              example: {
                error: 'Unauthorized',
              },
            },
          },
        },
        ForbiddenError: {
          description: 'Forbidden - insufficient permissions',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
              example: {
                error: 'Forbidden',
              },
            },
          },
        },
        NotFoundError: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
              example: {
                error: 'Resource not found',
              },
            },
          },
        },
        ValidationError: {
          description: 'Validation error - invalid input',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
              example: {
                errors: [
                  {
                    msg: 'Username must be 3-50 characters',
                    param: 'username',
                    location: 'body',
                  },
                ],
              },
            },
          },
        },
        RateLimitError: {
          description: 'Rate limit exceeded',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
              example: {
                error: 'Too many requests from this IP, please try again later.',
                retryAfter: 120,
              },
            },
          },
        },
        ServerError: {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
              example: {
                error: 'Internal server error',
              },
            },
          },
        },
      },
    },
    security: [],
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and authorization',
      },
      {
        name: 'Users',
        description: 'User profile and management',
      },
      {
        name: 'Brands',
        description: 'Brand creation and management',
      },
      {
        name: 'Shop',
        description: 'Item purchases and transactions',
      },
      {
        name: 'Shows',
        description: 'Fashion shows and competitions',
      },
      {
        name: 'Files',
        description: 'File upload and storage (S3)',
      },
      {
        name: 'News',
        description: 'News articles and updates',
      },
      {
        name: 'Items',
        description: 'Item catalog and inventory',
      },
      {
        name: 'Trading',
        description: 'Item trading and exchanges',
      },
      {
        name: 'Administration',
        description: 'Admin-only endpoints',
      },
    ],
  },
  apis: ['./modules/*/routes/*.js', './routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = { swaggerSpec };
