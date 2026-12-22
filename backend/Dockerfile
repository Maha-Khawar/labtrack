# ---- Stage 1: install production dependencies ----
FROM --platform=$BUILDPLATFORM node:24-alpine AS deps
WORKDIR /app
# Copy only the package files first so Docker can cache this layer
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# ---- Stage 2: small runtime image ----
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src

# Run as the built-in non-root user
USER node
EXPOSE 4000
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=5 \
  CMD wget -qO- http://127.0.0.1:4000/api/live || exit 1
CMD ["node", "src/server.js"]
