FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN DATABASE_URL="postgresql://edutastic:[REDACTED]@db:5432/edutastic?schema=public" BETTER_AUTH_SECRET="build-only-placeholder-secret-do-not-use-at-runtime" BETTER_AUTH_URL="http://localhost:3000" npx prisma generate && DATABASE_URL="postgresql://edutastic:[REDACTED]@db:5432/edutastic?schema=public" BETTER_AUTH_SECRET="build-only-placeholder-secret-do-not-use-at-runtime" BETTER_AUTH_URL="http://localhost:3000" npm run build

EXPOSE 3000
CMD ["npm", "run", "start"]
