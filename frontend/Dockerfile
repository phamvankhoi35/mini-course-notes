FROM node:20-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

# build static files
RUN npm run build

# serve static using vite preview (or nginx)
EXPOSE 5173
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0"]