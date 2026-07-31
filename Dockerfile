FROM node:22-alpine

WORKDIR /app

# Copier les fichiers de dépendances
COPY package*.json ./
COPY tsconfig.json ./
COPY prisma ./prisma

# Installer les dépendances
RUN npm ci

# Copier le code source
COPY src ./src

# Compiler TypeScript
RUN npm run build

# Générer les clients Prisma
RUN npm run prisma:generate

# Exposer les ports
EXPOSE 3000 3001

# Lancer le bot et le dashboard
CMD ["npm", "start"]
