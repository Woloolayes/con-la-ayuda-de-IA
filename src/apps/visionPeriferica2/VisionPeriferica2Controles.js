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
import { generarNumerosVisionPeriferica2, turnosmuestra } from '../../utils/duras.js';
import { CONFIG_DEFECTO_VISION_PERIFERICA_2 } from '../registro.js';

export function VisionPeriferica2Controles({ configInicial, alAceptar, alCancelar }) {
  let config = { ...CONFIG_DEFECTO_VISION_PERIFERICA_2, ...configInicial };
  let destelloVisible = false;
  let esAntiActual = false;
  let muestras = generarNumerosVisionPeriferica2(config.tamanofijacion, false).muestras;
  let dimensiones = { ancho: 560, alto: 380 };

  let intervalo = null;
  let flashTimer = null;

  const labelDetalle = h('span', { className: 'font-mono-tabular' });
  const labelUltimo = h('div', { className: 'text-center text-xs-muted font-mono-tabular' });

  const cruzCentral = h('span', { className: 'center-cross', 'aria-hidden': 'true' }, '+');
  const textos = Array.from({ length: 5 }, () =>
    h('span', { className: 'vp2-sample font-mono-tabular', style: { display: 'none' } }),
  );

  const previewBoard = h(
    'div',
    { className: 'preview-board white-board', style: { minHeight: '380px' } },
    cruzCentral,
    ...textos,
  );

  const actualizarVisual = () => {
    const tamFuente = config.tamanoFuente;
    const tamMuestra = config.tamanofijacion;
    const distanciaPct = config.distanciaMuestras ?? 100;

    const anchoMuestra = Math.ceil(tamMuestra * tamFuente * 0.65 + 8);
    const altoMuestra = Math.ceil(tamFuente * 1.2 + 4);
    const maxHorizontal = Math.floor(dimensiones.ancho / 2 - anchoMuestra / 2 - 6);
    const maxVertical = Math.floor(dimensiones.alto / 2 - altoMuestra / 2 - 4);
    const radioMax = Math.max(24, Math.min(maxHorizontal, maxVertical));
    const radioMin = Math.min(radioMax, Math.max(altoMuestra + 10, Math.ceil(anchoMuestra + 10)));
    const radio = Math.min(
      radioMax,
      Math.max(radioMin, Math.round((radioMax * distanciaPct) / 100)),
    );

    labelDetalle.textContent = `${tamMuestra} díg. · Fuente ${tamFuente} px · Distancia ${distanciaPct}% · Flash ${config.tiempoExposicion} ms`;
    labelUltimo.textContent = `Último destello: ${
      esAntiActual ? 'Antiobjetivo (1 cifra exterior distinta)' : 'Objetivo (todas iguales)'
    }`;

    cruzCentral.style.opacity = destelloVisible ? '0' : '1';

    const posiciones = [
      { left: '50%', top: '50%' },
      { left: '50%', top: `calc(50% - ${radio}px)` },
      { left: '50%', top: `calc(50% + ${radio}px)` },
      { left: `calc(50% - ${radio}px)`, top: '50%' },
      { left: `calc(50% + ${radio}px)`, top: '50%' },
    ];

    for (let i = 0; i < 5; i++) {
      const elTexto = textos[i];
      if (destelloVisible) {
        elTexto.style.display = 'block';
        elTexto.style.fontSize = `${tamFuente}px`;
        elTexto.style.left = posiciones[i].left;
        elTexto.style.top = posiciones[i].top;
        elTexto.textContent = muestras[i] || '';
      } else {
        elTexto.style.display = 'none';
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

      muestras = generarNumerosVisionPeriferica2(config.tamanofijacion, esAnti).muestras;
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

  const fFuente = crearFilaNumero({
    id: 'vp2-fuente',
    etiqueta: 'Tamaño de fuente (px)',
    valor: config.tamanoFuente,
    min: 14,
    max: 64,
    step: 1,
    alCambiar: (v) => {
      config.tamanoFuente = v;
      actualizarVisual();
    },
  });

  const fMuestra = crearFilaNumero({
    id: 'vp2-muestra',
    etiqueta: 'Tamaño de muestra (dígitos)',
    valor: config.tamanofijacion,
    min: 1,
    max: 8,
    step: 1,
    alCambiar: (v) => {
      config.tamanofijacion = v;
      reiniciarBucle();
    },
  });

  const fDistancia = crearFilaNumero({
    id: 'vp2-distancia',
    etiqueta: 'Distancia al centro (%)',
    valor: config.distanciaMuestras ?? 100,
    min: 20,
    max: 100,
    step: 5,
    alCambiar: (v) => {
      config.distanciaMuestras = v;
      actualizarVisual();
    },
  });

  const fExposicion = crearFilaNumero({
    id: 'vp2-exposicion',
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

  const fFijTest = crearFilaNumero({
    id: 'vp2-fijtest',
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
    id: 'vp2-fijseg',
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
    id: 'vp2-tasa',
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
    id: 'vp2-intervalo',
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
    config = { ...CONFIG_DEFECTO_VISION_PERIFERICA_2 };
    fFuente.input.value = String(config.tamanoFuente);
    fMuestra.input.value = String(config.tamanofijacion);
    fDistancia.input.value = String(config.distanciaMuestras);
    fExposicion.input.value = String(config.tiempoExposicion);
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
          h('div', { className: 'kicker' }, 'Visión Periférica 2'),
          h('h1', { className: 'title-lg' }, 'Controles de Visión Periférica 2'),
          h(
            'p',
            { className: 'text-xs-muted' },
            'Gradúa el tamaño de fuente, el tamaño de muestra, la distancia al centro y la duración del flash.',
          ),
        ),
        h(
          'div',
          { className: 'stack-sm', style: { fontSize: '0.875rem' } },
          h('div', { className: 'text-xs-muted', style: { fontWeight: '600' } }, 'Muestras y flash'),
          fFuente.fila,
          fMuestra.fila,
          fDistancia.fila,
          fExposicion.fila,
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
