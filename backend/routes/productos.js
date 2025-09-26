const express = require("express");
const router = express.Router();
const db = require("../db");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// 🔹 Configuración de multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, "../uploads"); // carpeta uploads
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + ext); // nombre único
  },
});

const upload = multer({ storage });

// 📌 Obtener todos los productos
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM productos ORDER BY id DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 📌 Crear producto con imagen
router.post("/", upload.single("imagen"), async (req, res) => {
  try {
    const { sku, nombre, descripcion, precio, stock, categoria } = req.body;
    const imagen = req.file ? `/uploads/${req.file.filename}` : null;

    const [result] = await db.query(
      "INSERT INTO productos (sku, nombre, descripcion, precio, stock, categoria, imagen, creado_at, actualizado_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())",
      [sku, nombre, descripcion, precio, stock, categoria, imagen]
    );

    const [rows] = await db.query("SELECT * FROM productos WHERE id = ?", [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 📌 Actualizar producto con imagen
router.put("/:id", upload.single("imagen"), async (req, res) => {
  try {
    const { sku, nombre, descripcion, precio, stock, categoria } = req.body;

    // Obtener imagen anterior
    const [rows] = await db.query("SELECT imagen FROM productos WHERE id = ?", [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: "Producto no encontrado" });

    let imagen = rows[0].imagen;
    if (req.file) {
      if (imagen) {
        const oldPath = path.join(__dirname, "..", imagen);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      imagen = `/uploads/${req.file.filename}`;
    }

    await db.query(
      "UPDATE productos SET sku=?, nombre=?, descripcion=?, precio=?, stock=?, categoria=?, imagen=?, actualizado_at=NOW() WHERE id=?",
      [sku, nombre, descripcion, precio, stock, categoria, imagen, req.params.id]
    );

    const [updatedRows] = await db.query("SELECT * FROM productos WHERE id = ?", [req.params.id]);
    res.json(updatedRows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 📌 Eliminar producto y su imagen
router.delete("/:id", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT imagen FROM productos WHERE id = ?", [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: "Producto no encontrado" });

    const imagen = rows[0].imagen;
    if (imagen) {
      const filePath = path.join(__dirname, "..", imagen);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await db.query("DELETE FROM productos WHERE id=?", [req.params.id]);
    res.json({ message: "Producto eliminado" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
