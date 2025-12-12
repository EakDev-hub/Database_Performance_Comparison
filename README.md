# Database Performance Comparison Tool

A comprehensive Node.js application that compares the performance and usability of MongoDB, PostgreSQL, OpenSearch, and Memcache through a user-friendly web interface.

## Features

- 🔥 **Real-time Performance Testing** - Compare read/write speeds across all databases
- 📊 **Interactive Dashboard** - Beautiful web interface for testing and visualization
- 🎯 **CRUD Operations** - Test Create, Read, Update, Delete operations on each database
- ⚡ **Comprehensive Benchmarking** - Run performance tests with customizable operation counts
- 🔗 **Connection Monitoring** - Real-time health checks for all database connections
- 🐳 **Docker Support** - Easy setup with Docker Compose

## Supported Databases

1. **MongoDB** - NoSQL document database
2. **PostgreSQL** - Relational SQL database
3. **OpenSearch** - Search and analytics engine
4. **Memcache** - In-memory key-value cache

## Prerequisites

- Node.js 16+ and npm
- Docker and Docker Compose (recommended for easy setup)
- OR manually installed databases (MongoDB, PostgreSQL, OpenSearch, Memcached)

## Quick Start with Docker

### 1. Clone and Install Dependencies

```bash
# Install Node.js dependencies
npm install
```

### 2. Start Databases with Docker Compose

```bash
# Start all databases
docker-compose up -d

# Check if all containers are running
docker-compose ps
```

This will start:
- MongoDB on port 27017
- PostgreSQL on port 5432
- OpenSearch on port 9200
- Memcached on port 11211

### 3. Configure Environment

```bash
# Copy example environment file
cp .env.example .env

# Edit .env if needed (default values work with Docker setup)
```

### 4. Start the Application

```bash
# Start the server
npm start

# For development with auto-reload
npm run dev
```

### 5. Access the Dashboard

Open your browser and navigate to:
```
http://localhost:3000
```

## Manual Installation (Without Docker)

If you prefer to install databases manually:

### MongoDB
```bash
# Install MongoDB Community Edition
# https://docs.mongodb.com/manual/installation/

# Start MongoDB
mongod --dbpath /path/to/data
```

### PostgreSQL
```bash
# Install PostgreSQL
# https://www.postgresql.org/download/

# Create database
createdb performance_test
```

### OpenSearch
```bash
# Download and install OpenSearch
# https://opensearch.org/downloads.html

# Start OpenSearch
./bin/opensearch
```

### Memcached
```bash
# Install Memcached
# Ubuntu/Debian: sudo apt-get install memcached
# macOS: brew install memcached

# Start Memcached
memcached -m 64
```

## Project Structure

```
.
├── config/
│   └── database.js          # Database configuration
├── database/
│   ├── mongodb.js           # MongoDB connection
│   ├── postgres.js          # PostgreSQL connection
│   ├── opensearch.js        # OpenSearch connection
│   └── memcache.js          # Memcache connection
├── routes/
│   ├── mongodb.js           # MongoDB API routes
│   ├── postgres.js          # PostgreSQL API routes
│   ├── opensearch.js        # OpenSearch API routes
│   ├── memcache.js          # Memcache API routes
│   └── benchmark.js         # Benchmarking routes
├── public/
│   ├── index.html           # Frontend HTML
│   ├── styles.css           # Frontend CSS
│   └── app.js               # Frontend JavaScript
├── server.js                # Express server
├── docker-compose.yml       # Docker Compose configuration
├── package.json             # Node.js dependencies
└── README.md                # This file
```

## API Endpoints

### Health Check
```
GET /api/health
```

### MongoDB
```
POST   /api/mongodb/users          # Create user
GET    /api/mongodb/users          # Get all users
GET    /api/mongodb/users/:id      # Get user by ID
PUT    /api/mongodb/users/:id      # Update user
DELETE /api/mongodb/users/:id      # Delete user
GET    /api/mongodb/search?query=  # Search users
```

### PostgreSQL
```
POST   /api/postgres/users         # Create user
GET    /api/postgres/users         # Get all users
GET    /api/postgres/users/:id     # Get user by ID
PUT    /api/postgres/users/:id     # Update user
DELETE /api/postgres/users/:id     # Delete user
GET    /api/postgres/search?query= # Search users
```

### OpenSearch
```
POST   /api/opensearch/users         # Create user
GET    /api/opensearch/users         # Get all users
GET    /api/opensearch/users/:id     # Get user by ID
PUT    /api/opensearch/users/:id     # Update user
DELETE /api/opensearch/users/:id     # Delete user
GET    /api/opensearch/search?query= # Search users
```

### Memcache
```
POST   /api/memcache/users        # Set user (requires ID in body)
GET    /api/memcache/users/:id    # Get user by ID
PUT    /api/memcache/users/:id    # Update user
DELETE /api/memcache/users/:id    # Delete user
```

### Benchmarking
```
POST /api/benchmark/quick-test     # Quick performance test
POST /api/benchmark/run            # Comprehensive benchmark
```

## Usage Examples

### Quick Performance Test

Click the "Run Quick Test" button to compare write performance across all databases.

### Comprehensive Benchmark

1. Set the number of operations (10-1000)
2. Click "Run Benchmark"
3. Wait for results (may take a few minutes for large operation counts)
4. View detailed performance metrics for each database

### CRUD Operations Testing

1. Select a database from the dropdown
2. Fill in user details (Name, Email, Age)
3. For Memcache, also provide an ID
4. Click operation buttons to test Create, Read, or Search

## Performance Characteristics

### MongoDB
- **Best For**: Flexible schemas, rapid development, document storage
- **Strengths**: Fast reads/writes, horizontal scaling, rich query language
- **Considerations**: Memory usage, consistency model

### PostgreSQL
- **Best For**: Complex queries, data integrity, ACID compliance
- **Strengths**: Reliability, SQL compliance, advanced features
- **Considerations**: Vertical scaling limitations

### OpenSearch
- **Best For**: Full-text search, log analytics, real-time search
- **Strengths**: Powerful search capabilities, aggregations, scalability
- **Considerations**: Resource intensive, eventual consistency

### Memcache
- **Best For**: Session storage, caching, temporary data
- **Strengths**: Extremely fast, simple, low latency
- **Considerations**: No persistence, key-value only, no search

## Troubleshooting

### Connection Issues

Check if all databases are running:
```bash
docker-compose ps
```

View logs:
```bash
docker-compose logs [service-name]
```

### Port Conflicts

If ports are already in use, modify `docker-compose.yml` to use different ports.

### OpenSearch Security

If OpenSearch requires authentication, update `.env`:
```
OPENSEARCH_USERNAME=admin
OPENSEARCH_PASSWORD=admin
```

## Clean Up

Stop all Docker containers:
```bash
docker-compose down
```

Remove all data (⚠️ this will delete all test data):
```bash
docker-compose down -v
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| MONGODB_URI | mongodb://localhost:27017/performance_test | MongoDB connection string |
| POSTGRES_HOST | localhost | PostgreSQL host |
| POSTGRES_PORT | 5432 | PostgreSQL port |
| POSTGRES_USER | postgres | PostgreSQL username |
| POSTGRES_PASSWORD | postgres | PostgreSQL password |
| POSTGRES_DB | performance_test | PostgreSQL database name |
| OPENSEARCH_NODE | http://localhost:9200 | OpenSearch endpoint |
| OPENSEARCH_USERNAME | admin | OpenSearch username |
| OPENSEARCH_PASSWORD | admin | OpenSearch password |
| MEMCACHE_HOST | localhost:11211 | Memcache host:port |
| PORT | 3000 | Application server port |

## Contributing

Feel free to submit issues and enhancement requests!

## License

MIT

## Author

Database Performance Comparison Tool