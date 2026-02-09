# Stage 1: Build the React Client
FROM node:18-alpine AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
# Build output goes to /app/client/dist
RUN npm run build

# Stage 2: Build the NestJS Backend
FROM node:18-alpine AS server-build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
# Build output goes to /app/dist
RUN npm run build

# Stage 3: Production Image
FROM node:18-alpine
WORKDIR /app

# Copy Backend production deps
COPY package*.json ./
RUN npm install --only=production

# Copy Backend Build
COPY --from=server-build /app/dist ./dist

# Copy Client Build to the expected location
# NestJS is configured to serve from ../client/dist relative to dist/src/app.module
# So inside the container:
# /app/dist/main.js
# /app/client/dist/index.html
WORKDIR /app
COPY --from=client-build /app/client/dist ./client/dist

# Copy Uploads folder (Empty)
RUN mkdir uploads

# Expose Port
EXPOSE 3000

# Start Server
CMD ["node", "dist/main"]
