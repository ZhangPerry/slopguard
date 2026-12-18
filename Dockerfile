FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY core ./core
COPY mcp ./mcp
ENTRYPOINT ["node", "mcp/server.mjs"]
