import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Test · Vivaldoo" };

type Check = { name: string; ok: boolean; detail: string };

async function runChecks(): Promise<Check[]> {
  await connection(); // run on every request, never at build time
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const checks: Check[] = [
    {
      name: "NEXT_PUBLIC_SUPABASE_URL",
      ok: Boolean(url),
      detail: url ?? "no definida",
    },
    {
      name: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      ok: Boolean(key),
      detail: key ? `${key.slice(0, 16)}…` : "no definida",
    },
  ];
  if (!url || !key) return checks;

  // Auth service reachable with this project's key.
  try {
    const t0 = Date.now();
    const res = await fetch(`${url}/auth/v1/health`, {
      headers: { apikey: key },
      cache: "no-store",
    });
    checks.push({
      name: "Supabase Auth",
      ok: res.ok,
      detail: `HTTP ${res.status} · ${Date.now() - t0} ms`,
    });
  } catch (e) {
    checks.push({ name: "Supabase Auth", ok: false, detail: (e as Error).message });
  }

  // Server client (cookies + @supabase/ssr) works and reads the session.
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();
    checks.push({
      name: "Cliente servidor (@supabase/ssr)",
      ok: !error,
      detail: error
        ? error.message
        : data?.claims
          ? `sesión: ${data.claims.email ?? data.claims.sub}`
          : "OK · sin sesión iniciada",
    });
  } catch (e) {
    checks.push({
      name: "Cliente servidor (@supabase/ssr)",
      ok: false,
      detail: (e as Error).message,
    });
  }

  return checks;
}

async function Checks() {
  const checks = await runChecks();
  const allOk = checks.every((c) => c.ok);
  return (
    <>
      <p className={`font-medium ${allOk ? "text-green-600" : "text-amber-600"}`}>
        {allOk ? "Todo correcto ✓" : "Hay comprobaciones con fallos"}
      </p>
      <ul className="divide-y rounded-lg border">
        {checks.map((c) => (
          <li key={c.name} className="flex items-start gap-3 p-3 text-sm">
            <span
              className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${c.ok ? "bg-green-500" : "bg-red-500"}`}
            />
            <div className="min-w-0">
              <p className="font-mono">{c.name}</p>
              <p className="break-all text-zinc-500">{c.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

async function Deployment() {
  await connection();
  const rows: [string, string][] = [
    ["Entorno", process.env.VERCEL_ENV ?? "local"],
    ["Rama", process.env.VERCEL_GIT_COMMIT_REF ?? "—"],
    ["Commit", process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "—"],
    ["Región", process.env.VERCEL_REGION ?? "—"],
    ["Hora del servidor", new Date().toISOString()],
  ];
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-lg border p-3 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-zinc-500">{k}</dt>
          <dd className="font-mono">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function TestPage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-6 p-8">
      <h1 className="text-2xl font-bold">Página de prueba</h1>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">Supabase</h2>
        <Suspense fallback={<p className="text-sm text-zinc-500">Comprobando…</p>}>
          <Checks />
        </Suspense>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">Despliegue (Vercel)</h2>
        <Suspense fallback={<p className="text-sm text-zinc-500">Cargando…</p>}>
          <Deployment />
        </Suspense>
      </section>
    </main>
  );
}
