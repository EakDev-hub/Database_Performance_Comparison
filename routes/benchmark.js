const express = require('express');
const router = express.Router();
const { getDB } = require('../database/mongodb');
const { pgPool } = require('../database/postgres');
const { osClient } = require('../database/opensearch');
const { memcacheClient } = require('../database/memcache');

// Helper functions for memcache
const memcacheSet = (key, value, lifetime) => {
  return new Promise((resolve, reject) => {
    memcacheClient.set(key, value, lifetime, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};

const memcacheGet = (key) => {
  return new Promise((resolve, reject) => {
    memcacheClient.get(key, (err, data) => {
      if (err) reject(err);
      else resolve(data);
    });
  });
};

// Run comprehensive benchmark
router.post('/run', async (req, res) => {
  const { operations = 100 } = req.body;
  
  const results = {
    mongodb: { write: [], read: [], search: [], total: 0 },
    postgres: { write: [], read: [], search: [], total: 0 },
    opensearch: { write: [], read: [], search: [], total: 0 },
    memcache: { write: [], read: [], total: 0 },
  };

  try {
    // MongoDB Benchmark
    console.log('Benchmarking MongoDB...');
    for (let i = 0; i < operations; i++) {
      const testData = {
        name: `User${i}`,
        email: `user${i}@benchmark.test`,
        age: 20 + (i % 50),
        created_at: new Date(),
      };

      // Write
      const writeStart = Date.now();
      const writeResult = await getDB().collection('users').insertOne(testData);
      results.mongodb.write.push(Date.now() - writeStart);

      // Read
      const readStart = Date.now();
      await getDB().collection('users').findOne({ _id: writeResult.insertedId });
      results.mongodb.read.push(Date.now() - readStart);

      // Search (every 10th operation)
      if (i % 10 === 0) {
        const searchStart = Date.now();
        await getDB().collection('users').find({ name: { $regex: 'User', $options: 'i' } }).limit(10).toArray();
        results.mongodb.search.push(Date.now() - searchStart);
      }
    }

    // PostgreSQL Benchmark
    console.log('Benchmarking PostgreSQL...');
    for (let i = 0; i < operations; i++) {
      const testData = {
        name: `User${i}`,
        email: `user${i}@benchmark.test`,
        age: 20 + (i % 50),
      };

      // Write
      const writeStart = Date.now();
      const writeResult = await pgPool.query(
        'INSERT INTO users (name, email, age) VALUES ($1, $2, $3) RETURNING id',
        [testData.name, testData.email, testData.age]
      );
      results.postgres.write.push(Date.now() - writeStart);

      // Read
      const readStart = Date.now();
      await pgPool.query('SELECT * FROM users WHERE id = $1', [writeResult.rows[0].id]);
      results.postgres.read.push(Date.now() - readStart);

      // Search (every 10th operation)
      if (i % 10 === 0) {
        const searchStart = Date.now();
        await pgPool.query('SELECT * FROM users WHERE name ILIKE $1 LIMIT 10', ['%User%']);
        results.postgres.search.push(Date.now() - searchStart);
      }
    }

    // OpenSearch Benchmark
    console.log('Benchmarking OpenSearch...');
    for (let i = 0; i < operations; i++) {
      const testData = {
        name: `User${i}`,
        email: `user${i}@benchmark.test`,
        age: 20 + (i % 50),
        created_at: new Date(),
      };

      // Write
      const writeStart = Date.now();
      const writeResult = await osClient.index({
        index: 'users',
        body: testData,
        refresh: true,
      });
      results.opensearch.write.push(Date.now() - writeStart);

      // Read
      const readStart = Date.now();
      await osClient.get({
        index: 'users',
        id: writeResult.body._id,
      });
      results.opensearch.read.push(Date.now() - readStart);

      // Search (every 10th operation)
      if (i % 10 === 0) {
        const searchStart = Date.now();
        await osClient.search({
          index: 'users',
          body: {
            query: {
              match: { name: 'User' },
            },
            size: 10,
          },
        });
        results.opensearch.search.push(Date.now() - searchStart);
      }
    }

    // Memcache Benchmark  
    console.log('Benchmarking Memcache...');
    for (let i = 0; i < operations; i++) {
      const testData = {
        name: `User${i}`,
        email: `user${i}@benchmark.test`,
        age: 20 + (i % 50),
      };

      // Write
      const writeStart = Date.now();
      await memcacheSet(`bench:user:${i}`, JSON.stringify(testData), 3600);
      results.memcache.write.push(Date.now() - writeStart);

      // Read
      const readStart = Date.now();
      await memcacheGet(`bench:user:${i}`);
      results.memcache.read.push(Date.now() - readStart);
    }

    // Calculate averages
    const calculateStats = (times) => {
      if (times.length === 0) return { avg: 0, min: 0, max: 0 };
      const sum = times.reduce((a, b) => a + b, 0);
      return {
        avg: (sum / times.length).toFixed(2),
        min: Math.min(...times),
        max: Math.max(...times),
      };
    };

    const summary = {
      mongodb: {
        write: calculateStats(results.mongodb.write),
        read: calculateStats(results.mongodb.read),
        search: calculateStats(results.mongodb.search),
      },
      postgres: {
        write: calculateStats(results.postgres.write),
        read: calculateStats(results.postgres.read),
        search: calculateStats(results.postgres.search),
      },
      opensearch: {
        write: calculateStats(results.opensearch.write),
        read: calculateStats(results.opensearch.read),
        search: calculateStats(results.opensearch.search),
      },
      memcache: {
        write: calculateStats(results.memcache.write),
        read: calculateStats(results.memcache.read),
      },
    };

    res.json({
      success: true,
      operations,
      summary,
      message: 'Benchmark completed successfully',
    });
  } catch (error) {
    console.error('Benchmark error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Quick performance test
router.post('/quick-test', async (req, res) => {
  const testData = {
    name: 'Test User',
    email: 'test@example.com',
    age: 25,
  };

  const results = {};

  try {
    // MongoDB
    const mongoStart = Date.now();
    await getDB().collection('users').insertOne({ ...testData, created_at: new Date() });
    results.mongodb = Date.now() - mongoStart;

    // PostgreSQL
    const pgStart = Date.now();
    await pgPool.query(
      'INSERT INTO users (name, email, age) VALUES ($1, $2, $3)',
      [testData.name, `pg-${testData.email}`, testData.age]
    );
    results.postgres = Date.now() - pgStart;

    // OpenSearch
    const osStart = Date.now();
    await osClient.index({
      index: 'users',
      body: { ...testData, created_at: new Date() },
      refresh: true,
    });
    results.opensearch = Date.now() - osStart;

    // Memcache
    const memStart = Date.now();
    await memcacheSet('test:user', JSON.stringify(testData), 60);
    results.memcache = Date.now() - memStart;

    res.json({
      success: true,
      results,
      message: 'Quick test completed',
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;