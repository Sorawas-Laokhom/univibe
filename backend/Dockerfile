FROM node:26-slim

RUN apt-get update -y \
  && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci
RUN npx prisma generate

COPY src ./src

USER node
EXPOSE 3000

CMD ["sh", "-c", "npx prisma migrate deploy && exec node src/server.js"]