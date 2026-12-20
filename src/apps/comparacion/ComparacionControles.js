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
import { formaantiobjetivo, formaobjetivo, turnosmuestra } from '../../utils/duras.js';
import {
  CONFIG_DEFECTO_COMPARACION,
  CONFIG_DEFECTO_COMPARACION_TRAICIONERA,
} from '../registro.js';

export function ComparacionControles({
  configInicial,
  esTraicionera = false,
  alAceptar,
  alCancelar,
}) {
  const defecto = esTraicionera
    ? CONFIG_DEFECTO_COMPARACION_TRAICIONERA
    : CONFIG_DEFECTO_COMPARACION;
  let config = { ...defecto, ...configInicial };
  let timer = null;
  let rafId = null;

  const labelResumen = h('span', { className: 'font-mono-tabular' });
  const divisorCentral = esTraicionera
    ? h('div', {
        'aria-hidden': 'true',
        style: {
          position: 'absolute',
          left: '50%',
          top: '16px',
          bottom: '16px',
          width: '0',
          borderLeft: '1px dashed #d6d3d1',
          pointerEvents: 'none',
        },
      })
    : null;
  const contenedorBloques = h('div', {
    className: 'flex-row font-mono-tabular',
    style: { justifyContent: 'center', fontWeight: '700', color: '#1c1917', userSelect: 'none' },
  });
  const previewBox = h(
    'div',
    {
      className: 'preview-board',
      style: { padding: '1.5rem', overflow: esTraicionera ? 'hidden' : 'auto' },
    },
    ...(esTraicionera ? [divisorCentral] : [contenedorBloques]),
  );

  const crearBloque = (muestra) =>
    h(
      'div',
      {
        style: {
          display: 'grid',
          gridTemplateColumns: `repeat(${config.tamanofijacion}, ${config.separletras}px)`,
        },
      },
      Array.from({ length: config.tamanofijacion }, (_, idx) => {
        const ch = muestra[idx] ?? '0';
        return h(
          'span',
          {
            style: {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: `${config.separletras}px`,
              fontSize: `${config.ancholetra}px`,
              lineHeight: 1.1,
            },
          },
          ch === ' ' ? '\u00a0' : ch,
        );
      }),
    );

  const pintarMuestras = (izq, der) => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }

    const espacioPx = Math.max(8, Math.round(config.separacionmuestras * config.separletras * 0.5));
    if (!esTraicionera) {
      labelResumen.textContent = `Separación ${config.separacionmuestras} (${espacioPx}px) · ${config.fijacionesporsegundo} fij/s`;
      contenedorBloques.style.gap = `${espacioPx}px`;
      reemplazarContenido(contenedorBloques, crearBloque(izq), crearBloque(der));
      return;
    }

    const margenCentro = Math.max(12, Math.round(espacioPx / 2));
    labelResumen.textContent = `Margen central ${margenCentro}px · ${config.fijacionesporsegundo} fij/s`;

    const bloqueIzq = crearBloque(izq);
    const bloqueDer = crearBloque(der);
    [bloqueIzq, bloqueDer].forEach((b) => {
      b.classList.add('font-mono-tabular');
      b.style.position = 'absolute';
      b.style.fontWeight = '700';
      b.style.color = '#1c1917';
      b.style.visibility = 'hidden';
    });

    const rxIzq = Math.random();
    const ryIzq = Math.random();
    const rxDer = Math.random();
    const ryDer = Math.random();

    reemplazarContenido(previewBox, divisorCentral, bloqueIzq, bloqueDer);

    rafId = window.requestAnimationFrame(() => {
      rafId = null;
      const w = previewBox.clientWidth;
      const hPrev = previewBox.clientHeight;
      const mitad = w / 2;
      const margenExt = 18;

      const xIzqMin = margenExt;
      const xIzqMax = Math.max(xIzqMin, mitad - margenCentro - bloqueIzq.offsetWidth);
      const yIzqMax = Math.max(margenExt, hPrev - margenExt - bloqueIzq.offsetHeight);

      const xDerMax = Math.max(mitad, w - margenExt - bloqueDer.offsetWidth);
      const xDerMin = Math.min(mitad + margenCentro, xDerMax);
      const yDerMax = Math.max(margenExt, hPrev - margenExt - bloqueDer.offsetHeight);

      bloqueIzq.style.left = `${Math.round(xIzqMin + rxIzq * (xIzqMax - xIzqMin))}px`;
      bloqueIzq.style.top = `${Math.round(margenExt + ryIzq * (yIzqMax - margenExt))}px`;
      bloqueIzq.style.visibility = 'visible';

      bloqueDer.style.left = `${Math.round(xDerMin + rxDer * (xDerMax - xDerMin))}px`;
      bloqueDer.style.top = `${Math.round(margenExt + ryDer * (yDerMax - margenExt))}px`;
      bloqueDer.style.visibility = 'visible';
    });
  };

  const reiniciarAnimacion = () => {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }

    const turnosAnti = turnosmuestra(
      config.fijacionesportest,
      config.proporcionmuestras,
      config.intervalorespuesta,
    );
    let cuenta = 0;
    let sigAnti = 0;

    const objInicial = formaobjetivo(config.tamanofijacion);
    pintarMuestras(objInicial, objInicial);

    const ms = Math.max(120, Math.round(1000 / Math.max(0.25, config.fijacionesporsegundo)));
    timer = window.setInterval(() => {
      const obj = formaobjetivo(config.tamanofijacion);
      if (turnosAnti[sigAnti] === cuenta) {
        const anti = formaantiobjetivo(obj);
        if (Math.random() < 0.5) {
          pintarMuestras(anti, obj);
        } else {
          pintarMuestras(obj, anti);
        }
        sigAnti++;
      } else {
        pintarMuestras(obj, obj);
      }

      cuenta++;
      if (cuenta > config.fijacionesportest) {
        cuenta = 0;
        sigAnti = 0;
      }
    }, ms);
  };

  const fSeparacion = crearFilaNumero({
    id: esTraicionera ? 'compt-separacion' : 'comp-separacion',
    etiqueta: esTraicionera
      ? 'Margen central mínimo (espacios)'
      : 'Separación Muestras (espacios)',
    valor: config.separacionmuestras,
    min: 1,
    max: 12,
    step: 1,
    alCambiar: (v) => {
      config.separacionmuestras = v;
      reiniciarAnimacion();
    },
  });

  const fFuente = crearFilaNumero({
    id: 'comp-fuente',
    etiqueta: 'Tamaño fuente (px)',
    valor: config.ancholetra,
    min: 20,
    max: 140,
    step: 1,
    alCambiar: (v) => {
      config.ancholetra = v;
      reiniciarAnimacion();
    },
  });

  const fSeparLetras = crearFilaNumero({
    id: 'comp-separletras',
    etiqueta: 'Separación Caracteres (px)',
    valor: config.separletras,
    min: 12,
    max: 110,
    step: 1,
    alCambiar: (v) => {
      config.separletras = v;
      reiniciarAnimacion();
    },
  });

  const fFijTest = crearFilaNumero({
    id: 'comp-fijtest',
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
    id: 'comp-tamfij',
    etiqueta: 'Tamaño Fijación',
    valor: config.tamanofijacion,
    min: 1,
    max: 10,
    step: 1,
    alCambiar: (v) => {
      config.tamanofijacion = v;
      reiniciarAnimacion();
    },
  });

  const fFijSeg = crearFilaNumero({
    id: 'comp-fijseg',
    etiqueta: 'Fijaciones / Segundo',
    valor: config.fijacionesporsegundo,
    min: 0.25,
    max: 10,
    step: 0.05,
    esDecimal: true,
    alCambiar: (v) => {
      config.fijacionesporsegundo = v;
      reiniciarAnimacion();
    },
  });

  const fTasa = crearFilaNumero({
    id: 'comp-tasa',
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
    id: 'comp-intervalo',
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
    config = { ...defecto };
    fSeparacion.input.value = String(config.separacionmuestras);
    fFuente.input.value = String(config.ancholetra);
    fSeparLetras.input.value = String(config.separletras);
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
          h('div', { className: 'kicker' }, esTraicionera ? 'Comparación Traicionera' : 'Comparación'),
          h('h1', { className: 'title-lg' }, 'Controles de Lectura'),
          h(
            'p',
            { className: 'text-xs-muted' },
            esTraicionera
              ? 'Ajusta el margen mínimo respecto al eje central y la velocidad de salto en cada mitad.'
              : 'Ajusta la separación horizontal entre ambos bloques y la velocidad de cambio.',
          ),
        ),
        h(
          'div',
          { className: 'stack-sm', style: { fontSize: '0.875rem' } },
          h('div', { className: 'text-xs-muted', style: { fontWeight: '600' } }, 'Pizarra'),
          fSeparacion.fila,
          fFuente.fila,
          fSeparLetras.fila,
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
        { className: 'col-span-7 paper-board card-panel stack-sm' },
        h(
          'div',
          { className: 'flex-between text-xs-muted' },
          h('span', null, esTraicionera ? 'Vista previa en dos mitades' : 'Vista previa simultánea'),
          labelResumen,
        ),
        previewBox,
      ),
    ),
  );

  return {
    el,
    destruir: () => {
      if (timer !== null) window.clearInterval(timer);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    },
  };
}
