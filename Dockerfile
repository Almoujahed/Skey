# ============================================
# Unified Dockerfile - Frontend + Backend + Nginx
# ============================================

# Stage 1: Build Frontend
FROM node:20-alpine AS frontend-builder

WORKDIR /app/frontend

# Copy frontend package files
COPY frontend-react19/package*.json ./
COPY frontend-react19/tsconfig*.json ./
COPY frontend-react19/vite.config.* ./
COPY frontend-react19/index.html ./
COPY frontend-react19/tailwind.config.* ./
COPY frontend-react19/postcss.config.* ./

# Install frontend dependencies
RUN npm ci

# Copy frontend source
COPY frontend-react19/src ./src
COPY frontend-react19/public ./public

# Build frontend (outputs to dist/)
RUN npm run build

# Stage 2: Build Backend
FROM node:20-alpine AS backend-builder

WORKDIR /app/backend

# Copy backend package files
COPY backend-express/package*.json ./
COPY backend-express/tsconfig.json ./

# Install backend dependencies
RUN npm ci

# Copy backend source
COPY backend-express/src ./src
COPY backend-express/migrations ./migrations
COPY backend-express/seeds ./seeds

# Build TypeScript
RUN npm run build

# Stage 3: Production with Nginx
FROM nginx:alpine

# Install Node.js for backend
RUN apk add --no-cache nodejs npm

WORKDIR /app

# Copy backend production files
COPY backend-express/package*.json ./
RUN npm ci --only=production

COPY --from=backend-builder /app/backend/dist ./dist
COPY --from=backend-builder /app/backend/migrations ./migrations
COPY --from=backend-builder /app/backend/seeds ./seeds

# Copy frontend build to public directory
RUN mkdir -p public
COPY --from=frontend-builder /app/frontend/dist ./public

# Create uploads directory
RUN mkdir -p uploads

# Copy Nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Expose port 80
EXPOSE 80

# Start both Nginx and Node.js backend
COPY start.sh /start.sh
RUN chmod +x /start.sh

CMD ["/start.sh"]
