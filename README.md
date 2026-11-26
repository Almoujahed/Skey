# Skey Store

A production-ready world-class grocery delivery platform built with modern technologies.

## 🚀 Tech Stack

### Backend
- **Node.js** + **Express.js** + **TypeScript**
- **TypeORM** with **PostgreSQL**
- **Redis** for caching & sessions
- **JWT** authentication with refresh tokens
- **Winston** logging
- **Helmet** + **CORS** + **Rate Limiting** for security

### Frontend
- **React 19** + **TypeScript**
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **TanStack Query** for server state management
- **Zustand** for client state management
- **React Router** for navigation

## 📁 Project Structure

```
├── backend-express/          # Express.js backend
│   ├── src/
│   │   ├── config/          # Database, Redis, logger config
│   │   ├── controllers/     # API controllers
│   │   ├── middleware/      # Auth, error handling, validation
│   │   ├── models/          # TypeORM entities (25+ models)
│   │   ├── routes/          # API routes
│   │   ├── scripts/         # Seed & migration scripts
│   │   ├── types/           # TypeScript types
│   │   ├── utils/           # Helpers, errors, validators
│   │   └── server.ts        # Entry point
│   ├── Dockerfile
│   └── package.json
│
├── frontend-react19/         # React 19 frontend
│   ├── src/
│   │   ├── components/      # Shared UI components
│   │   ├── features/          # Feature-based pages
│   │   ├── hooks/             # Custom React Query hooks
│   │   ├── lib/               # API client, utilities
│   │   ├── stores/            # Zustand stores
│   │   ├── styles/            # Global styles
│   │   └── types/             # TypeScript types
│   ├── Dockerfile
│   └── package.json
│
├── database/
│   └── schema.sql             # PostgreSQL schema
│
├── docker-compose.yml         # Docker orchestration
└── README.md
```

## 🛠️ Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis 7+

### Backend Setup

```bash
cd backend-express

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your configuration

# Start PostgreSQL and Redis
# Or use Docker: docker-compose up -d postgres redis

# Run database migrations
npm run db:migrate

# Seed the database
npm run db:seed

# Start development server
npm run dev
```

### Frontend Setup

```bash
cd frontend-react19

# Install dependencies
npm install

# Start development server
npm run dev
```

### Docker Setup (Recommended)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

## 📡 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/refresh` - Refresh token
- `POST /api/v1/auth/logout` - Logout
- `GET /api/v1/auth/me` - Get current user

### Products
- `GET /api/v1/products` - List products (with filters, pagination)
- `GET /api/v1/products/:slug` - Get product details
- `GET /api/v1/categories` - List categories
- `GET /api/v1/brands` - List brands

### Cart
- `GET /api/v1/cart` - Get cart
- `POST /api/v1/cart` - Add to cart
- `PATCH /api/v1/cart/items/:id` - Update quantity
- `DELETE /api/v1/cart/items/:id` - Remove item

### Orders
- `GET /api/v1/orders` - List orders
- `POST /api/v1/orders` - Create order
- `GET /api/v1/orders/:id` - Get order details
- `PATCH /api/v1/orders/:id/cancel` - Cancel order

### Addresses
- `GET /api/v1/addresses` - List addresses
- `POST /api/v1/addresses` - Create address
- `PATCH /api/v1/addresses/:id` - Update address
- `DELETE /api/v1/addresses/:id` - Delete address

### Admin
- `POST /api/v1/admin/products` - Create a new product (admin only)
- `POST /api/v1/admin/upload/product-image` - Upload a product image to Google Cloud Storage (admin only)

## 🖼️ Product Image Upload

Product images are uploaded through the admin dashboard following this pipeline:

```
Admin → API → Validate Image → Compress Image → Convert WebP → Upload Storage → Save URL (PostgreSQL)
```

### Local Storage (Default - Works Immediately)

By default, images are stored locally on the server under `uploads/products/`:

- Automatically validated, compressed, and converted to **WebP**.
- Thumbnails (150px) and medium sizes (600px) are generated.
- URLs are saved to the `product_images` table.
- Static files are served from `/uploads`.

No additional configuration is required for local storage.

### Google Cloud Storage (Optional)

To use GCS instead of local storage, set the following in `backend-express/.env`:

```ini
GCS_PROJECT_ID=your-gcp-project-id
GCS_BUCKET_NAME=your-gcs-bucket-name
GOOGLE_APPLICATION_CREDENTIALS=./path/to/service-account-key.json
# OR provide inline credentials
# GCS_CREDENTIALS_JSON={"type":"service_account",...}
```

1. Create a service account in Google Cloud Console with the **Storage Object Admin** role.
2. Download the JSON key file and set `GOOGLE_APPLICATION_CREDENTIALS` to its path.
3. Make sure the GCS bucket is publicly readable or configure signed URLs.

> 🔐 **Never commit the JSON key file to Git.** Store it outside the source code directory and reference it via environment variables.

See the full setup guide at [`backend-express/docs/gcs-setup.md`](backend-express/docs/gcs-setup.md) for step-by-step instructions and a validation script (`npm run gcs:validate`).

The upload endpoint requires an admin JWT token and accepts `image` (file) plus `productId` in the multipart body.

## 🔒 Security Features

- JWT authentication with 15-minute access tokens and 7-day refresh tokens
- Password hashing with bcrypt (12 rounds)
- Helmet.js for security headers
- CORS protection
- Rate limiting (100 requests per 15 minutes)
- Input sanitization
- SQL injection protection via TypeORM
- XSS protection

## 🗄️ Database Schema

The application includes 25+ TypeORM entities:

- **Users** - Authentication & profiles
- **Roles & Permissions** - RBAC system
- **Categories** - Hierarchical product categories
- **Products** - Full product catalog with variants
- **Orders** - Complete order management
- **Cart** - Shopping cart functionality
- **Addresses** - Delivery addresses
- **Wallets** - User wallet system
- **Notifications** - In-app notifications
- **Coupons** - Discount system
- **Drivers** - Delivery driver management
- **Banners** - Promotional banners

## 🧪 Testing

```bash
# Backend tests
cd backend-express
npm test

# Frontend tests
cd frontend-react19
npm test
```

## 📦 Deployment

### Using Docker Compose
```bash
docker-compose -f docker-compose.yml up -d
```

### Environment Variables
See `.env.example` in `backend-express/` for all required environment variables.

## 📄 License

UNLICENSED - Private project

## 🤝 Contributing

This is a private project. Contact the engineering team for contributions.

## 📞 Support

For support, email support@skeystore.com or open an issue in the project repository.
