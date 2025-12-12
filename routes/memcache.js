const express = require('express');
const router = express.Router();
const { memcacheClient } = require('../database/memcache');

// Helper to promisify memcache operations
const memcacheGet = (key) => {
  return new Promise((resolve, reject) => {
    memcacheClient.get(key, (err, data) => {
      if (err) reject(err);
      else resolve(data);
    });
  });
};

const memcacheSet = (key, value, lifetime) => {
  return new Promise((resolve, reject) => {
    memcacheClient.set(key, value, lifetime, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};

const memcacheDel = (key) => {
  return new Promise((resolve, reject) => {
    memcacheClient.del(key, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};

// Set user data
router.post('/users', async (req, res) => {
  const startTime = Date.now();
  try {
    const { id, name, email, age } = req.body;
    const key = `user:${id}`;
    const userData = { id, name, email, age: parseInt(age), created_at: new Date() };
    
    await memcacheSet(key, JSON.stringify(userData), 3600); // 1 hour expiry
    
    const duration = Date.now() - startTime;
    res.json({
      success: true,
      key,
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
    const key = `user:${req.params.id}`;
    const data = await memcacheGet(key);
    
    const duration = Date.now() - startTime;
    
    if (!data) {
      return res.status(404).json({ error: 'User not found or expired' });
    }
    
    res.json({
      success: true,
      user: JSON.parse(data),
      duration: `${duration}ms`,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user
router.put('/users/:id', async (req, res) => {
  const startTime = Date.now();
  try {
    const { name, email, age } = req.body;
    const key = `user:${req.params.id}`;
    const userData = { id: req.params.id, name, email, age: parseInt(age), updated_at: new Date() };
    
    await memcacheSet(key, JSON.stringify(userData), 3600);
    
    const duration = Date.now() - startTime;
    res.json({
      success: true,
      key,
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
    const key = `user:${req.params.id}`;
    await memcacheDel(key);
    
    const duration = Date.now() - startTime;
    res.json({
      success: true,
      deleted: key,
      duration: `${duration}ms`,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;