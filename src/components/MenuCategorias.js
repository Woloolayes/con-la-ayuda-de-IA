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

import { CATEGORIAS } from '../apps/registro.js';
import { obtenerNivelUsuarioCategoria } from '../utils/almacenamiento.js';
import { h } from '../utils/dom.js';
import { icono } from '../utils/iconos.js';

const ICONOS = {
  busqueda: 'Grid3X3',
  seguimiento: 'ScanLine',
  comparacion: 'Eye',
  comparacion_traicionera: 'Shuffle',
  campo_visual: 'Focus',
  flash: 'Zap',
  flash_traidor: 'Crosshair',
  vision_periferica: 'CircleDot',
  vision_periferica_2: 'Hash',
};

export function MenuCategorias({
  usuarioActivo,
  historial,
  alVolverInicio,
  alElegirCategoria,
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
      h('div', { className: 'kicker' }, 'Categorías'),
      h('h1', { className: 'title-xl', style: { fontSize: '1.875rem' } }, 'Elige una categoría'),
      h(
        'p',
        { className: 'text-sm-muted' },
        'Usuario activo: ',
        h('strong', { style: { color: '#1c1917' } }, usuarioActivo.name),
        '. Dentro de cada categoría podrás entrenar con controles graduables o competir por niveles estandarizados.',
      ),
    ),
    h(
      'section',
      { className: 'grid-2 grid-3-lg' },
      CATEGORIAS.map((cat, index) => {
        const nombreIcono = ICONOS[cat.id] || 'Grid3X3';
        const nivel = obtenerNivelUsuarioCategoria(historial, usuarioActivo.id, cat.id);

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
              h('span', { className: 'kicker' }, `${String(index + 1).padStart(2, '0')}. ${cat.etiqueta}`),
              h('div', { className: 'icon-badge' }, icono(nombreIcono, 20)),
            ),
            h(
              'div',
              { className: 'stack-xs' },
              h('h2', { className: 'title-lg' }, cat.titulo),
              h('p', { style: { fontSize: '0.875rem', fontWeight: '500', color: '#57534e' } }, cat.subtitulo),
            ),
            h('p', { className: 'text-sm-muted' }, cat.descripcion),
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
              h('span', null, `Pruebas: ${nivel.total}`),
              h('span', null, `Tu mejor nivel: ${nivel.mejor !== null ? `${nivel.mejor}%` : 'Sin datos'}`),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'btn btn-dark btn-full',
                onClick: () => alElegirCategoria(cat.id),
              },
              h('span', null, `Abrir ${cat.titulo}`),
              icono('ArrowRight', 16),
            ),
          ),
        );
      }),
    ),
  );
}
