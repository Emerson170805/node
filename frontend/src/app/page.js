import Link from "next/link";

export default function Home() {
  return (
    <div>
      <h2 className="mb-4">Bienvenido</h2>
      <Link href="/productos" className="text-blue-600 underline">
        Ver productos
      </Link>
    </div>
  );
}
