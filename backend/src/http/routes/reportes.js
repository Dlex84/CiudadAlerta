// Persona A — HU-2.2 Registro y seguimiento · HU-2.8 Bitácora de cambios + Modo Invitado, Borradores y Anónimos
import { created, ok } from '../router.js';

export function reportesRoutes(r, { services, auth, needs, needsAny }) {
  const canRead = needsAny(['reportes', 'read'], ['operaciones', 'read']);
  const canTransition = needsAny(['reportes', 'create'], ['operaciones', 'update']);

  // ── Rutas públicas (Modo invitado y solicitudes/borradores anónimos) ───────────
  r.get('/api/public/meta', async () => ok(await services.reports.meta()));
  r.get('/api/public/reports', async (ctx) => ok(await services.reports.listPublic(ctx.query)));
  r.get('/api/public/reports/:code', async (ctx) => ok(await services.reports.getPublic(ctx.params.code)));
  r.post('/api/public/reports', async (ctx) => created(await services.reports.createAnonymous(await ctx.json())));

  // ── Rutas autenticadas ─────────────────────────────────────────────────────────
  r.get('/api/meta/operations', auth, async () => ok(await services.reports.meta()));

  r.get('/api/reports', ...canRead, async (ctx) => ok(await services.reports.list(ctx.principal, ctx.query)));
  r.post('/api/reports', ...needs('reportes', 'create'), async (ctx) =>
    created(await services.reports.create(ctx.principal, await ctx.json())),
  );
  r.get('/api/reports/:id', ...canRead, async (ctx) => ok(await services.reports.get(ctx.principal, ctx.params.id)));
  r.post('/api/reports/:id/transitions', ...canTransition, async (ctx) =>
    ok(await services.reports.transition(ctx.principal, ctx.params.id, await ctx.json())),
  );

  // Bitácora: solo consulta. No existen rutas para modificarla ni borrarla.
  r.get('/api/changelog', ...needs('bitacora', 'read'), async (ctx) => ok(await services.changeLog.search(ctx.query)));
}