FROM mcr.microsoft.com/playwright:v1.51.1-noble
WORKDIR /app
COPY cloud-v236/package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY cloud-v236/runner.mjs ./
USER pwuser
ENV STATE_DIR=/tmp/v236-state
CMD ["node","runner.mjs"]
