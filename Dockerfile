# syntax=docker/dockerfile:1
# Imagen de producción para Railway: build del cliente + servidor Fastify. Corre como usuario sin privilegios.

# Imagen base fijada por digest (la que resolvió Railway el 2026-11-25); Dependabot (docker) la actualiza.
FROM node:25-trixie-slim@sha256:aabbe39553d15ede8a97cc60c9e1a97034ff772afcf696ea42b94e7f5f2ec71b AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:25-trixie-slim@sha256:aabbe39553d15ede8a97cc60c9e1a97034ff772afcf696ea42b94e7f5f2ec71b AS runtime
ENV NODE_ENV=production
WORKDIR /app
# Los archivos quedan de root: el proceso (usuario node) solo puede leerlos.
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/node/server/src/index.js"]
