# Order Management Backend API

A Node.js + Express backend for order management with JWT-based authentication, MySQL database support via Sequelize, and real-time Socket.IO dashboard events.

## 🚀 Features

- **Authentication**: JWT stored in secure HTTP-only cookies
- **Database**: Sequelize ORM with MySQL support
- **Default Admin**: automatic admin creation on startup
- **Health monitoring**: `/health` endpoint with DB verification
- **Real-time updates**: Socket.IO events for order dashboards
- **Logging**: Winston logger with console and file transports
- **Graceful shutdown**: handles uncaught exceptions and signals
- **Security middleware**: Helmet, CORS, cookie parsing, and sessions

## 🧩 Tech Stack

- Node.js 18+
- Express 5
- Sequelize
- MySQL
- Socket.IO
- JWT
- bcrypt
- Joi
- Winston

## 📋 Prerequisites

- Node.js 18 or higher
- MySQL database
- npm

## 🔧 Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file with the required settings:
   ```env
   PORT=3000
   NODE_ENV=development
   CLIENT_URL=http://localhost:5173
   SESSION_SECRET=your-session-secret
   JWT_SECRET=your-jwt-secret
   DB_NAME=your_database_name
   DB_USER=your_database_user
   DB_PASSWORD=your_database_password
   DB_HOST=localhost
   DB_PORT=3306
   LOG_LEVEL=info
   ADMIN_USERNAME=admin
   ADMIN_PASSWORD=admin_password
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

> Note: The server currently runs `sequelize.sync({ force: true })` on startup, which recreates database tables. Use this with caution in production.

## 🧪 Testing

The repository includes a placeholder test file at `test/unit.test.mjs`.

Run tests with:
```bash
npm test
```

## 🛣️ Project Structure

- `index.mjs` - application entry point, middleware, routes, socket server, and startup logic
- `index.helper.mjs` - Winston logger configuration
- `connection/db.mjs` - Sequelize MySQL connection and health check helper
- `controllers/auth.controller.mjs` - login, logout, update password, get current user, and default admin creation
- `middleware/auth.middleware.mjs` - JWT cookie verification middleware
- `models/user.model.mjs` - Sequelize user model and helper methods
- `routes/auth.routes.mjs` - auth routes mount point

## 📌 Environment Variables

The application depends on these variables:

- `PORT` - server port
- `NODE_ENV` - `development` or `production`
- `CLIENT_URL` - allowed frontend origin for CORS
- `SESSION_SECRET` - Express session secret
- `JWT_SECRET` - token signing secret
- `DB_NAME` - MySQL database name
- `DB_USER` - MySQL username
- `DB_PASSWORD` - MySQL password
- `DB_HOST` - MySQL host
- `DB_PORT` - MySQL port
- `LOG_LEVEL` - logger level (`info`, `debug`, etc.)
- `ADMIN_USERNAME` - default admin username
- `ADMIN_PASSWORD` - default admin password

## 🔌 API Endpoints

### Health Check
- `GET /health`
- Returns server and database status

### Auth Routes (prefix: `/api/v1/auth`)

#### `POST /api/v1/auth/login`
Authenticate a user and issue a JWT cookie.

Request body:
```json
{
  "username": "string",
  "password": "string"
}
```

#### `POST /api/v1/auth/logout`
Clears the authentication cookie.

#### `POST /api/v1/auth/update-password`
Updates username and password for an authenticated user.

Request body:
```json
{
  "username": "string",
  "oldPassword": "string",
  "newPassword": "string",
  "newUsername": "string"
}
```

#### `GET /api/v1/auth/me`
Returns authenticated user information if the JWT cookie is valid.

## 🌐 Socket.IO Events

The server supports real-time dashboard functionality with Socket.IO.

- `join_dashboard` — join the dashboard room
- `new_order` — emit new order data from clients
- `order_update` — broadcast updated order data to dashboard clients

### Example
```js
const socket = io('http://localhost:3000', { withCredentials: true });

socket.emit('join_dashboard');
socket.on('order_update', (orderData) => {
  console.log('New order update:', orderData);
});
```

## 📁 Logging

Logs are produced via Winston and stored in:
- `logs/error.log`
- `logs/combined.log`

## ⚠️ Important Notes

- Authentication uses JWT in an HTTP-only cookie, not a session token.
- The auth middleware protects the `logout` and `update-password` routes.
- The default admin user is created on startup when `ADMIN_USERNAME` and `ADMIN_PASSWORD` are set.
- No migration scripts are currently included; Sequelize syncs models automatically.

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