const express = require("express");
const router = express.Router();
const db = require("../db");
const bcrypt = require("bcrypt");

// 📌 Obtener todos los usuarios
router.get("/", (req, res) => {
  const sql = "SELECT id, nombre, email, rol, creado_at, actualizado_at FROM usuarios ORDER BY id DESC";
  db.query(sql, (err, result) => {
    if (err) {
      console.error("❌ Error al obtener usuarios:", err);
      return res.status(500).json({ error: "Error al obtener usuarios" });
    }
    res.json(result);
  });
});

// 📌 Crear usuario
router.post("/", async (req, res) => {
  const { nombre, email, password, rol } = req.body;

  if (!nombre || !email || !password) {
    return res.status(400).json({ error: "Nombre, email y password son requeridos" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql = `
      INSERT INTO usuarios (nombre, email, password, rol) 
      VALUES (?, ?, ?, ?)
    `;
    db.query(sql, [nombre, email, hashedPassword, rol || "cliente"], (err, result) => {
      if (err) {
        console.error("❌ Error al crear usuario:", err);
        return res.status(500).json({ error: "Error al crear usuario" });
      }
      res.json({ id: result.insertId, nombre, email, rol: rol || "cliente" });
    });
  } catch (err) {
    res.status(500).json({ error: "Error interno al crear usuario" });
  }
});

// 📌 Actualizar usuario
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { nombre, email, password, rol } = req.body;

  if (!nombre || !email) {
    return res.status(400).json({ error: "Nombre y email son requeridos" });
  }

  let sql, params;
  if (password) {
    const hashedPassword = await bcrypt.hash(password, 10);
    sql = `
      UPDATE usuarios 
      SET nombre = ?, email = ?, password = ?, rol = ?, actualizado_at = NOW()
      WHERE id = ?
    `;
    params = [nombre, email, hashedPassword, rol || "cliente", id];
  } else {
    sql = `
      UPDATE usuarios 
      SET nombre = ?, email = ?, rol = ?, actualizado_at = NOW()
      WHERE id = ?
    `;
    params = [nombre, email, rol || "cliente", id];
  }

  db.query(sql, params, (err) => {
    if (err) {
      console.error("❌ Error al actualizar usuario:", err);
      return res.status(500).json({ error: "Error al actualizar usuario" });
    }
    res.json({ message: "✅ Usuario actualizado correctamente" });
  });
});

// 📌 Eliminar usuario
router.delete("/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM usuarios WHERE id = ?";
  db.query(sql, [id], (err) => {
    if (err) {
      console.error("❌ Error al eliminar usuario:", err);
      return res.status(500).json({ error: "Error al eliminar usuario" });
    }
    res.json({ message: "🗑️ Usuario eliminado correctamente" });
  });
});

module.exports = router;
