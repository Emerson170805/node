const mysql = require("mysql2/promise"); // 🔹 versión promise

// Configuración del pool
const pool = mysql.createPool({
  host: "localhost",
  user: "emerson",
  password: "77127859",
  database: "usuarios",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Verificar conexión inicial
pool.getConnection()
  .then(connection => {
    console.log("✅ Conectado a MySQL con pool (promise)");
    connection.release();
  })
  .catch(err => {
    console.error("❌ Error al conectar a MySQL:", err.message);
  });

module.exports = pool;
