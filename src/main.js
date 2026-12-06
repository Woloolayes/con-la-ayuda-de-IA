/*
 * EntrenaLector.es — Entrenamiento visual y lectura rápida
 * Copyright (C) 2026 EntrenaLector (entrenalector@gmail.com)
 *
 * Este programa es software libre: puedes redistribuirlo y/o modificarlo bajo
 * los términos de la Licencia Pública General de Affero de GNU (AGPLv3)
 * publicada por la Free Software Foundation, ya sea la versión 3 de la
 * Licencia o (a tu elección) cualquier versión posterior.
 *
 * Deberías haber recibido una copia de la Licencia Pública General de Affero
 * de GNU junto con este programa. En caso contrario, consulta
 * <https://www.gnu.org/licenses/agpl-3.0.html>.
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { montarAplicacion } from './App.js';

const raiz = document.getElementById('root');

function mostrarRecuperacion(raizEl, err) {
  if (!raizEl) return;
  const wrap = document.createElement('main');
  wrap.style.maxWidth = '42rem';
  wrap.style.margin = '3rem auto';
  wrap.style.padding = '1.5rem';
  wrap.style.background = '#fffdf8';
  wrap.style.border = '1px solid #d6d3d1';
  wrap.style.borderRadius = '1rem';
  wrap.style.fontFamily = 'system-ui, sans-serif';

  const h1 = document.createElement('h1');
  h1.textContent = 'EntrenaLector.es — Recuperación de sesión';
  h1.style.fontSize = '1.25rem';
  h1.style.margin = '0 0 0.75rem';

  const p = document.createElement('p');
  p.textContent = `No se pudo iniciar con los datos guardados (${err?.message || 'error inesperado'}). Puedes reiniciar los datos locales para volver a cargar la aplicación.`;
  p.style.color = '#57534e';
  p.style.margin = '0 0 1rem';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Restablecer datos locales y recargar';
  btn.style.padding = '0.6rem 1rem';
  btn.style.borderRadius = '0.5rem';
  btn.style.border = '0';
  btn.style.background = '#1c1917';
  btn.style.color = '#ffffff';
  btn.style.fontWeight = '600';
  btn.style.cursor = 'pointer';
  btn.onclick = () => {
    try {
      localStorage.clear();
    } catch {
      // ignorar
    }
    window.location.reload();
  };

  wrap.append(h1, p, btn);
  raizEl.replaceChildren(wrap);
}

if (raiz) {
  try {
    montarAplicacion(raiz);
  } catch (err) {
    mostrarRecuperacion(raiz, err);
  }
}
