const express = require("express");
const router = express.Router();
const db = require("../db");
const multer = require("multer");
const path = require("path");

// 📌 Configuración de Multer para guardar imágenes en /uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});
const upload = multer({ storage });

// 📌 Obtener productos
router.get("/", (req, res) => {
  const sql = "SELECT * FROM productos ORDER BY id DESC";
  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: "Error al obtener productos" });
    res.json(result);
  });
});

// 📌 Crear producto con imagen
router.post("/", upload.single("imagen"), (req, res) => {
  const { sku, nombre, descripcion, precio, stock, categoria } = req.body;
  const imagen = req.file ? "/uploads/" + req.file.filename : null;

  const sql = `
    INSERT INTO productos (sku, nombre, descripcion, precio, stock, categoria, imagen, creado_at, actualizado_at) 
    VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
  `;
  db.query(sql, [sku, nombre, descripcion, precio, stock, categoria, imagen], (err, result) => {
    if (err) return res.status(500).json({ error: "Error al crear producto" });
    res.json({ id: result.insertId, sku, nombre, descripcion, precio, stock, categoria, imagen });
  });
});

// 📌 Actualizar producto con posible nueva imagen
router.put("/:id", upload.single("imagen"), (req, res) => {
  const { id } = req.params;
  const { sku, nombre, descripcion, precio, stock, categoria } = req.body;
  const imagen = req.file ? "/uploads/" + req.file.filename : req.body.imagen; // si no sube nueva, mantiene la anterior

  const sql = `
    UPDATE productos 
    SET sku = ?, nombre = ?, descripcion = ?, precio = ?, stock = ?, categoria = ?, imagen = ?, actualizado_at = NOW()
    WHERE id = ?
  `;
  db.query(sql, [sku, nombre, descripcion, precio, stock, categoria, imagen, id], (err, result) => {
    if (err) return res.status(500).json({ error: "Error al actualizar producto" });
    res.json({ message: "✅ Producto actualizado correctamente", imagen });
  });
});

// 📌 Eliminar producto
router.delete("/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM productos WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ error: "Error al eliminar producto" });
    res.json({ message: "🗑️ Producto eliminado correctamente" });
  });
});

module.exports = router;
