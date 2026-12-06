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

import { h, reemplazarContenido } from '../../utils/dom.js';
import { barajarCuadricula, calcularGeometriaBusqueda } from '../../utils/duras.js';
import { icono } from '../../utils/iconos.js';
import { sonarAcierto, sonarFallo, sonarTerminado } from '../../utils/sonido.js';

export function BusquedaJuego({ config, modo, nivelOlimpiada, alSalir, alTerminar }) {
  const total = config.rango * config.rango;
  const { tamanoCelda, separacionCeldas } = calcularGeometriaBusqueda(config.tamanoFuente);

  let sigPieza = 1;
  let fallos = 0;
  let tiempo = 0;
  let terminado = false;
  let reloj = null;
  let finTimer = null;
  let errorTimer = null;

  const spanSiguiente = h('span', { style: { fontWeight: '700', color: '#92400e', fontSize: '1rem' } }, '1');
  const spanTiempo = h('span', { style: { fontWeight: '700' } }, '0 s');
  const spanErrores = h('span', { style: { fontWeight: '700', color: '#b91c1c' } }, '0');
  const gridEl = h('div', {
    className: 'schulte-grid',
    style: {
      gridTemplateColumns: `repeat(${config.rango}, ${tamanoCelda}px)`,
      gap: `${separacionCeldas}px`,
    },
  });

  const botonesPorNumero = new Map();

  const iniciarReloj = () => {
    if (reloj !== null) window.clearInterval(reloj);
    reloj = window.setInterval(() => {
      if (terminado) return;
      tiempo += 1;
      spanTiempo.textContent = `${tiempo} s`;
    }, 1000);
  };

  const pulsarCelda = (numero) => {
    if (terminado) return;

    if (numero === sigPieza) {
      const btn = botonesPorNumero.get(numero);
      if (btn && config.ocultarPulsadas) {
        btn.classList.add('is-done');
      }

      if (numero === total) {
        sonarTerminado();
        terminado = true;
        if (reloj !== null) {
          window.clearInterval(reloj);
          reloj = null;
        }
        spanSiguiente.textContent = 'Completado';

        const segundosSeguros = Math.max(1, tiempo);
        const bruto = Math.trunc(100 * ((1.1 * total - fallos) / segundosSeguros));
        const porcentaje = Math.max(0, Math.min(bruto, 100));

        finTimer = window.setTimeout(() => {
          alTerminar(porcentaje, {
            totalMuestras: total,
            segundos: tiempo,
            fallos,
            rango: config.rango,
          });
        }, 700);
      } else {
        sonarAcierto();
        sigPieza += 1;
        spanSiguiente.textContent = String(sigPieza);
      }
    } else {
      sonarFallo();
      fallos += 1;
      spanErrores.textContent = String(fallos);

      const btn = botonesPorNumero.get(numero);
      if (btn) {
        btn.classList.add('is-error');
        if (errorTimer !== null) window.clearTimeout(errorTimer);
        errorTimer = window.setTimeout(() => {
          btn.classList.remove('is-error');
        }, 240);
      }
    }
  };

  const reiniciar = () => {
    if (finTimer !== null) {
      window.clearTimeout(finTimer);
      finTimer = null;
    }
    if (errorTimer !== null) {
      window.clearTimeout(errorTimer);
      errorTimer = null;
    }
    sigPieza = 1;
    fallos = 0;
    tiempo = 0;
    terminado = false;
    spanSiguiente.textContent = '1';
    spanTiempo.textContent = '0 s';
    spanErrores.textContent = '0';

    const cuadricula = barajarCuadricula(config.rango);
    botonesPorNumero.clear();
    reemplazarContenido(
      gridEl,
      ...cuadricula.map((numero) => {
        const btn = h(
          'button',
          {
            type: 'button',
            className: 'schulte-cell font-mono-tabular',
            style: {
              width: `${tamanoCelda}px`,
              height: `${tamanoCelda}px`,
              fontSize: `${config.tamanoFuente}px`,
            },
            onClick: () => pulsarCelda(numero),
          },
          String(numero),
        );
        botonesPorNumero.set(numero, btn);
        return btn;
      }),
    );

    iniciarReloj();
  };

  reiniciar();

  const el = h(
    'main',
    { className: 'container-juego-md stack-md' },
    h(
      'div',
      { className: 'flex-between section-header-sm' },
      h(
        'div',
        { className: 'flex-row' },
        h(
          'button',
          { type: 'button', className: 'btn-link-back', onClick: alSalir },
          icono('ArrowLeft', 16),
          h('span', null, 'Salir'),
        ),
        h(
          'span',
          { style: { fontSize: '0.875rem', fontWeight: '600' } },
          `Búsqueda ${config.rango}×${config.rango}${
            modo === 'competicion' && nivelOlimpiada ? ` · ${nivelOlimpiada}` : ''
          }`,
        ),
      ),
      h(
        'div',
        { className: 'flex-row font-mono-tabular', style: { fontSize: '0.875rem', gap: '1.25rem' } },
        config.mostrarSiguiente
          ? h('div', null, h('span', { className: 'text-xs-muted', style: { fontSize: '0.875rem' } }, 'Siguiente: '), spanSiguiente)
          : null,
        h('div', null, h('span', { className: 'text-xs-muted', style: { fontSize: '0.875rem' } }, 'Tiempo: '), spanTiempo),
        h('div', null, h('span', { className: 'text-xs-muted', style: { fontSize: '0.875rem' } }, 'Errores: '), spanErrores),
        h(
          'button',
          { type: 'button', className: 'btn btn-outline btn-sm', onClick: reiniciar },
          icono('RotateCcw', 14),
          h('span', null, 'Reiniciar'),
        ),
      ),
    ),
    h(
      'section',
      { className: 'paper-board game-board', style: { padding: '1.5rem', minHeight: '480px' } },
      gridEl,
    ),
  );

  return {
    el,
    destruir: () => {
      if (reloj !== null) window.clearInterval(reloj);
      if (finTimer !== null) window.clearTimeout(finTimer);
      if (errorTimer !== null) window.clearTimeout(errorTimer);
    },
  };
}
