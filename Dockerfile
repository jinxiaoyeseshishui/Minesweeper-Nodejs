FROM node:20-alpine

WORKDIR /app


COPY Minesweeper.js .

CMD ["node", "Minesweeper.js"]