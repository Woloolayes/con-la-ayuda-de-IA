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

// Estructuras geométricas para la categoría Campo Visual.
// Cada celda se posiciona en coordenadas (x, y) relativas al centro (0, 0) en unidades de celda.

export const ESTRUCTURAS_CAMPO_VISUAL = [
  {
    id: 1,
    nombre: '2 celdas · Pareja horizontal',
    celdas: [
      { x: -0.5, y: 0 },
      { x: 0.5, y: 0 },
    ],
  },
  {
    id: 2,
    nombre: '3 celdas · Triángulo equilátero',
    celdas: [
      { x: 0, y: -0.52 },
      { x: -0.6, y: 0.52 },
      { x: 0.6, y: 0.52 },
    ],
  },
  {
    id: 3,
    nombre: '4 celdas · Cuadrado 2×2',
    celdas: [
      { x: -0.5, y: -0.5 },
      { x: 0.5, y: -0.5 },
      { x: -0.5, y: 0.5 },
      { x: 0.5, y: 0.5 },
    ],
  },
  {
    id: 4,
    nombre: '5 celdas · Cruz central',
    celdas: [
      { x: 0, y: 0 },
      { x: 0, y: -1 },
      { x: 0, y: 1 },
      { x: -1, y: 0 },
      { x: 1, y: 0 },
    ],
  },
  {
    id: 5,
    nombre: '6 celdas · Rectángulo 3×2',
    celdas: [
      { x: -1, y: -0.5 },
      { x: 0, y: -0.5 },
      { x: 1, y: -0.5 },
      { x: -1, y: 0.5 },
      { x: 0, y: 0.5 },
      { x: 1, y: 0.5 },
    ],
  },
  {
    id: 6,
    nombre: '7 celdas · Disposición hexagonal',
    celdas: [
      { x: 0, y: 0 },
      { x: 1.22, y: 0 },
      { x: 0.61, y: 1.057 },
      { x: -0.61, y: 1.057 },
      { x: -1.22, y: 0 },
      { x: -0.61, y: -1.057 },
      { x: 0.61, y: -1.057 },
    ],
  },
  {
    id: 7,
    nombre: '8 celdas · Marco periférico 3×3',
    celdas: [
      { x: -1, y: -1 },
      { x: 0, y: -1 },
      { x: 1, y: -1 },
      { x: -1, y: 0 },
      { x: 1, y: 0 },
      { x: -1, y: 1 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ],
  },
  {
    id: 8,
    nombre: '9 celdas · Cuadrado 3×3',
    celdas: [
      { x: -1, y: -1 },
      { x: 0, y: -1 },
      { x: 1, y: -1 },
      { x: -1, y: 0 },
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: -1, y: 1 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ],
  },
  {
    id: 9,
    nombre: '10 celdas · Bloque 3-4-3',
    celdas: [
      { x: -1, y: -1 },
      { x: 0, y: -1 },
      { x: 1, y: -1 },
      { x: -1.5, y: 0 },
      { x: -0.5, y: 0 },
      { x: 0.5, y: 0 },
      { x: 1.5, y: 0 },
      { x: -1, y: 1 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ],
  },
  {
    id: 10,
    nombre: '11 celdas · Cruz amplia 3-5-3',
    celdas: [
      { x: -1, y: -1 },
      { x: 0, y: -1 },
      { x: 1, y: -1 },
      { x: -2, y: 0 },
      { x: -1, y: 0 },
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: -1, y: 1 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ],
  },
  {
    id: 11,
    nombre: '12 celdas · Rectángulo 4×3',
    celdas: [
      { x: -1.5, y: -1 },
      { x: -0.5, y: -1 },
      { x: 0.5, y: -1 },
      { x: 1.5, y: -1 },
      { x: -1.5, y: 0 },
      { x: -0.5, y: 0 },
      { x: 0.5, y: 0 },
      { x: 1.5, y: 0 },
      { x: -1.5, y: 1 },
      { x: -0.5, y: 1 },
      { x: 0.5, y: 1 },
      { x: 1.5, y: 1 },
    ],
  },
  {
    id: 12,
    nombre: '13 celdas · Rombo 1-3-5-3-1',
    celdas: [
      { x: 0, y: -2 },
      { x: -1, y: -1 },
      { x: 0, y: -1 },
      { x: 1, y: -1 },
      { x: -2, y: 0 },
      { x: -1, y: 0 },
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: -1, y: 1 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 0, y: 2 },
    ],
  },
];

export function obtenerEstructuraCampoVisual(idEstructura) {
  return (
    ESTRUCTURAS_CAMPO_VISUAL.find((e) => e.id === idEstructura) ||
    ESTRUCTURAS_CAMPO_VISUAL[3]
  );
}

export function calcularTamanoCeldaCampoVisual(tamanoFuente) {
  return Math.max(32, Math.round(tamanoFuente * 1.68));
}

export function calcularCajaCampoVisual(celdas, tamanoFuente, separacionCeldas) {
  const tamanoCelda = calcularTamanoCeldaCampoVisual(tamanoFuente);
  const paso = tamanoCelda + Math.max(0, separacionCeldas);

  const xs = celdas.map((c) => c.x);
  const ys = celdas.map((c) => c.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const anchoTotal = Math.round((maxX - minX) * paso + tamanoCelda);
  const altoTotal = Math.round((maxY - minY) * paso + tamanoCelda);

  const posiciones = celdas.map((c) => ({
    left: Math.round((c.x - minX) * paso),
    top: Math.round((c.y - minY) * paso),
  }));

  return { tamanoCelda, anchoTotal, altoTotal, posiciones };
}
