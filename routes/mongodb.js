const express = require('express');
const router = express.Router();
const { getDB } = require('../database/mongodb');
const { ObjectId } = require('mongodb');

// Create user
router.post('/users', async (req, res) => {
  const startTime = Date.now();
  try {
    const db = getDB();
    const { name, email, age } = req.body;
    
    const result = await db.collection('users').insertOne({
      name,
      email,
      age: parseInt(age),
      created_at: new Date(),
    });
    
    const duration = Date.now() - startTime;
    res.json({
      success: true,
      id: result.insertedId,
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
    const db = getDB();
    const users = await db.collection('users').find({}).toArray();
    const duration = Date.now() - startTime;
    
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
    const db = getDB();
    const user = await db.collection('users').findOne({ _id: new ObjectId(req.params.id) });
    const duration = Date.now() - startTime;
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({
      success: true,
      user,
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
    const db = getDB();
    const { name, email, age } = req.body;
    
    const result = await db.collection('users').updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { name, email, age: parseInt(age) } }
    );
    
    const duration = Date.now() - startTime;
    res.json({
      success: true,
      modified: result.modifiedCount,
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
    const db = getDB();
    const result = await db.collection('users').deleteOne({ _id: new ObjectId(req.params.id) });
    const duration = Date.now() - startTime;
    
    res.json({
      success: true,
      deleted: result.deletedCount,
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
    const db = getDB();
    const { query } = req.query;
    
    const users = await db.collection('users').find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
      ],
    }).toArray();
    
    const duration = Date.now() - startTime;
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