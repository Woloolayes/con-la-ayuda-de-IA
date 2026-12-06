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

import { CATEGORIAS, obtenerCategoria } from '../apps/registro.js';
import { h } from '../utils/dom.js';
import { icono } from '../utils/iconos.js';

function formatearDetalle(categoriaId, m) {
  if (!m) return '—';
  if (categoriaId === 'busqueda') {
    return `${m.totalMuestras ?? 0} elem. · ${m.segundos ?? 0}s · ${m.fallos ?? 0} err.`;
  }
  if (categoriaId === 'flash' || categoriaId === 'flash_traidor') {
    return `${m.aciertos ?? 0}/${m.totalMuestras ?? 0} aciertos · ${m.fallos ?? 0} fallos`;
  }
  return `${m.aciertos ?? 0}/${m.totalMuestras ?? 0} aciertos · ${m.pasadas ?? 0} pasadas · ${m.fallos ?? 0} fallos`;
}

export function VistaPodio({
  esOlimpiada,
  categoriaId,
  nivelDificultad,
  resultadosEvento,
  alRepetir,
  alVolverMenu,
  alVolverInicio,
}) {
  const titulo = esOlimpiada
    ? `Clasificación Final · Olimpiada (Nivel ${nivelDificultad})`
    : `Clasificación Final · ${obtenerCategoria(categoriaId).titulo} (Nivel ${nivelDificultad})`;

  const mapaParticipantes = new Map();
  for (const r of resultadosEvento) {
    if (!mapaParticipantes.has(r.indiceJugador)) {
      mapaParticipantes.set(r.indiceJugador, {
        indiceJugador: r.indiceJugador,
        nombre: r.nombreJugador,
        porCategoria: {},
        lista: [],
        metrics: null,
      });
    }
    const entrada = mapaParticipantes.get(r.indiceJugador);
    entrada.porCategoria[r.categoriaId] = r.scorePercent;
    entrada.lista.push(r.scorePercent);
    entrada.metrics = r.metrics || null;
  }

  const clasificacion = Array.from(mapaParticipantes.values())
    .map((item) => {
      const suma = item.lista.reduce((acc, v) => acc + v, 0);
      const media = item.lista.length > 0 ? Math.trunc(suma / item.lista.length) : 0;
      return { ...item, media };
    })
    .sort((a, b) => {
      if (b.media !== a.media) return b.media - a.media;
      if (!esOlimpiada) {
        const fallosA = a.metrics?.fallos ?? 0;
        const fallosB = b.metrics?.fallos ?? 0;
        if (fallosA !== fallosB) return fallosA - fallosB;
        if (categoriaId === 'busqueda') {
          const segA = a.metrics?.segundos ?? 0;
          const segB = b.metrics?.segundos ?? 0;
          if (segA !== segB) return segA - segB;
        }
        return (b.metrics?.aciertos ?? 0) - (a.metrics?.aciertos ?? 0);
      }
      return 0;
    });

  return h(
    'main',
    { className: 'container-xl' },
    h(
      'section',
      { className: 'paper-board card-panel-lg stack-md' },
      h(
        'div',
        { className: 'section-header-sm stack-xs' },
        h(
          'div',
          { className: 'flex-row kicker' },
          icono('Trophy', 16, '#92400e'),
          h('span', null, esOlimpiada ? 'Olimpiada completada' : 'Fase de competición completada'),
        ),
        h('h1', { className: 'title-xl' }, titulo),
      ),
      h(
        'div',
        { className: 'table-wrap' },
        h(
          'table',
          { className: 'data-table' },
          h(
            'thead',
            null,
            h(
              'tr',
              null,
              h('th', null, 'Puesto'),
              h('th', null, 'Jugador'),
              esOlimpiada
                ? CATEGORIAS.map((cat) => h('th', { className: 'text-right' }, cat.titulo))
                : h('th', null, 'Detalle'),
              h('th', { className: 'text-right' }, esOlimpiada ? 'Media Olímpica' : 'Resultado'),
            ),
          ),
          h(
            'tbody',
            { className: 'tabular-nums' },
            clasificacion.map((fila, idx) =>
              h(
                'tr',
                { className: idx === 0 ? 'row-winner' : '' },
                h('td', { className: 'font-mono-tabular', style: { fontWeight: '700' } }, `${idx + 1}º`),
                h('td', { style: { fontWeight: '600' } }, fila.nombre),
                esOlimpiada
                  ? CATEGORIAS.map((cat) =>
                      h(
                        'td',
                        { className: 'text-right font-mono-tabular', style: { color: '#44403c' } },
                        fila.porCategoria[cat.id] !== undefined ? `${fila.porCategoria[cat.id]}%` : '—',
                      ),
                    )
                  : h('td', { className: 'text-xs-muted font-mono-tabular' }, formatearDetalle(categoriaId, fila.metrics)),
                h(
                  'td',
                  {
                    className: 'text-right font-mono-tabular',
                    style: { fontSize: '1.125rem', fontWeight: '800', color: '#92400e' },
                  },
                  `${fila.media}%`,
                ),
              ),
            ),
          ),
        ),
      ),
      h(
        'div',
        { className: 'grid-3-sm', style: { paddingTop: '0.5rem' } },
        h(
          'button',
          { type: 'button', className: 'btn btn-dark', onClick: alRepetir },
          icono('RotateCcw', 16),
          h('span', null, 'Repetir'),
        ),
        h(
          'button',
          { type: 'button', className: 'btn btn-outline', onClick: alVolverMenu },
          h('span', null, esOlimpiada ? 'Menú de Olimpiada' : 'Menú de Competición'),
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
