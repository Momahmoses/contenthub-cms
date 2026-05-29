'use strict';

require('dotenv').config();
const app = require('./src/app');
const { connect } = require('./src/config/database');
const logger = require('./src/utils/logger');

const PORT = process.env.PORT || 5004;

async function bootstrap() {
  await connect();
  const server = app.listen(PORT, () => {
    logger.info(`ContentHub CMS running on port ${PORT} [${process.env.NODE_ENV}]`);
  });
  process.on('unhandledRejection', (err) => {
    logger.error(err);
    server.close(() => process.exit(1));
  });
  process.on('SIGTERM', () => server.close(() => process.exit(0)));
}

bootstrap();
