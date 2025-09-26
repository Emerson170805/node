import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";

export const metadata = {
  title: "Gestión de Productos",
  description: "CRUD con Next.js + Bootstrap 5",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
          <div className="container">
            <a className="navbar-brand fw-bold" href="/productos">
              Gestión de Productos
            </a>
            <div>
              <a className="btn btn-light me-2" href="/productos">
                Productos
              </a>
              <a className="btn btn-warning" href="/productos/nuevo">
                Nuevo
              </a>
            </div>
          </div>
        </nav>
        <main className="container py-4">{children}</main>
      </body>
    </html>
  );
}
