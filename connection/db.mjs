import { Sequelize } from "sequelize";

/**
 * ----------------------------------------
 * 🗄️ DATABASE CONFIGURATION (SEQUELIZE)
 * ----------------------------------------
 * Creates a Sequelize instance using environment variables.
 * This is used across the app for DB operations.
 */
const sequelize = new Sequelize(
  process.env.DB_NAME, // Database name
  process.env.DB_USER, // Username
  process.env.DB_PASSWORD, // Password
  {
    host: process.env.DB_HOST, // DB host (Aiven host)
    port: Number(process.env.DB_PORT) || 3306, // Default MySQL port
    dialect: "mysql",
    logging: false, // Disable SQL logs (enable in dev if needed)

    pool: {
      max: 10, // max connections
      min: 0,
      acquire: 30000, // max time (ms) to get connection
      idle: 10000, // max idle time
    },

    dialectOptions: {
      connectTimeout: 10000, // connection timeout
    },
  },
);

/**
 * ----------------------------------------
 * 🧪 CHECK DATABASE CONNECTION
 * ----------------------------------------
 * Used in health check endpoint
 *
 * @returns {Promise<boolean>} true if DB is reachable, false otherwise
 */
export const checkDbConnection = async () => {
  try {
    await sequelize.authenticate(); // tries to connect
    return true;
  } catch (error) {
    return false;
  }
};

export default sequelize;
