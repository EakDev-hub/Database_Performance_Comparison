const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const config = require('./config/database');

// Import database connections
const mongodb = require('./database/mongodb');
const postgres = require('./database/postgres');
const opensearch = require('./database/opensearch');
const memcache = require('./database/memcache');

// Import routes
const mongoRoutes = require('./routes/mongodb');
const postgresRoutes = require('./routes/postgres');
const opensearchRoutes = require('./routes/opensearch');
const memcacheRoutes = require('./routes/memcache');
const benchmarkRoutes = require('./routes/benchmark');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from public directory
app.use(express.static('public'));

// API Routes
app.use('/api/mongodb', mongoRoutes);
app.use('/api/postgres', postgresRoutes);
app.use('/api/opensearch', opensearchRoutes);
app.use('/api/memcache', memcacheRoutes);
app.use('/api/benchmark', benchmarkRoutes);

// Health check endpoint
app.get('/api/health', async (req, res) => {
  const health = {
    mongodb: false,
    postgres: false,
    opensearch: false,
    memcache: false,
  };

  // Check MongoDB
  try {
    const client = mongodb.mongoClient;
    if (client) {
      await client.db().admin().ping();
      health.mongodb = true;
    }
  } catch (e) {
    console.error('MongoDB health check failed:', e.message);
  }

  // Check PostgreSQL
  try {
    const pool = postgres.pgPool;
    if (pool) {
      const result = await pool.query('SELECT 1');
      health.postgres = result.rowCount === 1;
    }
  } catch (e) {
    console.error('PostgreSQL health check failed:', e.message);
  }

  // Check OpenSearch
  try {
    const client = opensearch.osClient;
    if (client) {
      const ping = await client.ping();
      health.opensearch = ping.statusCode === 200;
    }
  } catch (e) {
    console.error('OpenSearch health check failed:', e.message);
  }

  // Check Memcache
  try {
    const client = memcache.memcacheClient;
    if (client) {
      await new Promise((resolve, reject) => {
        client.version((err, version) => {
          if (err) reject(err);
          else {
            health.memcache = true;
            resolve();
          }
        });
      });
    }
  } catch (e) {
    console.error('Memcache health check failed:', e.message);
  }

  res.json({
    status: 'ok',
    connections: health,
  });
});

// Root route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Initialize database connections and start server
async function startServer() {
  try {
    console.log('Connecting to databases...');
    
    await mongodb.connectMongoDB();
    console.log('✓ MongoDB connected');
    
    await postgres.connectPostgres();
    console.log('✓ PostgreSQL connected');
    
    await opensearch.connectOpenSearch();
    console.log('✓ OpenSearch connected');
    
    await memcache.connectMemcache();
    console.log('✓ Memcache connected');

    app.listen(config.port, () => {
      console.log(`\n🚀 Server running on http://localhost:${config.port}`);
      console.log(`📊 Open http://localhost:${config.port} to view the dashboard\n`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down gracefully...');
  const mongoClient = mongodb.mongoClient;
  const pgPool = postgres.pgPool;
  const memClient = memcache.memcacheClient;
  if (mongoClient) await mongoClient.close();
  if (pgPool) await pgPool.end();
  if (memClient) memClient.end();
  process.exit(0);
});

startServer();