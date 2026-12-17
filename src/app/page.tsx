import { Suspense } from "react";
import { connection } from "next/server";

async function supabaseStatus() {
  await connection(); // render per request, not at build time
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    return { ok: false, text: "Faltan las variables de entorno de Supabase" };
  }
  try {
    // Pings the Auth service with the project's key: confirms URL and key.
    const res = await fetch(`${url}/auth/v1/health`, {
      headers: { apikey: key },
      cache: "no-store",
    });
    if (!res.ok) return { ok: false, text: `Supabase respondió ${res.status}` };
    return { ok: true, text: "Conectado a Supabase" };
  } catch (e) {
    return { ok: false, text: `Error: ${(e as Error).message}` };
  }
}

async function Status() {
  const status = await supabaseStatus();
  return (
    <>
      <span
        className={`h-2.5 w-2.5 rounded-full ${status.ok ? "bg-green-500" : "bg-amber-500"}`}
      />
      {status.text}
    </>
  );
}

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-4xl font-bold">Vivaldoo</h1>
      <p className="text-zinc-500">Next.js · Supabase · Vercel</p>
      <div className="flex items-center gap-2 rounded-full border px-4 py-2 text-sm">
        <Suspense fallback="Comprobando Supabase…">
          <Status />
        </Suspense>
      </div>
    </main>
  );
}
