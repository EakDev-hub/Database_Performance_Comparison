const { Client } = require('@opensearch-project/opensearch');
const config = require('../config/database');

let client;

async function connectOpenSearch() {
  try {
    // Note: Security plugin is disabled in docker-compose, so no auth needed
    client = new Client({
      node: config.opensearch.node,
      ssl: {
        rejectUnauthorized: false, // For development only
      },
    });

    // Test connection
    await client.ping();

    // Create index if it doesn't exist
    const indexExists = await client.indices.exists({ index: 'users' });
    if (!indexExists.body) {
      await client.indices.create({
        index: 'users',
        body: {
          mappings: {
            properties: {
              name: { type: 'text' },
              email: { type: 'keyword' },
              age: { type: 'integer' },
              created_at: { type: 'date' },
            },
          },
        },
      });
    }

    return client;
  } catch (error) {
    console.error('OpenSearch connection error:', error);
    throw error;
  }
}

module.exports = {
  connectOpenSearch,
  get osClient() {
    return client;
  },
};