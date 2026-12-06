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

import { crearBotonesControles, crearFilaNumero } from '../../utils/controlesUI.js';
import { h, reemplazarContenido } from '../../utils/dom.js';
import { calcularGeometriaBusqueda } from '../../utils/duras.js';
import { CONFIG_DEFECTO_BUSQUEDA } from '../registro.js';

export function BusquedaControles({ configInicial, alAceptar, alCancelar }) {
  let config = { ...CONFIG_DEFECTO_BUSQUEDA, ...configInicial };

  const labelPrevTitulo = h('span', null);
  const labelPrevDetalle = h('span', { className: 'font-mono-tabular' });
  const gridPreview = h('div', { className: 'schulte-grid' });

  const renderPreview = () => {
    const { tamanoCelda, separacionCeldas } = calcularGeometriaBusqueda(config.tamanoFuente);
    labelPrevTitulo.textContent = `Vista previa (${config.rango}×${config.rango})`;
    labelPrevDetalle.textContent = `Fuente ${config.tamanoFuente}px · Celda ${tamanoCelda}px · Separación ${separacionCeldas}px`;

    gridPreview.style.gridTemplateColumns = `repeat(${config.rango}, ${tamanoCelda}px)`;
    gridPreview.style.gap = `${separacionCeldas}px`;

    const total = config.rango * config.rango;
    reemplazarContenido(
      gridPreview,
      ...Array.from({ length: total }, (_, idx) =>
        h(
          'div',
          {
            className: 'schulte-cell is-preview font-mono-tabular',
            style: {
              width: `${tamanoCelda}px`,
              height: `${tamanoCelda}px`,
              fontSize: `${config.tamanoFuente}px`,
            },
          },
          String(idx + 1),
        ),
      ),
    );
  };

  const fRango = crearFilaNumero({
    id: 'busqueda-rango',
    etiqueta: 'Tamaño de cuadrícula (N×N)',
    subtitulo: 'Entre 3×3 y 10×10 casillas',
    valor: config.rango,
    min: 3,
    max: 10,
    step: 1,
    alCambiar: (v) => {
      config.rango = v;
      renderPreview();
    },
  });

  const fFuente = crearFilaNumero({
    id: 'busqueda-fuente',
    etiqueta: 'Tamaño de fuente (px)',
    subtitulo: 'Entre 12 px y 64 px',
    valor: config.tamanoFuente,
    min: 12,
    max: 64,
    step: 2,
    alCambiar: (v) => {
      config.tamanoFuente = v;
      renderPreview();
    },
  });

  const chkSiguiente = h('input', {
    type: 'checkbox',
    checked: config.mostrarSiguiente,
    style: { width: '1.25rem', height: '1.25rem', accentColor: '#b45309', cursor: 'pointer' },
    onChange: (e) => {
      config.mostrarSiguiente = e.target.checked;
    },
  });

  const chkOcultar = h('input', {
    type: 'checkbox',
    checked: config.ocultarPulsadas,
    style: { width: '1.25rem', height: '1.25rem', accentColor: '#b45309', cursor: 'pointer' },
    onChange: (e) => {
      config.ocultarPulsadas = e.target.checked;
    },
  });

  const restaurar = () => {
    config = { ...CONFIG_DEFECTO_BUSQUEDA };
    fRango.input.value = String(config.rango);
    fFuente.input.value = String(config.tamanoFuente);
    chkSiguiente.checked = config.mostrarSiguiente;
    chkOcultar.checked = config.ocultarPulsadas;
    renderPreview();
  };

  renderPreview();

  return h(
    'main',
    { className: 'container-xl' },
    h(
      'div',
      { className: 'grid-split-12' },
      h(
        'section',
        { className: 'col-span-5 paper-board card-panel stack-md' },
        h(
          'div',
          { className: 'section-header-sm stack-xs' },
          h('div', { className: 'kicker' }, 'Búsqueda'),
          h('h1', { className: 'title-lg' }, 'Controles de Búsqueda'),
          h(
            'p',
            { className: 'text-xs-muted' },
            'Al reducir el tamaño de fuente también se reduce cada celda y se juntan más entre sí, y viceversa.',
          ),
        ),
        h(
          'div',
          { className: 'stack-sm' },
          fRango.fila,
          fFuente.fila,
          h(
            'div',
            {
              className: 'stack-sm',
              style: { paddingTop: '0.75rem', borderTop: '1px solid var(--border-stone)' },
            },
            h(
              'label',
              { className: 'flex-between', style: { flexWrap: 'nowrap', cursor: 'pointer' } },
              h(
                'div',
                null,
                h('span', { style: { display: 'block', fontSize: '0.875rem', fontWeight: '500' } }, 'Mostrar siguiente número'),
                h('span', { className: 'text-xs-muted' }, 'Indica en la barra superior cuál es la próxima casilla a buscar'),
              ),
              chkSiguiente,
            ),
            h(
              'label',
              { className: 'flex-between', style: { flexWrap: 'nowrap', cursor: 'pointer' } },
              h(
                'div',
                null,
                h('span', { style: { display: 'block', fontSize: '0.875rem', fontWeight: '500' } }, 'Atenuar casillas acertadas'),
                h('span', { className: 'text-xs-muted' }, 'Reduce el contraste de los números ya encontrados'),
              ),
              chkOcultar,
            ),
          ),
        ),
        crearBotonesControles({
          alAceptar: () => alAceptar(config),
          alCancelar,
          alRestaurar: restaurar,
        }),
      ),
      h(
        'section',
        { className: 'col-span-7 paper-board card-panel stack-sm' },
        h('div', { className: 'flex-between text-xs-muted' }, labelPrevTitulo, labelPrevDetalle),
        h('div', { className: 'preview-board', style: { minHeight: '420px', padding: '1rem' } }, gridPreview),
      ),
    ),
  );
}
