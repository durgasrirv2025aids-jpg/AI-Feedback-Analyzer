FROM node:22-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci --omit=dev; else npm install --omit=dev; fi
COPY --chown=node:node . .
ENV NODE_ENV=production
USER node
EXPOSE 5000
CMD ["node","server.js"]
