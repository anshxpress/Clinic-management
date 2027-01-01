FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY --chown=node:node . .
RUN mkdir -p private uploads/team uploads/testimonials uploads/blogs && chown -R node:node private uploads
USER node
EXPOSE 4000
CMD ["node", "app.js"]
