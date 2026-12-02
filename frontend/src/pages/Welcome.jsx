import React from 'react';
import { navigate } from '../router.jsx';

// Pantalla 01 del prototipo + Modo invitado y reporte anónimo
export default function Welcome() {
  return (
    <div className="auth-wrap">
      <div className="phone-card stack center">
        <div className="brand-hero">
          <div className="logo" aria-hidden="true">!</div>
          <h1>CiudadAlerta</h1>
          <p style={{ fontWeight: 700, margin: '6px 0 0' }}>Tu comunidad, más conectada</p>
          <p className="muted">Reporta problemas, descubre incidencias y conoce su seguimiento.</p>
        </div>
        <button className="btn block" onClick={() => navigate('/registro')}>Comenzar</button>
        <button className="btn ghost block" onClick={() => navigate('/login')}>Ya tengo una cuenta</button>
        <hr style={{ width: '100%', border: 0, borderTop: '1px solid var(--border, #e2e8f0)', margin: '4px 0' }} />
        <button className="btn ghost block" onClick={() => navigate('/invitado')}>Explorar como invitado / Reporte anónimo</button>
      </div>
    </div>
  );
}