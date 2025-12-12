const express = require('express');
const router = express.Router();
const { pgPool } = require('../database/postgres');

// Create user
router.post('/users', async (req, res) => {
  const startTime = Date.now();
  try {
    const { name, email, age } = req.body;
    
    const result = await pgPool.query(
      'INSERT INTO users (name, email, age) VALUES ($1, $2, $3) RETURNING *',
      [name, email, parseInt(age)]
    );
    
    const duration = Date.now() - startTime;
    res.json({
      success: true,
      user: result.rows[0],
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
    const result = await pgPool.query('SELECT * FROM users ORDER BY id');
    const duration = Date.now() - startTime;
    
    res.json({
      success: true,
      count: result.rows.length,
      users: result.rows,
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
    const result = await pgPool.query('SELECT * FROM users WHERE id = $1', [req.params.id]);
    const duration = Date.now() - startTime;
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({
      success: true,
      user: result.rows[0],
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
    
    const result = await pgPool.query(
      'UPDATE users SET name = $1, email = $2, age = $3 WHERE id = $4 RETURNING *',
      [name, email, parseInt(age), req.params.id]
    );
    
    const duration = Date.now() - startTime;
    res.json({
      success: true,
      user: result.rows[0],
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
    const result = await pgPool.query('DELETE FROM users WHERE id = $1 RETURNING *', [req.params.id]);
    const duration = Date.now() - startTime;
    
    res.json({
      success: true,
      deleted: result.rowCount,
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
    
    const result = await pgPool.query(
      'SELECT * FROM users WHERE name ILIKE $1 OR email ILIKE $1',
      [`%${query}%`]
    );
    
    const duration = Date.now() - startTime;
    res.json({
      success: true,
      count: result.rows.length,
      users: result.rows,
      duration: `${duration}ms`,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;