FROM node:24-alpine

WORKDIR /app

COPY package.json ./
COPY src ./src
COPY public ./public

RUN npm install --omit=dev && mkdir -p /data

ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0
ENV CONNEC_DB_PATH=/data/connec.db

VOLUME ["/data"]
EXPOSE 3000

CMD ["node", "src/server.js"]
