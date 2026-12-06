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

import { obtenerCategoria } from '../apps/registro.js';
import { h } from '../utils/dom.js';
import { icono } from '../utils/iconos.js';

export function VistaResultados({
  resultado,
  alRepetir,
  alAbrirControles,
  alVolverCategoria,
  alVolverInicio,
}) {
  const categoria = obtenerCategoria(resultado.appId);
  const { metrics, scorePercent } = resultado;

  const crearFila = (etiqueta, valor, color = '#1c1917') =>
    h(
      'div',
      { className: 'result-row' },
      h('span', { style: { fontSize: '0.875rem', fontWeight: '500', color: '#57534e' } }, etiqueta),
      h('span', { style: { fontSize: '1.25rem', fontWeight: '700', color } }, String(valor)),
    );

  let filasMetricas;
  if (resultado.appId === 'busqueda') {
    filasMetricas = [
      crearFila('TOTAL ELEMENTOS', metrics.totalMuestras),
      crearFila('SEGUNDOS', `${metrics.segundos ?? 0} s`),
      crearFila('HAS PULSADO POR ERROR', metrics.fallos, '#b91c1c'),
    ];
  } else if (resultado.appId === 'flash' || resultado.appId === 'flash_traidor') {
    filasMetricas = [
      crearFila('TOTAL CIFRAS', metrics.totalMuestras),
      crearFila('ACIERTOS EXACTOS', metrics.aciertos ?? 0, '#047857'),
      crearFila('FALLOS', metrics.fallos, '#b91c1c'),
      h(
        'div',
        { className: 'result-row' },
        h('span', { style: { fontSize: '0.875rem', fontWeight: '500', color: '#57534e' } }, 'EXPOSICIÓN'),
        h(
          'span',
          { style: { fontSize: '1rem', fontWeight: '700', color: '#1c1917' } },
          `${metrics.tamanofijacion} dígitos · ${metrics.tiempoExposicion} ms`,
        ),
      ),
    ];
  } else {
    filasMetricas = [
      crearFila('TOTAL MUESTRAS', metrics.totalMuestras),
      crearFila('ACIERTOS', metrics.aciertos ?? 0, '#047857'),
      crearFila('SE TE HAN PASADO', metrics.pasadas ?? 0, '#b45309'),
      crearFila('HAS PULSADO CUANDO NO TOCABA', metrics.fallos, '#b91c1c'),
    ];
  }

  return h(
    'main',
    { className: 'container-sm' },
    h(
      'section',
      { className: 'paper-board card-panel-lg stack-lg' },
      h(
        'div',
        { className: 'section-header-sm stack-xs' },
        h(
          'div',
          { className: 'kicker' },
          `Resultados · ${categoria.titulo} · ${
            resultado.mode === 'competicion' ? 'Competición' : 'Entrenamiento'
          }`,
        ),
        h('h1', { className: 'title-xl' }, 'Prueba finalizada'),
        h('p', { className: 'text-sm-muted' }, `Usuario: ${resultado.playerName}`),
      ),
      h(
        'div',
        { className: 'font-mono-tabular' },
        ...filasMetricas,
        h(
          'div',
          { className: 'flex-between', style: { paddingTop: '1.25rem' } },
          h('span', { style: { fontSize: '1rem', fontWeight: '700' } }, 'TU NIVEL HA SIDO DEL'),
          h('span', { style: { fontSize: '2.25rem', fontWeight: '800', color: '#b45309' } }, `${scorePercent}%`),
        ),
      ),
      h(
        'div',
        { className: 'grid-2-sm' },
        h(
          'button',
          { type: 'button', className: 'btn btn-dark', onClick: alRepetir },
          icono('RotateCcw', 16),
          h('span', null, 'Repetir prueba'),
        ),
        resultado.mode === 'practica'
          ? h(
              'button',
              { type: 'button', className: 'btn btn-outline', onClick: alAbrirControles },
              icono('Sliders', 16),
              h('span', null, 'Ajustar controles'),
            )
          : null,
        h(
          'button',
          { type: 'button', className: 'btn btn-outline', onClick: alVolverCategoria },
          h('span', null, `Volver a ${categoria.titulo}`),
        ),
        h(
          'button',
          { type: 'button', className: 'btn btn-outline', onClick: alVolverInicio },
          icono('Home', 16),
          h('span', null, 'Menú principal'),
        ),
      ),
    ),
  );
}
