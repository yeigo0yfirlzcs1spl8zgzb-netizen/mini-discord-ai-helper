# Build stage
FROM node:22-slim AS build
WORKDIR /opt/app

COPY package*.json ./
RUN npm ci
COPY . .

RUN npx prisma generate

RUN npm run build


# Production stage
FROM node:22-slim AS production
WORKDIR /opt/app


COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=build /opt/app/dist ./dist
COPY --from=build /opt/app/prisma ./prisma
COPY --from=build /opt/app/node_modules/.prisma ./node_modules/.prisma


CMD ["npm", "run", "prod"]
