# Runs Cartly on any machine with Docker, without installing Node.js.
#   docker build -t cartly .
#   docker run --rm -p 8080:80 cartly        -> http://localhost:8080

# ---- build stage ----
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci --no-audit --no-fund
COPY . .
# Optional: point the app at another DummyJSON-compatible API at build time.
ARG VITE_API_URL=https://dummyjson.com
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# ---- serve stage ----
FROM nginx:1.27-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
