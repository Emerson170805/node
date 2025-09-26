const mysql = require("mysql2");

// Configuración del pool
const pool = mysql.createPool({
  host: "localhost",
  user: "emerson",
  password: "77127859",
  database: "usuarios",
  waitForConnections: true,
  connectionLimit: 10, // hasta 10 conexiones simultáneas
  queueLimit: 0
});

// Verificar conexión inicial
pool.getConnection((err, connection) => {
  if (err) {
    console.error("❌ Error al conectar a MySQL:", err.message);
  } else {
    console.log("✅ Conectado a MySQL con pool");
    connection.release(); // liberar conexión
  }
});

module.exports = pool;
