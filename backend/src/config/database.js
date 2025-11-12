const { URL } = require('url');

const fromEnvUrl = process.env.DATABASE_URL;
if (fromEnvUrl) {
  const url = new URL(fromEnvUrl);
  const [username, password] = (url.username + ':' + url.password).split(':');
  const database = decodeURIComponent(url.pathname.replace(/^\//, ''));
  const host = url.hostname;
  const port = Number(url.port || 5432);
  const sslMode = (url.searchParams.get('sslmode') || '').toLowerCase();
  const useSSL = (process.env.DB_SSL || '').toLowerCase() === 'true' || sslMode === 'require' || host.includes('render.com');

  module.exports = {
    username,
    password,
    database,
    host,
    port,
    dialect: 'postgres',
    logging: false,
    dialectOptions: useSSL ? { ssl: { require: true, rejectUnauthorized: false } } : undefined
  };
} else {
  const host = process.env.DB_HOST || 'localhost';
  const useSSL = (process.env.DB_SSL || '').toLowerCase() === 'true' || host.includes('render.com');

  module.exports = {
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASS || '100123*',
    database: process.env.DB_NAME || 'queparche_db',
    host,
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: false,
    dialectOptions: useSSL ? { ssl: { require: true, rejectUnauthorized: false } } : undefined
  };
}
