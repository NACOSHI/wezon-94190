# WEZON v2.0.0 - Production Docker Configuration
# Multi-stage build for optimal production deployment

# Stage 1: Build Stage
FROM node:22-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files for dependency installation
COPY package*.json ./
COPY bun.lockb ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Stage 2: Production Stage
FROM node:22-alpine AS production

# Install serve for static file serving
RUN npm install -g serve

# Create app directory
WORKDIR /app

# Copy built application from builder stage
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./

# Create non-root user for security
RUN addgroup -g 1001 -S wezon && \
    adduser -S wezon -u 1001

# Change ownership of app directory
RUN chown -R wezon:wezon /app
USER wezon

# Expose port 3000
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000 || exit 1

# Start the application
CMD ["serve", "-s", "dist", "-l", "3000"]

# Labels for metadata
LABEL maintainer="WEZON Team"
LABEL version="2.0.0"
LABEL description="WEZON - Multilingual Hospitality Platform (13 languages, 11 services)"
LABEL org.opencontainers.image.title="WEZON"
LABEL org.opencontainers.image.description="West Africa's most comprehensive hospitality platform"
LABEL org.opencontainers.image.version="2.0.0"
LABEL org.opencontainers.image.vendor="WEZON"