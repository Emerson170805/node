const express = require("express");
const cors = require("cors");
const path = require("path");
const productosRoutes = require("./routes/productos");

const app = express();
app.use(cors());
app.use(express.json());

// Carpeta uploads pública
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Rutas
app.use("/productos", productosRoutes);

// Iniciar servidor
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
