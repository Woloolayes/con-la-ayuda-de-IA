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
import { h } from '../../utils/dom.js';
import { generarColoresVisionPeriferica, turnosmuestra } from '../../utils/duras.js';
import { CONFIG_DEFECTO_VISION_PERIFERICA } from '../registro.js';

export function VisionPerifericaControles({ configInicial, alAceptar, alCancelar }) {
  let config = { ...CONFIG_DEFECTO_VISION_PERIFERICA, ...configInicial };
  let destelloVisible = false;
  let esAntiActual = false;
  let colores = generarColoresVisionPeriferica(false, config.diferenciaColor).colores;
  let dimensiones = { ancho: 560, alto: 380 };

  let intervalo = null;
  let flashTimer = null;

  const labelDetalle = h('span', { className: 'font-mono-tabular' });
  const labelUltimo = h('div', { className: 'text-center text-xs-muted font-mono-tabular' });

  const circulos = Array.from({ length: 5 }, () =>
    h('span', { className: 'vp-circle', style: { display: 'none' } }),
  );

  const previewBoard = h(
    'div',
    { className: 'preview-board white-board', style: { minHeight: '380px' } },
    h('span', { className: 'center-cross', 'aria-hidden': 'true' }, '+'),
    ...circulos,
  );

  const actualizarVisual = () => {
    const tam = config.tamanoCirculo;
    const distanciaPct = config.distanciaCirculos ?? 100;
    const radioMax = Math.max(
      tam + 6,
      Math.floor(Math.min(dimensiones.ancho, dimensiones.alto) / 2 - tam / 2 - 2),
    );
    const radio = Math.min(
      radioMax,
      Math.max(tam + 8, Math.round((radioMax * distanciaPct) / 100)),
    );

    labelDetalle.textContent = `Distancia ${distanciaPct}% · Flash ${config.tiempoExposicion} ms · Diferencia ${config.diferenciaColor}° · ${config.fijacionesporsegundo} fij/s`;
    labelUltimo.textContent = `Último destello: ${
      esAntiActual ? 'Antiobjetivo (1 borde distinto)' : 'Objetivo (todos iguales)'
    }`;

    const posiciones = [
      { left: '50%', top: '50%' },
      { left: '50%', top: `calc(50% - ${radio}px)` },
      { left: '50%', top: `calc(50% + ${radio}px)` },
      { left: `calc(50% - ${radio}px)`, top: '50%' },
      { left: `calc(50% + ${radio}px)`, top: '50%' },
    ];

    for (let i = 0; i < 5; i++) {
      const c = circulos[i];
      if (destelloVisible) {
        c.style.display = 'block';
        c.style.width = `${tam}px`;
        c.style.height = `${tam}px`;
        c.style.left = posiciones[i].left;
        c.style.top = posiciones[i].top;
        c.style.backgroundColor = colores[i] || '#000000';
      } else {
        c.style.display = 'none';
      }
    }
  };

  const reiniciarBucle = () => {
    if (intervalo !== null) window.clearInterval(intervalo);
    if (flashTimer !== null) window.clearTimeout(flashTimer);

    const turnosAnti = turnosmuestra(
      config.fijacionesportest,
      config.proporcionmuestras,
      config.intervalorespuesta,
    );
    let cuenta = 0;
    let sigAnti = 0;

    const ms = Math.max(180, Math.round(1000 / Math.max(0.25, config.fijacionesporsegundo)));
    const duracionFlash = Math.max(40, Math.min(config.tiempoExposicion, ms - 70));

    const lanzarTick = () => {
      if (flashTimer !== null) window.clearTimeout(flashTimer);

      const esAnti = turnosAnti[sigAnti] === cuenta;
      if (esAnti) sigAnti += 1;

      colores = generarColoresVisionPeriferica(esAnti, config.diferenciaColor).colores;
      esAntiActual = esAnti;
      destelloVisible = true;
      actualizarVisual();

      flashTimer = window.setTimeout(() => {
        destelloVisible = false;
        actualizarVisual();
      }, duracionFlash);

      cuenta += 1;
      if (cuenta > config.fijacionesportest) {
        cuenta = 0;
        sigAnti = 0;
      }
    };

    lanzarTick();
    intervalo = window.setInterval(lanzarTick, ms);
  };

  const medir = () => {
    const rect = previewBoard.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      dimensiones = { ancho: rect.width, alto: rect.height };
      actualizarVisual();
    }
  };

  const observer = new ResizeObserver(medir);
  observer.observe(previewBoard);

  const fCirculo = crearFilaNumero({
    id: 'vp-circulo',
    etiqueta: 'Tamaño círculo (px)',
    valor: config.tamanoCirculo,
    min: 8,
    max: 64,
    step: 1,
    alCambiar: (v) => {
      config.tamanoCirculo = v;
      actualizarVisual();
    },
  });

  const fDistancia = crearFilaNumero({
    id: 'vp-distancia',
    etiqueta: 'Distancia al centro (%)',
    valor: config.distanciaCirculos ?? 100,
    min: 20,
    max: 100,
    step: 5,
    alCambiar: (v) => {
      config.distanciaCirculos = v;
      actualizarVisual();
    },
  });

  const fExposicion = crearFilaNumero({
    id: 'vp-exposicion',
    etiqueta: 'Tiempo de flash (ms)',
    valor: config.tiempoExposicion,
    min: 40,
    max: 1500,
    step: 10,
    alCambiar: (v) => {
      config.tiempoExposicion = v;
      reiniciarBucle();
    },
  });

  const fDiferencia = crearFilaNumero({
    id: 'vp-diferencia',
    etiqueta: 'Diferencia de color (°)',
    valor: config.diferenciaColor,
    min: 10,
    max: 90,
    step: 2,
    alCambiar: (v) => {
      config.diferenciaColor = v;
      reiniciarBucle();
    },
  });

  const fFijTest = crearFilaNumero({
    id: 'vp-fijtest',
    etiqueta: 'Fijaciones / Test',
    valor: config.fijacionesportest,
    min: 10,
    max: 300,
    step: 1,
    alCambiar: (v) => {
      config.fijacionesportest = v;
      reiniciarBucle();
    },
  });

  const fFijSeg = crearFilaNumero({
    id: 'vp-fijseg',
    etiqueta: 'Fijaciones / Segundo',
    valor: config.fijacionesporsegundo,
    min: 0.25,
    max: 5,
    step: 0.05,
    esDecimal: true,
    alCambiar: (v) => {
      config.fijacionesporsegundo = v;
      reiniciarBucle();
    },
  });

  const fTasa = crearFilaNumero({
    id: 'vp-tasa',
    etiqueta: 'Tasa de Muestras (%)',
    valor: config.proporcionmuestras,
    min: 1,
    max: 40,
    step: 1,
    alCambiar: (v) => {
      config.proporcionmuestras = v;
      reiniciarBucle();
    },
  });

  const fIntervalo = crearFilaNumero({
    id: 'vp-intervalo',
    etiqueta: 'Intervalo Respuesta',
    valor: config.intervalorespuesta,
    min: 1,
    max: 9,
    step: 1,
    alCambiar: (v) => {
      config.intervalorespuesta = v;
      reiniciarBucle();
    },
  });

  const restaurar = () => {
    config = { ...CONFIG_DEFECTO_VISION_PERIFERICA };
    fCirculo.input.value = String(config.tamanoCirculo);
    fDistancia.input.value = String(config.distanciaCirculos);
    fExposicion.input.value = String(config.tiempoExposicion);
    fDiferencia.input.value = String(config.diferenciaColor);
    fFijTest.input.value = String(config.fijacionesportest);
    fFijSeg.input.value = String(config.fijacionesporsegundo);
    fTasa.input.value = String(config.proporcionmuestras);
    fIntervalo.input.value = String(config.intervalorespuesta);
    reiniciarBucle();
  };

  reiniciarBucle();
  requestAnimationFrame(medir);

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
          h('div', { className: 'kicker' }, 'Visión periférica'),
          h('h1', { className: 'title-lg' }, 'Controles de Visión periférica'),
          h(
            'p',
            { className: 'text-xs-muted' },
            'Gradúa el tamaño de los círculos, la duración del flash y la sutileza de la diferencia cromática.',
          ),
        ),
        h(
          'div',
          { className: 'stack-sm', style: { fontSize: '0.875rem' } },
          h('div', { className: 'text-xs-muted', style: { fontWeight: '600' } }, 'Círculos y flash'),
          fCirculo.fila,
          fDistancia.fila,
          fExposicion.fila,
          fDiferencia.fila,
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
        h('div', { className: 'flex-between text-xs-muted' }, h('span', null, 'Vista previa en vivo'), labelDetalle),
        previewBoard,
        labelUltimo,
      ),
    ),
  );

  return {
    el,
    destruir: () => {
      observer.disconnect();
      if (intervalo !== null) window.clearInterval(intervalo);
      if (flashTimer !== null) window.clearTimeout(flashTimer);
    },
  };
}
