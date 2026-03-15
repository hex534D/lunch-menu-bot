# ---- Build Stage ----
FROM node:24-alpine AS builder

# Patch OS-level vulnerabilities
RUN apk upgrade --no-cache

WORKDIR /app

RUN npm install -g pnpm

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Install ALL dependencies (including dev, needed for TypeScript compiler)
RUN pnpm install --frozen-lockfile

# Copy source
COPY tsconfig.json ./
COPY src ./src

# Build
RUN pnpm build

# ---- Production Stage ----
FROM node:24-alpine AS runner

# Patch OS-level vulnerabilities
RUN apk upgrade --no-cache

WORKDIR /app

RUN npm install -g pnpm

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Install production dependencies only
RUN pnpm install --frozen-lockfile --prod

# Copy compiled output from build stage
COPY --from=builder /app/dist ./dist

# Create cache directory
RUN mkdir -p data/cache

# Run once and exit (Railway handles scheduling via cronSchedule in railway.toml)
CMD ["node", "dist/run-once.js"]
