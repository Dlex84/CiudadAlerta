import React, { useEffect, useState } from 'react';
import { api, qs } from '../api.js';
import { Alert, Field, fmtDate } from '../components/ui.jsx';
import { StatusChip, typeIcon } from '../ops.jsx';
import { Link } from '../router.jsx';

export default function GuestPortal() {
  const [tab, setTab] = useState('explorar'); // 'explorar' | 'nuevo' | 'rastrear'
  const [meta, setMeta] = useState(null);
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Formulario anónimo / borrador
  const [form, setForm] = useState({ typeCode: '', title: '', description: '', location: '', contactNote: '' });
  const [busy, setBusy] = useState(false);

  // Seguimiento público por código
  const [trackCode, setTrackCode] = useState('');
  const [tracked, setTracked] = useState(null);

  useEffect(() => {
    api.get('/public/meta').then(setMeta).catch(() => {});
  }, []);

  useEffect(() => {
    api.get(`/public/reports${qs({ q: search, typeCode: typeFilter, limit: 30 })}`)
      .then((d) => setReports(d.items))
      .catch((e) => setError(e.message));
  }, [search, typeFilter]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submitAnonymous(asDraft) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const created = await api.post('/public/reports', { ...form, asDraft });
      setForm({ typeCode: '', title: '', description: '', location: '', contactNote: '' });
      setNotice(
        asDraft
          ? `Borrador anónimo guardado con el código temporal #${created.code}. Guárdalo para consultarlo o esperar su validación.`
          : `¡Solicitud anónima enviada! Tu código de seguimiento es #${created.code}.`
      );
      setTrackCode(created.code);
      setTab('rastrear');
      const detail = await api.get(`/public/reports/${encodeURIComponent(created.code)}`);
      setTracked(detail);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleTrack(e) {
    e.preventDefault();
    setError('');
    setTracked(null);
    try {
      const detail = await api.get(`/public/reports/${encodeURIComponent(trackCode)}`);
      setTracked(detail);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="phone-shell">
      <header className="topbar">
        <div>
          <span className="chip">Modo invitado</span>
          <h1 style={{ margin: '4px 0 0', fontSize: 20 }}>CiudadAlerta</h1>
        </div>
        <div className="row">
          <Link to="/login" className="btn ghost sm">Iniciar sesión</Link>
          <Link to="/registro" className="btn sm">Crear cuenta</Link>
        </div>
      </header>

      <main className="phone-body stack">
        <div className="chips" role="tablist">
          <button type="button" className={`chip-btn ${tab === 'explorar' ? 'active' : ''}`} onClick={() => setTab('explorar')}>
            Explorar reportes
          </button>
          <button type="button" className={`chip-btn ${tab === 'nuevo' ? 'active' : ''}`} onClick={() => setTab('nuevo')}>
            + Reporte anónimo
          </button>
          <button type="button" className={`chip-btn ${tab === 'rastrear' ? 'active' : ''}`} onClick={() => setTab('rastrear')}>
            Rastrear código
          </button>
        </div>

        <Alert kind="ok">{notice}</Alert>
        <Alert>{error}</Alert>

        {tab === 'explorar' && (
          <div className="stack">
            <div className="card stack">
              <Field label="Buscar incidencia" placeholder="Ej.: Luz, basura, CA-0001..." value={search} onChange={(e) => setSearch(e.target.value)} />
              <Field label="Filtrar por categoría">
                <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                  <option value="">Todas las categorías</option>
                  {meta?.types.map((t) => (
                    <option key={t.code} value={t.code}>{t.name}</option>
                  ))}
                </select>
              </Field>
            </div>

            {reports.length === 0 && <div className="card muted center">No hay reportes públicos disponibles.</div>}
            <div className="list">
              {reports.map((r) => (
                <div key={r.id} className="card stack" style={{ cursor: 'pointer' }} onClick={() => { setTrackCode(r.code); setTab('rastrear'); api.get(`/public/reports/${r.code}`).then(setTracked); }}>
                  <div className="row-between">
                    <b>{typeIcon(r.typeCode)} {r.title}</b>
                    <StatusChip report={r} />
                  </div>
                  <small className="muted">#{r.code} · {r.location} · {fmtDate(r.createdAt)}</small>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'nuevo' && (
          <div className="card stack">
            <div>
              <h2 className="h2" style={{ margin: 0 }}>Solicitud ciudadana anónima</h2>
              <p className="muted" style={{ margin: '4px 0 0' }}>No necesitas iniciar sesión ni compartir tu identidad.</p>
            </div>

            <Field label="Categoría">
              <select required value={form.typeCode} onChange={set('typeCode')}>
                <option value="">Elige una categoría…</option>
                {meta?.types.map((t) => (
                  <option key={t.code} value={t.code}>{t.name}</option>
                ))}
              </select>
            </Field>

            <Field label="Título del problema" placeholder="Ej.: Fuga de agua en esquina" required value={form.title} onChange={set('title')} />
            <Field label="Ubicación o referencia" placeholder="Calle principal, sector..." required value={form.location} onChange={set('location')} />
            <Field label="Descripción">
              <textarea rows={4} placeholder="Describe qué ocurre..." required value={form.description} onChange={set('description')} />
            </Field>
            <Field label="Contacto opcional (solo visible para el equipo)" placeholder="Teléfono o correo (opcional)" value={form.contactNote} onChange={set('contactNote')} />

            <button type="button" className="btn block" disabled={busy} onClick={() => submitAnonymous(false)}>
              {busy ? 'Enviando…' : 'Enviar solicitud anónima'}
            </button>
            <button type="button" className="btn ghost block" disabled={busy} onClick={() => submitAnonymous(true)}>
              Guardar como borrador (pendiente de validar)
            </button>
          </div>
        )}

        {tab === 'rastrear' && (
          <div className="stack">
            <form className="card stack" onSubmit={handleTrack}>
              <Field label="Código de reporte o borrador" placeholder="Ej.: CA-0001 o BORR-A1B2C3" required value={trackCode} onChange={(e) => setTrackCode(e.target.value)} />
              <button className="btn block">Consultar estado</button>
            </form>

            {tracked && (
              <div className="card stack">
                <div className="row-between">
                  <b>{typeIcon(tracked.report.typeCode)} {tracked.report.title}</b>
                  <StatusChip report={tracked.report} />
                </div>
                <dl className="review">
                  <dt>Código</dt><dd>#{tracked.report.code}</dd>
                  <dt>Categoría</dt><dd>{tracked.report.typeName}</dd>
                  <dt>Ubicación</dt><dd>{tracked.report.location}</dd>
                  <dt>Descripción</dt><dd>{tracked.report.description}</dd>
                  <dt>Autor</dt><dd>{tracked.report.createdBy.name}</dd>
                </dl>
                <ol className="timeline">
                  {tracked.history.map((h, i) => (
                    <li key={i} className="done">
                      <b>{h.label}</b>
                      <small className="muted">{fmtDate(h.createdAt)}</small>
                      {h.reason && <small>{h.reason}</small>}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}