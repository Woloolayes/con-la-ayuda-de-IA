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
import {
  ajustarAnchoDivisible,
  formaantiobjetivo,
  formaobjetivo,
  turnosmuestra,
} from '../../utils/duras.js';
import { CONFIG_DEFECTO_SEGUIMIENTO } from '../registro.js';

export function SeguimientoControles({ configInicial, alAceptar, alCancelar }) {
  let config = {
    ...CONFIG_DEFECTO_SEGUIMIENTO,
    ...configInicial,
    anchopizarra: ajustarAnchoDivisible(
      configInicial.anchopizarra ?? CONFIG_DEFECTO_SEGUIMIENTO.anchopizarra,
      configInicial.tamanofijacion ?? CONFIG_DEFECTO_SEGUIMIENTO.tamanofijacion,
    ),
  };

  let timer = null;
  let spansCeldas = [];

  const labelResumenPrev = h('span', { className: 'font-mono-tabular' });
  const matrixEl = h('div', { className: 'matrix-grid font-mono-tabular' });

  const reconstruirRejilla = () => {
    const totalLetras = config.anchopizarra * config.altopizarra;
    const fijPorRenglon = Math.floor(config.anchopizarra / Math.max(1, config.tamanofijacion));
    labelResumenPrev.textContent = `${config.anchopizarra}×${config.altopizarra} (${fijPorRenglon} fij./renglón) · ${config.fijacionesporsegundo} fij/s`;
    matrixEl.style.gridTemplateColumns = `repeat(${config.anchopizarra}, ${config.separletras}px)`;

    spansCeldas = Array.from({ length: totalLetras }, () =>
      h(
        'span',
        {
          className: 'matrix-char',
          style: {
            width: `${config.separletras}px`,
            height: `${config.altorenglon}px`,
            fontSize: `${config.ancholetra}px`,
          },
        },
        '-',
      ),
    );
    reemplazarContenido(matrixEl, ...spansCeldas);
  };

  const pintarMuestra = (turno, muestra) => {
    for (let i = 0; i < spansCeldas.length; i++) {
      const span = spansCeldas[i];
      if (i >= turno && i < turno + config.tamanofijacion) {
        const ch = muestra[i - turno] ?? '-';
        span.textContent = ch === ' ' ? '\u00a0' : ch;
        span.classList.add('is-active');
      } else {
        span.textContent = '-';
        span.classList.remove('is-active');
      }
    }
  };

  const reiniciarAnimacion = () => {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
    reconstruirRejilla();

    const objetivo = formaobjetivo(config.tamanofijacion);
    const turnosAnti = turnosmuestra(
      config.fijacionesportest,
      config.proporcionmuestras,
      config.intervalorespuesta,
    );
    const total = config.anchopizarra * config.altopizarra;
    let turno = 0;
    let cuenta = 0;
    let sigAnti = 0;

    pintarMuestra(0, objetivo);

    const ms = Math.max(80, Math.round(1000 / Math.max(0.25, config.fijacionesporsegundo)));
    timer = window.setInterval(() => {
      let muestra = objetivo;
      if (turnosAnti[sigAnti] === cuenta) {
        muestra = formaantiobjetivo(objetivo);
        sigAnti++;
      }
      pintarMuestra(turno, muestra);

      cuenta++;
      if (cuenta > config.fijacionesportest) {
        cuenta = 0;
        sigAnti = 0;
      }

      turno += config.tamanofijacion;
      if (turno >= total) {
        turno = 0;
      }
    }, ms);
  };

  const fAncho = crearFilaNumero({
    id: 'seg-ancho',
    etiqueta: 'Ancho Lectura',
    valor: config.anchopizarra,
    min: config.tamanofijacion,
    max: 60,
    step: config.tamanofijacion,
    alCambiar: (v) => {
      config.anchopizarra = ajustarAnchoDivisible(v, config.tamanofijacion);
      fAncho.input.value = String(config.anchopizarra);
      reiniciarAnimacion();
    },
  });

  const fAlto = crearFilaNumero({
    id: 'seg-alto',
    etiqueta: 'Alto Lectura (renglones)',
    valor: config.altopizarra,
    min: 1,
    max: 15,
    step: 1,
    alCambiar: (v) => {
      config.altopizarra = v;
      reiniciarAnimacion();
    },
  });

  const fFuente = crearFilaNumero({
    id: 'seg-fuente',
    etiqueta: 'Tamaño fuente (px)',
    valor: config.ancholetra,
    min: 14,
    max: 96,
    step: 1,
    alCambiar: (v) => {
      config.ancholetra = v;
      reiniciarAnimacion();
    },
  });

  const fSeparLetras = crearFilaNumero({
    id: 'seg-separletras',
    etiqueta: 'Separación Caracteres (px)',
    valor: config.separletras,
    min: 14,
    max: 96,
    step: 1,
    alCambiar: (v) => {
      config.separletras = v;
      reiniciarAnimacion();
    },
  });

  const fAltoRenglon = crearFilaNumero({
    id: 'seg-altorenglon',
    etiqueta: 'Separación Renglones (px)',
    valor: config.altorenglon,
    min: 20,
    max: 110,
    step: 1,
    alCambiar: (v) => {
      config.altorenglon = v;
      reiniciarAnimacion();
    },
  });

  const fFijTest = crearFilaNumero({
    id: 'seg-fijtest',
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

  const fTamFij = crearFilaNumero({
    id: 'seg-tamfij',
    etiqueta: 'Tamaño Fijación',
    valor: config.tamanofijacion,
    min: 1,
    max: 12,
    step: 1,
    alCambiar: (v) => {
      config.tamanofijacion = v;
      config.anchopizarra = ajustarAnchoDivisible(config.anchopizarra, config.tamanofijacion);
      fAncho.input.min = String(config.tamanofijacion);
      fAncho.input.step = String(config.tamanofijacion);
      fAncho.input.value = String(config.anchopizarra);
      reiniciarAnimacion();
    },
  });

  const fFijSeg = crearFilaNumero({
    id: 'seg-fijseg',
    etiqueta: 'Fijaciones / Segundo',
    valor: config.fijacionesporsegundo,
    min: 0.25,
    max: 20,
    step: 0.25,
    esDecimal: true,
    alCambiar: (v) => {
      config.fijacionesporsegundo = v;
      reiniciarAnimacion();
    },
  });

  const fTasa = crearFilaNumero({
    id: 'seg-tasa',
    etiqueta: 'Tasa de Muestras (%)',
    valor: config.proporcionmuestras,
    min: 1,
    max: 35,
    step: 1,
    alCambiar: (v) => {
      config.proporcionmuestras = v;
      reiniciarAnimacion();
    },
  });

  const fIntervalo = crearFilaNumero({
    id: 'seg-intervalo',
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
    config = { ...CONFIG_DEFECTO_SEGUIMIENTO };
    fAncho.input.min = String(config.tamanofijacion);
    fAncho.input.step = String(config.tamanofijacion);
    fAncho.input.value = String(config.anchopizarra);
    fAlto.input.value = String(config.altopizarra);
    fFuente.input.value = String(config.ancholetra);
    fSeparLetras.input.value = String(config.separletras);
    fAltoRenglon.input.value = String(config.altorenglon);
    fFijTest.input.value = String(config.fijacionesportest);
    fTamFij.input.value = String(config.tamanofijacion);
    fFijSeg.input.value = String(config.fijacionesporsegundo);
    fTasa.input.value = String(config.proporcionmuestras);
    fIntervalo.input.value = String(config.intervalorespuesta);
    reiniciarAnimacion();
  };

  reiniciarAnimacion();

  const el = h(
    'main',
    { className: 'container-2xl' },
    h(
      'div',
      { className: 'grid-split-12' },
      h(
        'section',
        { className: 'col-span-4 paper-board card-panel stack-md' },
        h(
          'div',
          { className: 'section-header-sm stack-xs' },
          h('div', { className: 'kicker' }, 'Seguimiento'),
          h('h1', { className: 'title-lg' }, 'Controles de Lectura'),
          h(
            'p',
            { className: 'text-xs-muted' },
            'Ancho Lectura se ajusta automáticamente como múltiplo de Tamaño Fijación (ideal: 4–5 fijaciones por renglón).',
          ),
        ),
        h(
          'div',
          { className: 'stack-sm', style: { fontSize: '0.875rem' } },
          h('div', { className: 'text-xs-muted', style: { fontWeight: '600' } }, 'Pizarra'),
          fAncho.fila,
          fAlto.fila,
          fFuente.fila,
          fSeparLetras.fila,
          fAltoRenglon.fila,
          h(
            'div',
            {
              className: 'text-xs-muted',
              style: { fontWeight: '600', paddingTop: '0.65rem', borderTop: '1px solid var(--border-stone)' },
            },
            'Dinámica del test',
          ),
          fFijTest.fila,
          fTamFij.fila,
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
        { className: 'col-span-8 paper-board card-panel stack-sm' },
        h('div', { className: 'flex-between text-xs-muted' }, h('span', null, 'Vista previa en vivo de la pizarra'), labelResumenPrev),
        h('div', { className: 'preview-board', style: { minHeight: '420px', padding: '1.5rem' } }, matrixEl),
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
