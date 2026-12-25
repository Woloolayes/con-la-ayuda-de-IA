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

import { h } from './dom.js';
import { icono } from './iconos.js';

export function crearFilaNumero({ id, etiqueta, subtitulo = '', valor, min, max, step, esDecimal = false, alCambiar }) {
  const input = h('input', {
    id,
    type: 'number',
    min,
    max,
    step,
    value: valor,
    className: 'input-control input-num',
    onInput: (e) => {
      const num = esDecimal ? parseFloat(e.target.value) : parseInt(e.target.value, 10);
      if (Number.isNaN(num)) return;
      const limitado = Math.min(max, Math.max(min, num));
      alCambiar(limitado);
    },
    onBlur: (e) => {
      const num = esDecimal ? parseFloat(e.target.value) : parseInt(e.target.value, 10);
      if (Number.isNaN(num)) {
        e.target.value = String(valor);
      } else {
        const limitado = Math.min(max, Math.max(min, num));
        e.target.value = String(limitado);
      }
    },
  });

  const labelWrap = subtitulo
    ? h('div', null, h('label', { for: id, style: { display: 'block', fontWeight: '600', color: '#1c1917' } }, etiqueta), h('span', { className: 'text-xs-muted' }, subtitulo))
    : h('label', { for: id, style: { fontWeight: '500', color: '#292524' } }, etiqueta);

  const fila = h('div', { className: 'flex-between', style: { flexWrap: 'nowrap' } }, labelWrap, input);
  return { fila, input };
}

export function crearBotonesControles({ alAceptar, alCancelar, alRestaurar }) {
  return h(
    'div',
    { className: 'stack-xs', style: { paddingTop: '0.5rem' } },
    h(
      'div',
      { className: 'grid-2-sm' },
      h(
        'button',
        { type: 'button', className: 'btn btn-emerald', onClick: alAceptar },
        icono('Check', 16),
        h('span', null, 'Aceptar'),
      ),
      h(
        'button',
        { type: 'button', className: 'btn btn-red', onClick: alCancelar },
        icono('X', 16),
        h('span', null, 'Cancelar'),
      ),
    ),
    h(
      'button',
      {
        type: 'button',
        className: 'btn-link-subtle btn-full',
        onClick: alRestaurar,
      },
      'Restaurar valores por defecto',
    ),
  );
}

// Registra atajo global de teclado respetando teclas modificadoras, repetición y botones de salida
export function registrarTecladoJuego(alAccionar, selectorIgnorado = 'button[data-salir="true"]') {
  const ignoradas = new Set(['Tab', 'Escape', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock']);
  const alPulsarTecla = (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (ignoradas.has(e.key)) return;
    if (
      e.target instanceof HTMLElement &&
      selectorIgnorado &&
      e.target.closest(selectorIgnorado) &&
      (e.key === 'Enter' || e.key === ' ')
    ) {
      return;
    }
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
    }
    alAccionar(e);
  };
  window.addEventListener('keydown', alPulsarTecla);
  return () => window.removeEventListener('keydown', alPulsarTecla);
}

export const AVISO_CUALQUIER_TECLA = 'O pulsa cualquier tecla del teclado.';

export function crearAvisoTeclado(texto = AVISO_CUALQUIER_TECLA) {
  return h('span', { className: 'text-xs-muted' }, texto);
}

const TECLAS_MODIFICADORAS_ATAJO = new Set([
  'Shift',
  'Control',
  'Alt',
  'Meta',
  'CapsLock',
  'NumLock',
  'ScrollLock',
  'AltGraph',
]);

// Estándar para ejercicios por rondas/flash: permite activar Empezar sesión,
// Siguiente ronda y Repetir sesión pulsando cualquier tecla no modificadora.
export function registrarAtajoCualquierTecla(
  alAccionar,
  { activo = () => true, obtenerMarca = () => 0, esperaMs = 160 } = {},
) {
  const alPulsarTecla = (e) => {
    if (!activo()) return;
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (TECLAS_MODIFICADORAS_ATAJO.has(e.key)) return;
    if (Date.now() - obtenerMarca() < esperaMs) return;
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (alAccionar(e) !== false) {
      e.preventDefault();
    }
  };
  window.addEventListener('keydown', alPulsarTecla);
  return () => window.removeEventListener('keydown', alPulsarTecla);
}
