import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page py-20 text-center">
      <p className="text-5xl" aria-hidden>
        🧭
      </p>
      <h1 className="mt-4 text-3xl font-semibold">Deze pagina bestaat niet</h1>
      <p className="mt-2 text-ink-soft">Misschien is hij verhuisd. Begin gewoon opnieuw bij de start.</p>
      <Link href="/" className="mt-6 inline-block rounded-full bg-sea px-5 py-2.5 font-medium text-white">
        Naar de start
      </Link>
    </div>
  );
}
