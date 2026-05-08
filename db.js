const mysql = require('mysql2');
require('dotenv').config();

// Create a connection pool for better performance
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Use promise-based queries
const promisePool = pool.promise();

// Initialize the database and create the schools table if it doesn't exist
async function initializeDatabase() {
    try {
        // Create database if it doesn't exist
        const tempConnection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            port: process.env.DB_PORT || 3306
        }).promise();

        await tempConnection.query(
            `CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\``
        );
        await tempConnection.end();

        // Create the schools table
        const createTableQuery = `
            CREATE TABLE IF NOT EXISTS schools (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                address VARCHAR(255) NOT NULL,
                latitude FLOAT NOT NULL,
                longitude FLOAT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        await promisePool.query(createTableQuery);
        console.log('✅ Database initialized and schools table is ready.');
    } catch (error) {
        console.error('❌ Error initializing database:', error.message);
        process.exit(1);
    }
}

module.exports = { promisePool, initializeDatabase };
