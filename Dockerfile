# Usar la versión más reciente de Node alpine como base
FROM node:20-alpine

# Actualizar librerías del sistema base para corregir vulnerabilidades de Alpine
RUN apk update && apk upgrade --no-cache

# Directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalación limpia de dependencias
RUN npm ci --only=production

# Copiar el resto del código
COPY . .

# Exponer el puerto de la app (ajustar si usas otro puerto)
USER node

EXPOSE 3000



# Comando de inicio
CMD ["npm", "start"]
