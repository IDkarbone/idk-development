import app from './server.js';
import logger from '@/utils/logger.js';
import config from '@/config/index.js';

const PORT = config.dashboard.port;
const HOST = config.dashboard.host;

app.listen(PORT, () => {
  logger.info(`✅ Dashboard disponible sur http://${HOST}:${PORT}`);
});
