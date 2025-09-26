const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
const PORT = 3000;

// ==============================
// 🔹 Middlewares
// ==============================
app.use(cors());
app.use(bodyParser.json());

// 📌 Servir la carpeta /uploads para las imágenes
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ==============================
// 🔹 Rutas API
// ==============================
const productosRoutes = require("./routes/productos");
const usuariosRoutes = require("./routes/usuarios");

app.use("/productos", productosRoutes);
app.use("/usuarios", usuariosRoutes);

// ==============================
// 🔹 Servir frontend (carpeta public)
// ==============================
app.use(express.static(path.join(__dirname, "public")));

// ==============================
// 🔹 Iniciar servidor
// ==============================
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📂 Archivos estáticos: http://localhost:${PORT}/index.html`);
  console.log(`📂 Usuarios frontend: http://localhost:${PORT}/usuarios.html`);
  console.log(`📂 Imágenes subidas: http://localhost:${PORT}/uploads/ejemplo.png`);
});
