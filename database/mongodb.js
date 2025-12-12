const { MongoClient } = require('mongodb');
const config = require('../config/database');

let client;
let db;

async function connectMongoDB() {
  try {
    client = new MongoClient(config.mongodb.uri);
    await client.connect();
    db = client.db();
    
    // Create collection if it doesn't exist
    const collections = await db.listCollections({ name: 'users' }).toArray();
    if (collections.length === 0) {
      await db.createCollection('users');
      await db.collection('users').createIndex({ email: 1 }, { unique: true });
    }
    
    return client;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
}

function getDB() {
  if (!db) {
    throw new Error('Database not initialized. Call connectMongoDB first.');
  }
  return db;
}

module.exports = {
  connectMongoDB,
  getDB,
  get mongoClient() {
    return client;
  },
};