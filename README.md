# Order Management Backend API

A robust, production-ready backend API for order management systems built with Node.js, Express, and SQLite. Features real-time updates via Socket.IO, secure authentication, and comprehensive logging.

## 🚀 Features

- **Authentication & Authorization**: Session-based auth with bcrypt password hashing
- **Real-time Communication**: Socket.IO for live order updates
- **Database ORM**: Lightweight SQLite ORM with migrations
- **Security**: Helmet, CORS, rate limiting, input validation
- **Logging**: Winston-based structured logging
- **Health Checks**: Built-in health monitoring
- **Docker Support**: Containerized deployment
- **Testing**: Node.js native test framework
- **Graceful Shutdown**: Proper process management

## 🛠️ Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js 5
- **Database**: SQLite with better-sqlite3
- **Real-time**: Socket.IO
- **Security**: Helmet, CORS, express-rate-limit
- **Validation**: Joi
- **Logging**: Winston
- **Testing**: Node.js test runner

## 📋 Prerequisites

- Node.js 18 or higher
- npm or yarn

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd order-management-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your configuration:
   ```env
   PORT=3000
   NODE_ENV=development
   CLIENT_URL=http://localhost:5173
   SESSION_SECRET=your-super-secret-session-key
   DATABASE_PATH=./database.db
   LOG_LEVEL=info
   ```

4. **Database Setup**
   ```bash
   npm run db:migrate
   npm run db:seed
   ```

## 🚀 Running the Application

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

### Docker
```bash
docker-compose up --build
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 📚 API Documentation

### Authentication Endpoints

#### POST /api/auth/login
Authenticate a user and create a session.

**Request Body:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "ok": true,
  "message": "Logged in successfully",
  "user": {
    "id": 1,
    "username": "string",
    "email": "string"
  }
}
```

#### POST /api/auth/logout
Destroy the current user session.

**Response:**
```json
{
  "ok": true,
  "message": "Logged out successfully"
}
```

#### GET /api/auth/me
Get current authenticated user information.

**Response:**
```json
{
  "ok": true,
  "isAuthenticated": true,
  "user": {
    "id": 1,
    "username": "string",
    "email": "string"
  }
}
```

#### POST /api/auth/update-password
Update user credentials (requires authentication).

**Request Body:**
```json
{
  "username": "string",
  "oldPassword": "string",
  "newPassword": "string",
  "newUsername": "string"
}
```

### Health Check

#### GET /health
Check application and database health.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "environment": "production",
  "services": {
    "database": true,
    "server": true
  }
}
```

## 🌐 Real-time Events

### Socket.IO Events

#### Connect to Dashboard
```javascript
const socket = io('http://localhost:3000');

socket.emit('join_dashboard');
```

#### Listen for Order Updates
```javascript
socket.on('order_update', (orderData) => {
  console.log('New order:', orderData);
});
```

#### Send Order Update
```javascript
socket.emit('new_order', {
  id: 'ORD001',
  status: 'pending',
  amount: 100.00
});
```

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME
);
```

### Orders Table
```sql
CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id TEXT UNIQUE,
  customer_mobile TEXT,
  description TEXT,
  status TEXT,
  payment_mode TEXT,
  payment_status TEXT,
  amount REAL,
  priority TEXT,
  note TEXT,
  items TEXT,
  ordered_at DATETIME
);
```

### Customers Table
```sql
CREATE TABLE customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  mobile TEXT UNIQUE,
  email TEXT,
  address TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Dashboard Overview Table
```sql
CREATE TABLE dash_overview (
  id INTEGER PRIMARY KEY,
  total_orders INTEGER DEFAULT 0,
  total_revenue REAL DEFAULT 0,
  pending_orders INTEGER DEFAULT 0,
  completed_orders INTEGER DEFAULT 0,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 🔒 Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing configuration
- **Rate Limiting**: API rate limiting (100 req/15min general, 5 req/15min auth)
- **Input Validation**: Joi schema validation
- **Session Security**: Secure session configuration
- **Password Hashing**: bcrypt with salt rounds
- **SQL Injection Protection**: Parameterized queries

## 📊 Logging

Logs are written to:
- Console (development)
- `logs/error.log` (errors)
- `logs/combined.log` (all logs)

Log levels: error, warn, info, debug

## 🐳 Docker Deployment

### Build and Run
```bash
# Build the image
docker build -t order-management-api .

# Run the container
docker run -p 3000:3000 --env-file .env order-management-api
```

### Docker Compose
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

## 🔧 Development Scripts

```bash
# Start development server with auto-reload
npm run dev

# Run linting
npm run lint

# Fix linting issues
npm run lint:fix

# Run tests
npm test

# Database migration
npm run db:migrate

# Database seeding
npm run db:seed
```

## 📁 Project Structure

```
├── connection/
│   └── db.mjs                 # Database connection and utilities
├── controllers/
│   └── auth.controller.mjs    # Authentication controllers
├── middleware/
│   └── auth.middleware.mjs    # Authentication middleware
├── models/
│   ├── User.model.mjs         # User model
│   ├── Order.model.mjs        # Order model
│   ├── Customer.model.mjs     # Customer model
│   └── DashOverview.model.mjs # Dashboard overview model
├── routes/
│   └── auth.routes.mjs        # Authentication routes
├── services/
│   └── db-orm/
│       └── baseModel.mjs      # Base ORM class
├── test/
│   └── unit.test.mjs          # Unit tests
├── helper/
│   └── helper.mjs             # Utility functions
├── index.mjs                  # Application entry point
├── package.json
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── .eslintrc.json
└── README.md
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Your Name**
- Email: your.email@example.com
- LinkedIn: [Your LinkedIn](https://linkedin.com/in/yourprofile)

## 🙏 Acknowledgments

- Express.js team for the amazing framework
- Socket.IO for real-time communication
- Winston for logging
- All contributors and the open-source community