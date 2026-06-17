const AUTH_API_URL = 'http://localhost:8081/api/auth';
const CORE_API_URL = 'http://localhost:8082/api';
const LOG_API_URL = 'http://localhost:8083/api';
const WEBSOCKET_URL = 'http://localhost:8082/ws';

// Export if modular, or expose globally
window.API_CONFIG = {
  auth: AUTH_API_URL,
  core: CORE_API_URL,
  log: LOG_API_URL,
  websocket: WEBSOCKET_URL
};
