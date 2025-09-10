FROM node:lts-alpine AS dependencies

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

FROM node:lts-alpine AS builder

WORKDIR /app

ARG VITE_APP_NAME
ARG VITE_API_BASE_URL
ARG VITE_GOOGLE_CLIENT_ID

COPY --from=dependencies /app/node_modules ./node_modules
COPY . .

ENV VITE_APP_NAME=${VITE_APP_NAME}
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_GOOGLE_CLIENT_ID=${VITE_GOOGLE_CLIENT_ID}

RUN npm run build

FROM nginx:mainline-alpine

COPY --from=builder /app/dist /usr/share/nginx/html
