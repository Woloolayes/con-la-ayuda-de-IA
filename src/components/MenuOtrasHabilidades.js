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

import { HABILIDADES } from '../habilidades/registroHabilidades.js';
import { obtenerEstadisticasHabilidad } from '../utils/almacenamiento.js';
import { h } from '../utils/dom.js';
import { icono } from '../utils/iconos.js';

export function MenuOtrasHabilidades({
  usuarioActivo,
  historialHabilidades,
  alVolverInicio,
  alAbrirHabilidad,
}) {
  return h(
    'main',
    { className: 'container-xl stack-lg' },
    h(
      'div',
      null,
      h(
        'button',
        { type: 'button', className: 'btn-link-back', onClick: alVolverInicio },
        icono('ArrowLeft', 16),
        h('span', null, 'Volver al menú principal'),
      ),
    ),
    h(
      'section',
      { className: 'section-header stack-xs' },
      h('div', { className: 'kicker' }, 'Otras habilidades'),
      h('h1', { className: 'title-xl', style: { fontSize: '1.875rem' } }, 'Aplicaciones de mejora personal'),
      h(
        'p',
        { className: 'text-sm-muted' },
        'Usuario activo: ',
        h('strong', { style: { color: '#1c1917' } }, usuarioActivo.name),
        '. Herramientas prácticas de entrenamiento cognitivo y auditivo independientes de la lectura rápida.',
      ),
    ),
    h(
      'section',
      { className: 'grid-2 grid-3-lg' },
      HABILIDADES.map((hab, idx) => {
        const stats = obtenerEstadisticasHabilidad(
          historialHabilidades,
          usuarioActivo.id,
          hab.id,
        );

        return h(
          'div',
          {
            className: 'paper-board card-panel',
            style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' },
          },
          h(
            'div',
            { className: 'stack-sm' },
            h(
              'div',
              { className: 'flex-between' },
              h('span', { className: 'kicker' }, `0${idx + 1}. ${hab.etiqueta}`),
              h('div', { className: 'icon-badge amber' }, icono(hab.icono || 'Compass', 20)),
            ),
            h(
              'div',
              { className: 'stack-xs' },
              h('h2', { className: 'title-lg' }, hab.titulo),
              h('p', { style: { fontSize: '0.875rem', fontWeight: '500', color: '#57534e' } }, hab.subtitulo),
            ),
            h('p', { className: 'text-sm-muted' }, hab.descripcion),
          ),
          h(
            'div',
            { className: 'stack-sm' },
            h(
              'div',
              {
                className: 'flex-between text-xs-muted tabular-nums',
                style: { paddingTop: '0.75rem', borderTop: '1px solid rgba(231,229,228,0.8)' },
              },
              h('span', null, `Sesiones: ${stats.total}`),
              h('span', null, `Mejor marca: ${stats.mejor}%`),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'btn btn-dark btn-full',
                onClick: () => alAbrirHabilidad(hab.id),
              },
              h('span', null, `Abrir ${hab.titulo}`),
              icono('ArrowRight', 16),
            ),
          ),
        );
      }),
    ),
  );
}
