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
import { generarMuestraCampoVisual, turnosmuestra } from '../../utils/duras.js';
import { CONFIG_DEFECTO_CAMPO_VISUAL } from '../registro.js';
import {
  ESTRUCTURAS_CAMPO_VISUAL,
  calcularCajaCampoVisual,
  obtenerEstructuraCampoVisual,
} from './geometria.js';

export function CampoVisualControles({ configInicial, alAceptar, alCancelar }) {
  let config = { ...CONFIG_DEFECTO_CAMPO_VISUAL, ...configInicial };
  let timer = null;
  let valoresActuales = [];
  let celdasEls = [];

  const labelTituloPrev = h('span', null);
  const labelDetallePrev = h('span', { className: 'font-mono-tabular' });
  const canvasEl = h('div', { className: 'cv-canvas font-mono-tabular' });
  const textoSumaPrev = h('div', { className: 'text-xs-muted font-mono-tabular' });

  const reconstruirFigura = () => {
    const estructura = obtenerEstructuraCampoVisual(config.estructura);
    const totalCeldas = estructura.celdas.length;
    const caja = calcularCajaCampoVisual(
      estructura.celdas,
      config.tamanoFuente,
      config.separacionCeldas,
    );

    labelTituloPrev.textContent = `Vista previa · ${estructura.nombre}`;
    labelDetallePrev.textContent = `Suma objetivo: ${totalCeldas} · ${config.fijacionesporsegundo} fij/s`;

    canvasEl.style.width = `${caja.anchoTotal}px`;
    canvasEl.style.height = `${caja.altoTotal}px`;

    valoresActuales = Array(totalCeldas).fill(1);
    celdasEls = caja.posiciones.map((pos) =>
      h(
        'div',
        {
          className: 'cv-cell is-preview',
          style: {
            left: `${pos.left}px`,
            top: `${pos.top}px`,
            width: `${caja.tamanoCelda}px`,
            height: `${caja.tamanoCelda}px`,
            fontSize: `${config.tamanoFuente}px`,
          },
        },
        '1',
      ),
    );

    const cruz =
      estructura.id === 7
        ? h(
            'span',
            {
              'aria-hidden': 'true',
              style: {
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                color: '#a8a29e',
                fontSize: '1.125rem',
                fontWeight: '600',
              },
            },
            '+',
          )
        : null;

    reemplazarContenido(canvasEl, ...celdasEls, cruz);
  };

  const pintarValores = (valores, esAnti) => {
    valoresActuales = valores;
    for (let i = 0; i < celdasEls.length; i++) {
      celdasEls[i].textContent = String(valores[i] ?? 0);
    }
    const suma = valores.reduce((a, b) => a + b, 0);
    reemplazarContenido(
      textoSumaPrev,
      'Suma actual en vista previa: ',
      h('strong', { style: { color: '#1c1917' } }, String(suma)),
      ` ${esAnti ? '(antiobjetivo)' : '(objetivo)'}`,
    );
  };

  const reiniciarAnimacion = () => {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
    reconstruirFigura();

    const estructura = obtenerEstructuraCampoVisual(config.estructura);
    const totalCeldas = estructura.celdas.length;
    const turnosAnti = turnosmuestra(
      config.fijacionesportest,
      config.proporcionmuestras,
      config.intervalorespuesta,
    );
    let cuenta = 0;
    let sigAnti = 0;

    pintarValores(Array(totalCeldas).fill(1), false);

    const ms = Math.max(120, Math.round(1000 / Math.max(0.2, config.fijacionesporsegundo)));
    timer = window.setInterval(() => {
      const esAnti = turnosAnti[sigAnti] === cuenta;
      if (esAnti) sigAnti++;
      const nueva = generarMuestraCampoVisual(totalCeldas, esAnti, valoresActuales);
      pintarValores(nueva, esAnti);

      cuenta++;
      if (cuenta > config.fijacionesportest) {
        cuenta = 0;
        sigAnti = 0;
      }
    }, ms);
  };

  const selectEstructura = h(
    'select',
    {
      id: 'cv-estructura',
      className: 'select-control',
      style: { width: '100%', fontWeight: '600', cursor: 'pointer' },
      onChange: (e) => {
        config.estructura = parseInt(e.target.value, 10) || 4;
        reiniciarAnimacion();
      },
    },
    ESTRUCTURAS_CAMPO_VISUAL.map((est) =>
      h('option', { value: est.id, selected: est.id === config.estructura }, `Nivel ${est.id}: ${est.nombre}`),
    ),
  );
  selectEstructura.value = String(config.estructura);

  const fFuente = crearFilaNumero({
    id: 'cv-fuente',
    etiqueta: 'Tamaño fuente (px)',
    valor: config.tamanoFuente,
    min: 18,
    max: 64,
    step: 1,
    alCambiar: (v) => {
      config.tamanoFuente = v;
      reiniciarAnimacion();
    },
  });

  const fSeparacion = crearFilaNumero({
    id: 'cv-separacion',
    etiqueta: 'Separación celdas (px)',
    valor: config.separacionCeldas,
    min: 0,
    max: 36,
    step: 1,
    alCambiar: (v) => {
      config.separacionCeldas = v;
      reiniciarAnimacion();
    },
  });

  const fFijTest = crearFilaNumero({
    id: 'cv-fijtest',
    etiqueta: 'Fijaciones / Test',
    valor: config.fijacionesportest,
    min: 10,
    max: 300,
    step: 1,
    alCambiar: (v) => {
      config.fijacionesportest = v;
      reiniciarAnimacion();
    },
  });

  const fFijSeg = crearFilaNumero({
    id: 'cv-fijseg',
    etiqueta: 'Fijaciones / Segundo',
    valor: config.fijacionesporsegundo,
    min: 0.2,
    max: 10,
    step: 0.05,
    esDecimal: true,
    alCambiar: (v) => {
      config.fijacionesporsegundo = v;
      reiniciarAnimacion();
    },
  });

  const fTasa = crearFilaNumero({
    id: 'cv-tasa',
    etiqueta: 'Tasa de Muestras (%)',
    valor: config.proporcionmuestras,
    min: 1,
    max: 40,
    step: 1,
    alCambiar: (v) => {
      config.proporcionmuestras = v;
      reiniciarAnimacion();
    },
  });

  const fIntervalo = crearFilaNumero({
    id: 'cv-intervalo',
    etiqueta: 'Intervalo Respuesta',
    valor: config.intervalorespuesta,
    min: 1,
    max: 9,
    step: 1,
    alCambiar: (v) => {
      config.intervalorespuesta = v;
      reiniciarAnimacion();
    },
  });

  const restaurar = () => {
    config = { ...CONFIG_DEFECTO_CAMPO_VISUAL };
    selectEstructura.value = String(config.estructura);
    fFuente.input.value = String(config.tamanoFuente);
    fSeparacion.input.value = String(config.separacionCeldas);
    fFijTest.input.value = String(config.fijacionesportest);
    fFijSeg.input.value = String(config.fijacionesporsegundo);
    fTasa.input.value = String(config.proporcionmuestras);
    fIntervalo.input.value = String(config.intervalorespuesta);
    reiniciarAnimacion();
  };

  reiniciarAnimacion();

  const el = h(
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
          h('div', { className: 'kicker' }, 'Campo Visual'),
          h('h1', { className: 'title-lg' }, 'Controles de Campo Visual'),
          h('p', { className: 'text-xs-muted' }, 'Elige la estructura geométrica, el tamaño de celda y la frecuencia de fijaciones.'),
        ),
        h(
          'div',
          { className: 'stack-sm', style: { fontSize: '0.875rem' } },
          h('div', { className: 'text-xs-muted', style: { fontWeight: '600' } }, 'Figura y celdas'),
          h(
            'div',
            { className: 'stack-xs' },
            h('label', { for: 'cv-estructura', style: { display: 'block', fontWeight: '500', color: '#292524' } }, 'Estructura geométrica'),
            selectEstructura,
          ),
          fFuente.fila,
          fSeparacion.fila,
          h(
            'div',
            {
              className: 'text-xs-muted',
              style: { fontWeight: '600', paddingTop: '0.65rem', borderTop: '1px solid var(--border-stone)' },
            },
            'Dinámica del test',
          ),
          fFijTest.fila,
          fFijSeg.fila,
          fTasa.fila,
          fIntervalo.fila,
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
        h('div', { className: 'flex-between text-xs-muted' }, labelTituloPrev, labelDetallePrev),
        h(
          'div',
          {
            className: 'preview-board',
            style: { minHeight: '420px', padding: '1.5rem', flexDirection: 'column', gap: '1rem' },
          },
          canvasEl,
          textoSumaPrev,
        ),
      ),
    ),
  );

  return {
    el,
    destruir: () => {
      if (timer !== null) window.clearInterval(timer);
    },
  };
}
