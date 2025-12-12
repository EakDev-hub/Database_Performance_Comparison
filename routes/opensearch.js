const express = require('express');
const router = express.Router();
const { osClient } = require('../database/opensearch');

// Create user
router.post('/users', async (req, res) => {
  const startTime = Date.now();
  try {
    const { name, email, age } = req.body;
    
    const result = await osClient.index({
      index: 'users',
      body: {
        name,
        email,
        age: parseInt(age),
        created_at: new Date(),
      },
      refresh: true,
    });
    
    const duration = Date.now() - startTime;
    res.json({
      success: true,
      id: result.body._id,
      duration: `${duration}ms`,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  const startTime = Date.now();
  try {
    const result = await osClient.search({
      index: 'users',
      body: {
        query: { match_all: {} },
        size: 1000,
      },
    });
    
    const duration = Date.now() - startTime;
    const users = result.body.hits.hits.map(hit => ({
      id: hit._id,
      ...hit._source,
    }));
    
    res.json({
      success: true,
      count: users.length,
      users,
      duration: `${duration}ms`,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user by ID
router.get('/users/:id', async (req, res) => {
  const startTime = Date.now();
  try {
    const result = await osClient.get({
      index: 'users',
      id: req.params.id,
    });
    
    const duration = Date.now() - startTime;
    res.json({
      success: true,
      user: {
        id: result.body._id,
        ...result.body._source,
      },
      duration: `${duration}ms`,
    });
  } catch (error) {
    if (error.meta && error.meta.statusCode === 404) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Update user
router.put('/users/:id', async (req, res) => {
  const startTime = Date.now();
  try {
    const { name, email, age } = req.body;
    
    const result = await osClient.update({
      index: 'users',
      id: req.params.id,
      body: {
        doc: {
          name,
          email,
          age: parseInt(age),
        },
      },
      refresh: true,
    });
    
    const duration = Date.now() - startTime;
    res.json({
      success: true,
      result: result.body.result,
      duration: `${duration}ms`,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  const startTime = Date.now();
  try {
    const result = await osClient.delete({
      index: 'users',
      id: req.params.id,
      refresh: true,
    });
    
    const duration = Date.now() - startTime;
    res.json({
      success: true,
      result: result.body.result,
      duration: `${duration}ms`,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search users
router.get('/search', async (req, res) => {
  const startTime = Date.now();
  try {
    const { query } = req.query;
    
    const result = await osClient.search({
      index: 'users',
      body: {
        query: {
          multi_match: {
            query: query,
            fields: ['name', 'email'],
          },
        },
      },
    });
    
    const duration = Date.now() - startTime;
    const users = result.body.hits.hits.map(hit => ({
      id: hit._id,
      ...hit._source,
    }));
    
    res.json({
      success: true,
      count: users.length,
      users,
      duration: `${duration}ms`,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;