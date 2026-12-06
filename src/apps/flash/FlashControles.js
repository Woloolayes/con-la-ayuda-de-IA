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
import { generarCifraFlash } from '../../utils/duras.js';
import { icono } from '../../utils/iconos.js';
import { CONFIG_DEFECTO_FLASH, CONFIG_DEFECTO_FLASH_TRAIDOR } from '../registro.js';

export function FlashControles({ configInicial, esTraidor = false, alAceptar, alCancelar }) {
  const defecto = esTraidor ? CONFIG_DEFECTO_FLASH_TRAIDOR : CONFIG_DEFECTO_FLASH;
  let config = { ...defecto, ...configInicial };

  let timerDestello = null;
  let timerCiclo = null;

  const labelDetalle = h('span', { className: 'font-mono-tabular' });
  const labelBtnProbar = h('span', null);
  const previewBox = h('div', {
    className: 'preview-board',
    style: { minHeight: '340px', padding: '1.5rem', overflow: 'hidden' },
  });

  const dispararDestello = () => {
    if (timerDestello !== null) {
      window.clearTimeout(timerDestello);
      timerDestello = null;
    }

    const cifra = generarCifraFlash(config.tamanofijacion);
    const rx = Math.random();
    const ry = Math.random();

    labelDetalle.textContent = `${config.tamanofijacion} dígitos · ${config.tiempoExposicion} ms · ${config.tamanoFuente} px`;
    labelBtnProbar.textContent = `Probar destello (${config.tiempoExposicion} ms)`;

    if (esTraidor) {
      const cruz = h(
        'span',
        {
          'aria-hidden': 'true',
          style: { fontSize: '2rem', fontWeight: '300', color: '#d6d3d1', userSelect: 'none' },
        },
        '+',
      );
      const muestra = h(
        'span',
        {
          className: 'font-mono-tabular',
          style: {
            position: 'absolute',
            fontWeight: '700',
            color: '#1c1917',
            lineHeight: 1,
            letterSpacing: '0.05em',
            whiteSpace: 'nowrap',
            fontSize: `${config.tamanoFuente}px`,
            visibility: 'hidden',
          },
        },
        cifra,
      );
      reemplazarContenido(previewBox, cruz, muestra);

      // Medir una vez montado en DOM para asegurar visibilidad completa dentro del tablero
      requestAnimationFrame(() => {
        const margen = 18;
        const anchoLibre = Math.max(0, previewBox.clientWidth - margen * 2 - muestra.offsetWidth);
        const altoLibre = Math.max(0, previewBox.clientHeight - margen * 2 - muestra.offsetHeight);
        muestra.style.left = `${Math.round(margen + rx * anchoLibre)}px`;
        muestra.style.top = `${Math.round(margen + ry * altoLibre)}px`;
        muestra.style.visibility = 'visible';
      });
    } else {
      reemplazarContenido(
        previewBox,
        h(
          'span',
          {
            className: 'font-mono-tabular',
            style: {
              fontWeight: '700',
              color: '#1c1917',
              lineHeight: 1,
              letterSpacing: '0.05em',
              whiteSpace: 'nowrap',
              fontSize: `${config.tamanoFuente}px`,
            },
          },
          cifra,
        ),
      );
    }

    timerDestello = window.setTimeout(() => {
      if (esTraidor) {
        reemplazarContenido(
          previewBox,
          h(
            'span',
            {
              'aria-hidden': 'true',
              style: { fontSize: '2rem', fontWeight: '300', color: '#d6d3d1', userSelect: 'none' },
            },
            '+',
          ),
        );
      } else {
        reemplazarContenido(
          previewBox,
          h(
            'span',
            {
              'aria-hidden': 'true',
              style: { fontSize: '2rem', fontWeight: '300', color: '#d6d3d1', userSelect: 'none' },
            },
            '+',
          ),
        );
      }
    }, Math.max(30, config.tiempoExposicion));
  };

  const reiniciarCiclo = () => {
    if (timerCiclo !== null) window.clearInterval(timerCiclo);
    dispararDestello();
    timerCiclo = window.setInterval(
      dispararDestello,
      Math.max(1100, config.tiempoExposicion + 1100),
    );
  };

  const fFuente = crearFilaNumero({
    id: 'flash-fuente',
    etiqueta: 'Tamaño fuente (px)',
    valor: config.tamanoFuente,
    min: 20,
    max: 140,
    step: 1,
    alCambiar: (v) => {
      config.tamanoFuente = v;
      reiniciarCiclo();
    },
  });

  const fTamFij = crearFilaNumero({
    id: 'flash-tamfij',
    etiqueta: 'Tamaño fijación (dígitos)',
    valor: config.tamanofijacion,
    min: 1,
    max: 12,
    step: 1,
    alCambiar: (v) => {
      config.tamanofijacion = v;
      reiniciarCiclo();
    },
  });

  const fExposicion = crearFilaNumero({
    id: 'flash-exposicion',
    etiqueta: 'Tiempo de exposición (ms)',
    valor: config.tiempoExposicion,
    min: 30,
    max: 2000,
    step: 10,
    alCambiar: (v) => {
      config.tiempoExposicion = v;
      reiniciarCiclo();
    },
  });

  const fEnsayos = crearFilaNumero({
    id: 'flash-ensayos',
    etiqueta: 'Cifras / Test',
    valor: config.fijacionesportest,
    min: 3,
    max: 50,
    step: 1,
    alCambiar: (v) => {
      config.fijacionesportest = v;
    },
  });

  const restaurar = () => {
    config = { ...defecto };
    fFuente.input.value = String(config.tamanoFuente);
    fTamFij.input.value = String(config.tamanofijacion);
    fExposicion.input.value = String(config.tiempoExposicion);
    fEnsayos.input.value = String(config.fijacionesportest);
    reiniciarCiclo();
  };

  reiniciarCiclo();
  const etiqueta = esTraidor ? 'Flash Traidor' : 'Flash';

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
          h('div', { className: 'kicker' }, etiqueta),
          h('h1', { className: 'title-lg' }, `Controles de ${etiqueta}`),
          h('p', { className: 'text-xs-muted' }, 'Ajusta el tamaño de fuente, la longitud de la cifra y el tiempo exacto de exposición.'),
        ),
        h(
          'div',
          { className: 'stack-sm', style: { fontSize: '0.875rem' } },
          h('div', { className: 'text-xs-muted', style: { fontWeight: '600' } }, 'Exposición y cifra'),
          fFuente.fila,
          fTamFij.fila,
          fExposicion.fila,
          h(
            'div',
            {
              className: 'text-xs-muted',
              style: { fontWeight: '600', paddingTop: '0.65rem', borderTop: '1px solid var(--border-stone)' },
            },
            'Duración del ejercicio',
          ),
          fEnsayos.fila,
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
          h('span', null, `Vista previa del destello${esTraidor ? ' (posición aleatoria)' : ''}`),
          labelDetalle,
        ),
        previewBox,
        h(
          'div',
          { style: { display: 'flex', justifyContent: 'center' } },
          h(
            'button',
            { type: 'button', className: 'btn btn-outline btn-sm', onClick: dispararDestello },
            icono('Zap', 14, '#b45309'),
            labelBtnProbar,
          ),
        ),
      ),
    ),
  );

  return {
    el,
    destruir: () => {
      if (timerCiclo !== null) window.clearInterval(timerCiclo);
      if (timerDestello !== null) window.clearTimeout(timerDestello);
    },
  };
}
