const sql = require("mssql");

// Reads the connection string from .env
const dbConfig = {
    connectionString: process.env.DB_CONNECTION_STRING,
    options: {
        encrypt: true
    }
};

async function connectToDatabase() {
    try {
        const pool = await sql.connect(process.env.DB_CONNECTION_STRING);
        console.log("Connected to Azure SQL Database!");
        return pool;
    } catch (err) {
        console.error("Database connection failed:", err);
    }
}

module.exports = connectToDatabase;