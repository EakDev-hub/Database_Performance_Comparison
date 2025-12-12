const Memcached = require('memcached');
const config = require('../config/database');

let client;

async function connectMemcache() {
  return new Promise((resolve, reject) => {
    try {
      client = new Memcached(config.memcache.hosts, {
        retries: 3,
        retry: 1000,
        remove: true,
        failOverServers: [],
      });

      client.on('error', (err) => {
        console.error('Memcache error:', err.message);
      });

      client.on('issue', (details) => {
        console.error('Memcache issue:', details);
      });

      client.on('failure', (details) => {
        console.error('Memcache failure:', details);
      });

      client.on('reconnecting', (details) => {
        console.log('Memcache reconnecting:', details);
      });

      // Test connection
      client.version((err, version) => {
        if (err) {
          reject(err);
        } else {
          console.log('Memcache version:', version);
          resolve(client);
        }
      });
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = {
  connectMemcache,
  get memcacheClient() {
    return client;
  },
};