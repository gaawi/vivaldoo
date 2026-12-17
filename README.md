# Vivaldoo

Next.js (App Router) + Supabase + Vercel.

## Desarrollo local

```bash
cp .env.example .env.local   # rellena con los datos de tu proyecto Supabase
npm install
npm run dev
```

## Estructura

- `src/lib/supabase/client.ts` – cliente para Client Components
- `src/lib/supabase/server.ts` – cliente para Server Components / Actions / Route Handlers
- `src/lib/supabase/proxy.ts` + `src/proxy.ts` – refresca la sesión de auth en cada petición
- `supabase/migrations/` – migraciones SQL de la base de datos
- `src/lib/supabase/database.types.ts` – tipos generados del esquema (regenerar tras cada migración)
- `docs/spec.md` – especificación de la fase 1

## Variables de entorno

| Variable | Dónde se obtiene |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys (publishable / anon) |

## Despliegue en Vercel

1. vercel.com → **Add New → Project** → importa `gaawi/vivaldoo`.
2. Añade las variables de entorno de arriba (o instala la integración de Supabase en Vercel, que las crea sola).
3. Cada push a `main` despliega a producción; cada rama/PR obtiene un preview.
