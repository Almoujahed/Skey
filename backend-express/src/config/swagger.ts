import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';

const API_PREFIX = process.env.API_PREFIX || '/api/v1';

const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'SKEY STORE API',
    description: 'Demo API for consultant testing. Current data is served from the local Skey Store database; Real Skey Schema integration is not enabled.',
    version: '1.0.0',
    contact: {
      name: 'SKEY STORE Support',
      email: 'support@skeystore.com',
    },
  },
  servers: [
    {
      url: `${API_PREFIX}`,
      description: 'Demo API server',
    },
  ],
  tags: [
    { name: 'Auth', description: 'Authentication endpoints' },
    { name: 'Categories', description: 'Category endpoints' },
    { name: 'Groups', description: 'Group endpoints — a group is a top-level category (no parent) in the store catalog' },
    { name: 'Products', description: 'Product endpoints' },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', example: 'admin@skeystore.com' },
          password: { type: 'string', example: 'admin123' },
        },
      },
      LoginResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          data: {
            type: 'object',
            properties: {
              user: { type: 'object' },
              token: { type: 'string' },
              refreshToken: { type: 'string' },
            },
          },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: {
            type: 'object',
            properties: {
              code: { type: 'string' },
              message: { type: 'string' },
            },
          },
        },
      },
    },
  },
  paths: {
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login and obtain JWT access token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/LoginResponse' },
              },
            },
          },
          '401': {
            description: 'Invalid credentials',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get current authenticated user',
        security: [{ BearerAuth: [] }],
        responses: {
          '200': { description: 'Current user' },
          '401': { description: 'Missing or invalid token' },
        },
      },
    },
    '/categories': {
      get: {
        tags: ['Categories'],
        summary: 'Get all categories',
        responses: {
          '200': { description: 'List of categories (store database; Skey ERP integration not enabled)' },
        },
      },
    },
    '/product-categories': {
      get: {
        tags: ['Categories'],
        summary: 'Get active product categories',
        responses: {
          '200': { description: 'List of active categories (store database; Skey ERP integration not enabled)' },
        },
      },
    },
    '/categories/{id}': {
      get: {
        tags: ['Categories'],
        summary: 'Get a category by its real identifier (UUID)',
        description:
          'UUID-shaped identifiers are matched by id; non-UUID values fall through to the slug route. Serves store database data.',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '200': { description: 'Category details' },
          '404': { description: 'Category not found' },
        },
      },
    },
    '/categories/{id}/products': {
      get: {
        tags: ['Categories'],
        summary: 'Get products of a category (paginated)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          { name: 'page', in: 'query', schema: { type: 'integer', example: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', example: 24 } },
        ],
        responses: {
          '200': { description: 'Paginated product list with meta' },
          '404': { description: 'Category not found' },
        },
      },
    },
    '/groups': {
      get: {
        tags: ['Groups'],
        summary: 'Get all groups (top-level categories)',
        description:
          'Store-local definition: a group is a category with no parent. Data comes from the store database; Skey ERP integration is not enabled.',
        responses: {
          '200': { description: 'List of groups' },
        },
      },
    },
    '/groups/{id}/categories': {
      get: {
        tags: ['Groups'],
        summary: 'Get child categories of a group',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '200': { description: 'List of child categories (may be empty)' },
          '404': { description: 'Group not found' },
        },
      },
    },
    '/groups/{id}/products': {
      get: {
        tags: ['Groups'],
        summary: 'Get products of a group and its child categories (paginated)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          { name: 'page', in: 'query', schema: { type: 'integer', example: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', example: 24 } },
        ],
        responses: {
          '200': { description: 'Paginated product list with meta' },
          '404': { description: 'Group not found' },
        },
      },
    },
    '/products': {
      get: {
        tags: ['Products'],
        summary: 'Get products list',
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
          { name: 'category', in: 'query', schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'List of products' },
          '401': { description: 'Unauthorized' },
        },
      },
      post: {
        tags: ['Products'],
        summary: 'Create a new product (Admin)',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['sku', 'name', 'categoryId', 'basePrice', 'unit'],
                properties: {
                  sku: { type: 'string', example: 'SKU-NEW-001' },
                  name: { type: 'string', example: 'Fresh Organic Milk 1L' },
                  categoryId: { type: 'string', format: 'uuid' },
                  basePrice: { type: 'number', example: 12.5 },
                  unit: { type: 'string', example: 'liter' },
                  slug: { type: 'string' },
                  barcode: { type: 'string' },
                  nameAr: { type: 'string' },
                  description: { type: 'string' },
                  salePrice: { type: 'number' },
                  stockQuantity: { type: 'integer' },
                  isActive: { type: 'boolean' },
                  isFeatured: { type: 'boolean' },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Product created' },
          '400': { description: 'Validation error' },
          '401': { description: 'Unauthorized' },
          '403': { description: 'Admin role required' },
          '409': { description: 'Duplicate sku or slug' },
        },
      },
    },
    '/products/{id}': {
      get: {
        tags: ['Products'],
        summary: 'Get a product by its real identifier (UUID)',
        description:
          'UUID-shaped identifiers are matched by id; non-UUID values fall through to the slug route. Serves store database data.',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '200': { description: 'Product details' },
          '404': { description: 'Product not found' },
        },
      },
      put: {
        tags: ['Products'],
        summary: 'Update a product (Admin)',
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  sku: { type: 'string' },
                  slug: { type: 'string' },
                  categoryId: { type: 'string', format: 'uuid' },
                  basePrice: { type: 'number' },
                  salePrice: { type: 'number' },
                  stockQuantity: { type: 'integer' },
                  isActive: { type: 'boolean' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Product updated' },
          '400': { description: 'Validation error' },
          '401': { description: 'Unauthorized' },
          '403': { description: 'Admin role required' },
          '404': { description: 'Product not found' },
          '409': { description: 'Duplicate sku or slug' },
        },
      },
      delete: {
        tags: ['Products'],
        summary: 'Soft-delete a product (Admin)',
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '200': { description: 'Product soft-deleted' },
          '400': { description: 'Invalid id' },
          '401': { description: 'Unauthorized' },
          '403': { description: 'Admin role required' },
          '404': { description: 'Product not found' },
        },
      },
    },
    '/products/{id}/details': {
      get: {
        tags: ['Products'],
        summary: 'Get product details',
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Product details' },
          '401': { description: 'Unauthorized' },
          '404': { description: 'Product not found' },
        },
      },
    },
    '/products/{id}/price': {
      get: {
        tags: ['Products'],
        summary: 'Get product price',
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Product price' },
          '401': { description: 'Unauthorized' },
          '404': { description: 'Product not found' },
        },
      },
    },
    '/products/{id}/stock': {
      get: {
        tags: ['Products'],
        summary: 'Get product stock',
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Product stock' },
          '401': { description: 'Unauthorized' },
          '404': { description: 'Product not found' },
        },
      },
    },
    '/shipping/companies': {
      get: {
        tags: ['Shipping'],
        summary: 'List shipping companies (Skey-sourced; DEMO DATA when SKEY_DEMO_DATA=true and real mapping is unconfigured)',
        security: [{ BearerAuth: [] }],
        responses: {
          '200': { description: 'Shipping companies. When demo mode is active, records are DEMO DATA — NOT REAL SKEY DATA (demo=true, available=false).' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/shipping/companies/{id}': {
      get: {
        tags: ['Shipping'],
        summary: 'Get a shipping company by id (DEMO DATA when demo mode is active)',
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '200': { description: 'Shipping company. Demo records are DEMO DATA — NOT REAL SKEY DATA.' },
          '400': { description: 'Invalid UUID' },
          '401': { description: 'Unauthorized' },
          '404': { description: 'Shipping company not found' },
        },
      },
    },
    '/warehouses': {
      get: {
        tags: ['Warehouses'],
        summary: 'List warehouses (Skey-sourced; DEMO DATA when SKEY_DEMO_DATA=true and real mapping is unconfigured)',
        security: [{ BearerAuth: [] }],
        responses: {
          '200': { description: 'Warehouses. When neither Skey mapping nor demo mode is configured, returns an empty list with a reason (available=false, demo=false). When demo mode is active, records are DEMO DATA — NOT REAL SKEY DATA.' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/warehouses/{id}': {
      get: {
        tags: ['Warehouses'],
        summary: 'Get a warehouse by id (DEMO DATA when demo mode is active)',
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '200': { description: 'Warehouse. Demo records are DEMO DATA — NOT REAL SKEY DATA.' },
          '400': { description: 'Invalid UUID' },
          '401': { description: 'Unauthorized' },
          '404': { description: 'Warehouse not found' },
        },
      },
    },
    '/warehouses/{id}/stock': {
      get: {
        tags: ['Warehouses'],
        summary: 'Get stock for a warehouse (DEMO DATA when demo mode is active)',
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '200': { description: 'Warehouse stock items. Demo items are DEMO DATA — NOT REAL SKEY DATA.' },
          '400': { description: 'Invalid UUID' },
          '401': { description: 'Unauthorized' },
          '404': { description: 'Warehouse not found' },
        },
      },
    },
  },
};

export const setupSwagger = (app: Express) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  app.get('/api-docs.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerDocument);
  });
};
