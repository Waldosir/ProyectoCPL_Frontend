FROM node:18-alpine

WORKDIR /app

# 1. Instalar dependencias
COPY package*.json ./
RUN npm ci

# 2. Copiar código y construir (crear carpeta dist)
COPY . .
# Accept build-time variables and expose them as Vite env variables
ARG VITE_ADMIN_USER
ARG VITE_ADMIN_PASS
ENV VITE_ADMIN_USER=$VITE_ADMIN_USER
ENV VITE_ADMIN_PASS=$VITE_ADMIN_PASS

# Now run the build so import.meta.env.* is populated at build time
RUN npm run build

# 3. Instalar el paquete 'serve' globalmente
# 'serve' es un servidor web simple para archivos estáticos
RUN npm install -g serve

# 4. Correr el servidor
# -s: Single Page Application (redirige todo al index.html)
# dist: la carpeta que queremos servir
# -l 3000: puerto 3000
CMD ["serve", "-s", "dist", "-l", "3000"]