FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY tsconfig.json ./
COPY src ./src
COPY data ./data

RUN npm run build && \
    chown -R node:node /app && \
    chmod 755 /app /app/dist /app/data && \
    chmod 644 /app/package.json /app/dist/index.js && \
    chmod 664 /app/data/datos.json

USER node

EXPOSE 9000

CMD ["npm", "start"]