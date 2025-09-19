# Multi-stage Dockerfile: build with Node, serve with nginx
FROM node:20-alpine AS build

WORKDIR /app

# Install build dependencies. Use package-lock.json if present for reproducible installs.
COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci --no-audit --no-fund; else npm install --no-audit --no-fund; fi

# Copy source and build
COPY src/ ./src/
COPY postcss.config.cjs tailwind.config.cjs .eleventy.js ./
RUN npm run build

# Production image: nginx serving static files
FROM nginx:stable-alpine AS prod
# Remove default site
RUN rm -rf /usr/share/nginx/html/*

# Add a small nginx config with caching and security headers
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built site from build stage
COPY --from=build /app/dist/ /usr/share/nginx/html/

EXPOSE 80
STOPSIGNAL SIGTERM
CMD ["nginx", "-g", "daemon off;"]
