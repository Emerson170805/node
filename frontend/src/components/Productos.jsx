"use client";
import { useState, useEffect } from "react";
import "../styles/productos.css";



export default function Productos() {
  const [productos, setProductos] = useState([]);
  const [formData, setFormData] = useState({
    sku: "",
    nombre: "",
    descripcion: "",
    precio: "",
    stock: "",
    categoria: "",
    imagen: null,
  });
  const [editId, setEditId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [preview, setPreview] = useState(null);

  const cargarProductos = () => {
    fetch("http://localhost:3001/productos")
      .then((res) => res.json())
      .then((data) => setProductos(data))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "imagen") {
      const file = files[0];
      setFormData({ ...formData, imagen: file });
      if (file) setPreview(URL.createObjectURL(file));
      else setPreview(null);
    } else setFormData({ ...formData, [name]: value });
  };

  const nuevoProducto = () => {
    setFormData({ sku: "", nombre: "", descripcion: "", precio: "", stock: "", categoria: "", imagen: null });
    setPreview(null);
    setEditId(null);
    setShowModal(true);
  };

  const editarProducto = () => {
    if (!selectedId) return alert("Selecciona una fila para editar");
    const producto = productos.find((p) => p.id === selectedId);
    setEditId(producto.id);
    setFormData({
      sku: producto.sku,
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: producto.precio,
      stock: producto.stock,
      categoria: producto.categoria,
      imagen: null,
    });
    setPreview(producto.imagen ? `http://localhost:3001${producto.imagen}` : null);
    setShowModal(true);
  };

  const guardarProducto = async (e) => {
    e.preventDefault();
    const data = new FormData();
    for (const key in formData) {
      if (formData[key] !== null) data.append(key, formData[key]);
    }

    let url = "http://localhost:3001/productos";
    let method = "POST";
    if (editId) {
      url = `http://localhost:3001/productos/${editId}`;
      method = "PUT";
    }

    try {
      const res = await fetch(url, { method, body: data });
      const producto = await res.json();

      if (editId) setProductos(productos.map((p) => (p.id === editId ? producto : p)));
      else setProductos([producto, ...productos]);

      setShowModal(false);
      setEditId(null);
      setFormData({ sku: "", nombre: "", descripcion: "", precio: "", stock: "", categoria: "", imagen: null });
      setPreview(null);
      setSelectedId(producto.id);
    } catch (err) {
      console.error(err);
    }
  };

  const eliminarProducto = async () => {
    if (!selectedId) return alert("Selecciona una fila para eliminar");
    if (!confirm("¿Deseas eliminar este producto?")) return;
    await fetch(`http://localhost:3001/productos/${selectedId}`, { method: "DELETE" });
    setProductos(productos.filter((p) => p.id !== selectedId));
    setSelectedId(null);
  };

  return (
    <div>
      <div>
        <h3>Productos</h3>
        <button onClick={nuevoProducto}>Agregar</button>
        <button onClick={editarProducto} disabled={!selectedId}>Editar</button>
        <button onClick={eliminarProducto} disabled={!selectedId}>Eliminar</button>
      </div>

      <table border="1">
        <thead>
          <tr>
            <th>ID</th>
            <th>Imagen</th>
            <th>SKU</th>
            <th>Nombre</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Categoría</th>
          </tr>
        </thead>
        <tbody>
          {productos.length > 0 ? productos.map((p) => (
            <tr
              key={p.id}
              style={{ backgroundColor: selectedId === p.id ? "#d3d3d3" : "white", cursor: "pointer" }}
              onClick={() => setSelectedId(p.id)}
            >
              <td>{p.id}</td>
              <td>{p.imagen ? <img src={`http://localhost:3001${p.imagen}`} alt={p.nombre} width="50" /> : "Sin imagen"}</td>
              <td>{p.sku}</td>
              <td>{p.nombre}</td>
              <td>{p.precio}</td>
              <td>{p.stock}</td>
              <td>{p.categoria}</td>
            </tr>
          )) : (
            <tr>
              <td colSpan="7">No hay productos registrados</td>
            </tr>
          )}
        </tbody>
      </table>

      {showModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div style={{ backgroundColor: "white", margin: "50px auto", padding: "20px", width: "400px" }}>
            <form onSubmit={guardarProducto}>
              <h4>{editId ? "Editar Producto" : "Nuevo Producto"}</h4>
              <input name="sku" placeholder="SKU" value={formData.sku} onChange={handleChange} required />
              <input name="nombre" placeholder="Nombre" value={formData.nombre} onChange={handleChange} required />
              <textarea name="descripcion" placeholder="Descripción" value={formData.descripcion} onChange={handleChange} required />
              <input type="number" name="precio" placeholder="Precio" value={formData.precio} onChange={handleChange} required />
              <input type="number" name="stock" placeholder="Stock" value={formData.stock} onChange={handleChange} required />
              <input name="categoria" placeholder="Categoría" value={formData.categoria} onChange={handleChange} required />
              <input type="file" name="imagen" onChange={handleChange} />
              {preview && <img src={preview} alt="Preview" width="100" />}
              <div>
                <button type="button" onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit">{editId ? "Guardar" : "Agregar"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
