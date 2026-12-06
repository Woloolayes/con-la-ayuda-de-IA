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

import { obtenerCategoria, obtenerInfoNivel } from '../apps/registro.js';
import { registrarTecladoJuego } from '../utils/controlesUI.js';
import { h } from '../utils/dom.js';
import { icono } from '../utils/iconos.js';

export function PantallaTurno({
  tituloEvento,
  nombreJugador,
  indiceJugador,
  totalJugadores,
  categoriaId,
  indicePrueba,
  totalPruebas,
  nivelDificultad,
  ultimoTurno = null,
  alComenzarTurno,
  alCancelar,
}) {
  const categoria = obtenerCategoria(categoriaId);
  const infoNivel = obtenerInfoNivel(categoriaId, nivelDificultad);

  const destruirTeclado = registrarTecladoJuego(alComenzarTurno, 'button[data-cancelar="true"]');

  const textoFase =
    totalPruebas === 1
      ? `Fase única · Jugador ${indiceJugador + 1} de ${totalJugadores}`
      : `Jugador ${indiceJugador + 1} de ${totalJugadores} · Prueba ${indicePrueba + 1} de ${totalPruebas}`;

  const el = h(
    'main',
    { className: 'container-sm' },
    h(
      'section',
      { className: 'paper-board card-panel-lg stack-md text-center' },
      h(
        'div',
        { className: 'flex-row kicker', style: { justifyContent: 'center' } },
        icono('Trophy', 16, '#92400e'),
        h('span', null, tituloEvento),
      ),
      ultimoTurno
        ? h(
            'div',
            {
              className: 'card-white text-xs-muted font-mono-tabular',
              style: { padding: '0.6rem 0.9rem', background: 'var(--amber-50)', borderColor: 'var(--amber-100)' },
            },
            `Último turno (${ultimoTurno.nombreJugador}): `,
            h('strong', { style: { color: '#92400e' } }, `${ultimoTurno.scorePercent}%`),
          )
        : null,
      h(
        'div',
        { className: 'stack-xs' },
        h('p', { className: 'text-sm-muted tabular-nums' }, textoFase),
        h('h1', { className: 'title-xl' }, `Turno de ${nombreJugador}`),
        h('p', { style: { fontSize: '1.125rem', fontWeight: '600', color: '#92400e' } }, categoria.titulo),
      ),
      h(
        'div',
        { className: 'card-white stack-xs', style: { textAlign: 'left', padding: '1rem' } },
        h('div', { style: { fontSize: '0.875rem', fontWeight: '700' } }, infoNivel.titulo),
        h('div', { className: 'text-xs-muted font-mono-tabular' }, infoNivel.resumen),
      ),
      h(
        'div',
        { className: 'grid-2-sm', style: { paddingTop: '0.5rem' } },
        h(
          'button',
          {
            type: 'button',
            dataset: { cancelar: 'true' },
            className: 'btn btn-outline',
            onClick: alCancelar,
          },
          icono('ArrowLeft', 16),
          h('span', null, 'Abandonar'),
        ),
        h(
          'button',
          { type: 'button', className: 'btn btn-dark', onClick: alComenzarTurno },
          icono('Play', 16),
          h('span', null, 'Comenzar mi prueba'),
        ),
      ),
      h('p', { className: 'text-xs-muted' }, 'También puedes pulsar cualquier tecla en tu teclado para comenzar.'),
    ),
  );

  return { el, destruir: destruirTeclado };
}
