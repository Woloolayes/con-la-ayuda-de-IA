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

// Lógica pedagógica, distribución del teclado numérico y generación de secuencias al tacto

export const NIVELES_NUMPAD = [
  {
    nivel: 1,
    titulo: 'Nivel 1 · Fila base',
    etiquetaCorta: '4 · 5 · 6 · 0',
    resumen: 'Posición de reposo (índice 4, corazón 5 con relieve, anular 6 y pulgar 0).',
    teclas: ['4', '5', '6', '0'],
  },
  {
    nivel: 2,
    titulo: 'Nivel 2 · Fila superior',
    etiquetaCorta: '4–9 · 0',
    resumen: 'Desplazamiento hacia arriba (7, 8, 9) volviendo siempre a la fila base.',
    teclas: ['4', '5', '6', '7', '8', '9', '0'],
  },
  {
    nivel: 3,
    titulo: 'Nivel 3 · Fila inferior',
    etiquetaCorta: '0–6',
    resumen: 'Desplazamiento hacia abajo (1, 2, 3) y combinación ágil con el pulgar en 0.',
    teclas: ['0', '1', '2', '3', '4', '5', '6'],
  },
  {
    nivel: 4,
    titulo: 'Nivel 4 · Tres filas',
    etiquetaCorta: '0–9 (sin decimal)',
    resumen: 'Combina las tres filas numéricas completas (1–9 y 0) antes de añadir el punto decimal.',
    teclas: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
  },
  {
    nivel: 5,
    titulo: 'Nivel 5 · Completo + decimal',
    etiquetaCorta: '0–9 · punto',
    resumen: 'Teclado numérico completo con cifras aleatorias, códigos e importes decimales.',
    teclas: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '.'],
  },
  {
    nivel: 6,
    titulo: 'Nivel 6 · Operadores y datos',
    etiquetaCorta: '0–9 · . + − × ÷',
    resumen: 'Bloques largos con decimales y operaciones aritméticas para cálculo y oficina.',
    teclas: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '+', '-', '*', '/'],
  },
];

// Asignación de dedos para mano derecha sobre el bloque numérico estándar
export const DEDOS_INFO = [
  { id: 'indice', nombre: 'Índice', teclas: '7 · 4 · 1' },
  { id: 'corazon', nombre: 'Corazón', teclas: '8 · 5 · 2 · /' },
  { id: 'anular', nombre: 'Anular', teclas: '9 · 6 · 3 · . · *' },
  { id: 'menique', nombre: 'Meñique', teclas: '− · + · Intro' },
  { id: 'pulgar', nombre: 'Pulgar', teclas: '0' },
];

export const MAPA_DEDO_TECLA = {
  '7': 'indice',
  '4': 'indice',
  '1': 'indice',
  '/': 'corazon',
  '8': 'corazon',
  '5': 'corazon',
  '2': 'corazon',
  '*': 'anular',
  '9': 'anular',
  '6': 'anular',
  '3': 'anular',
  '.': 'anular',
  '-': 'menique',
  '+': 'menique',
  Enter: 'menique',
  '0': 'pulgar',
};

// Rejilla física del teclado numérico (CSS Grid 4 columnas × 5 filas)
export const DISTRIBUCION_NUMPAD = [
  { valor: 'NumLock', etiqueta: 'Bloq', area: '1 / 1 / 2 / 2', pasiva: true },
  { valor: '/', etiqueta: '/', area: '1 / 2 / 2 / 3', dedo: 'corazon' },
  { valor: '*', etiqueta: '*', area: '1 / 3 / 2 / 4', dedo: 'anular' },
  { valor: '-', etiqueta: '−', area: '1 / 4 / 2 / 5', dedo: 'menique' },

  { valor: '7', etiqueta: '7', area: '2 / 1 / 3 / 2', dedo: 'indice' },
  { valor: '8', etiqueta: '8', area: '2 / 2 / 3 / 3', dedo: 'corazon' },
  { valor: '9', etiqueta: '9', area: '2 / 3 / 3 / 4', dedo: 'anular' },
  { valor: '+', etiqueta: '+', area: '2 / 4 / 4 / 5', dedo: 'menique', alta: true },

  { valor: '4', etiqueta: '4', area: '3 / 1 / 4 / 2', dedo: 'indice', base: true },
  { valor: '5', etiqueta: '5', area: '3 / 2 / 4 / 3', dedo: 'corazon', base: true, relieve: true },
  { valor: '6', etiqueta: '6', area: '3 / 3 / 4 / 4', dedo: 'anular', base: true },

  { valor: '1', etiqueta: '1', area: '4 / 1 / 5 / 2', dedo: 'indice' },
  { valor: '2', etiqueta: '2', area: '4 / 2 / 5 / 3', dedo: 'corazon' },
  { valor: '3', etiqueta: '3', area: '4 / 3 / 5 / 4', dedo: 'anular' },
  { valor: 'Enter', etiqueta: 'Intro', area: '4 / 4 / 6 / 5', dedo: 'menique', alta: true },

  { valor: '0', etiqueta: '0', area: '5 / 1 / 6 / 3', dedo: 'pulgar', ancha: true },
  { valor: '.', etiqueta: '.', area: '5 / 3 / 6 / 4', dedo: 'anular' },
];

export const MODOS_SESION = [
  { id: '20', etiqueta: '20 bloques', tipo: 'bloques', valor: 20 },
  { id: '35', etiqueta: '35 bloques', tipo: 'bloques', valor: 35 },
  { id: '50', etiqueta: '50 bloques', tipo: 'bloques', valor: 50 },
  { id: '60s', etiqueta: '60 s', tipo: 'tiempo', valor: 60 },
];

export function obtenerNivelNumpad(nivel) {
  return NIVELES_NUMPAD.find((n) => n.nivel === nivel) || NIVELES_NUMPAD[0];
}

function azar(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function azarEntero(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function cadenaDesdePool(pool, longitud) {
  let out = '';
  for (let i = 0; i < longitud; i++) {
    out += azar(pool);
  }
  return out;
}

// Genera una secuencia pedagógica de dígitos/operadores para un nivel dado
export function generarBloqueNumpad(nivel, indiceBloque = 0) {
  if (nivel === 1) {
    // Alterna patrones didácticos de la fila base con combinaciones libres
    const patrones = ['456', '654', '465', '546', '504', '605', '4455', '6655', '4560', '0654'];
    if (indiceBloque < 4) {
      return patrones[indiceBloque % patrones.length];
    }
    if (Math.random() < 0.35) {
      return azar(patrones);
    }
    const len = azarEntero(3, 4);
    return cadenaDesdePool(['4', '5', '6', '4', '5', '6', '0'], len);
  }

  if (nivel === 2) {
    // Sube a 7-8-9 y retorna con frecuencia a 4-5-6
    const poolBase = ['4', '5', '6'];
    const poolSup = ['7', '8', '9'];
    const r = Math.random();
    if (r < 0.35) {
      // Patrón vertical dedo a dedo (ej. 474 585 696)
      const col = azarEntero(0, 2);
      const b = poolBase[col];
      const s = poolSup[col];
      return Math.random() < 0.5 ? `${b}${s}${b}` : `${s}${b}${s}${azar(['0', b])}`;
    }
    const len = azarEntero(3, 5);
    return cadenaDesdePool(['4', '5', '6', '7', '8', '9', '7', '8', '9', '0'], len);
  }

  if (nivel === 3) {
    // Baja a 1-2-3 y retorna con frecuencia a 4-5-6 y 0
    const poolBase = ['4', '5', '6'];
    const poolInf = ['1', '2', '3'];
    const r = Math.random();
    if (r < 0.35) {
      const col = azarEntero(0, 2);
      const b = poolBase[col];
      const inf = poolInf[col];
      return Math.random() < 0.5 ? `${b}${inf}${b}` : `${inf}${b}${inf}0`;
    }
    const len = azarEntero(3, 5);
    return cadenaDesdePool(['0', '1', '2', '3', '1', '2', '3', '4', '5', '6'], len);
  }

  if (nivel === 4) {
    // Tres filas completas (0-9) sin punto decimal ni operadores
    const patrones = [
      '147',
      '741',
      '258',
      '852',
      '369',
      '963',
      '7410',
      '9630',
      '1475',
      '8520',
      '753',
      '159',
      '951',
      '357',
      '7890',
      '1230',
    ];
    if (Math.random() < 0.3) {
      return azar(patrones);
    }
    const len = azarEntero(3, 6);
    return cadenaDesdePool(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], len);
  }

  if (nivel === 5) {
    // Importes decimales, códigos y cifras completas 0-9
    const r = Math.random();
    if (r < 0.45) {
      const entero = azarEntero(1, 999);
      const cent = String(azarEntero(0, 99)).padStart(2, '0');
      return `${entero}.${cent}`;
    }
    if (r < 0.72) {
      return String(azarEntero(1000, 99999));
    }
    return cadenaDesdePool(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], azarEntero(4, 6));
  }

  // Nivel 6: operaciones y contabilidad
  const r = Math.random();
  const ops = ['+', '-', '*', '/'];
  if (r < 0.45) {
    const a = azarEntero(10, 999);
    const b = azarEntero(2, 99);
    return `${a}${azar(ops)}${b}`;
  }
  if (r < 0.78) {
    const a = `${azarEntero(5, 499)}.${String(azarEntero(0, 99)).padStart(2, '0')}`;
    const b = `${azarEntero(1, 99)}.${String(azarEntero(0, 99)).padStart(2, '0')}`;
    return `${a}${Math.random() < 0.65 ? '+' : '-'}${b}`;
  }
  const len = azarEntero(5, 7);
  return cadenaDesdePool(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], len);
}

// Normaliza pulsaciones de teclado físico y distingue si proceden del NumPad dedicado
export function normalizarEventoTecladoNumpad(ev) {
  const code = ev.code || '';
  const key = ev.key || '';

  const mapaNumpad = {
    Numpad0: '0',
    Numpad1: '1',
    Numpad2: '2',
    Numpad3: '3',
    Numpad4: '4',
    Numpad5: '5',
    Numpad6: '6',
    Numpad7: '7',
    Numpad8: '8',
    Numpad9: '9',
    NumpadDecimal: '.',
    NumpadAdd: '+',
    NumpadSubtract: '-',
    NumpadMultiply: '*',
    NumpadDivide: '/',
    NumpadEnter: 'Enter',
  };

  if (code in mapaNumpad) {
    return { valor: mapaNumpad[code], desdeNumpad: true };
  }

  if (key === 'Enter') {
    return { valor: 'Enter', desdeNumpad: false };
  }
  if (key === 'Backspace') {
    return { valor: 'Backspace', desdeNumpad: true };
  }
  if (key === ',' || key === '.') {
    return { valor: '.', desdeNumpad: false };
  }
  if (/^[0-9+\-*/]$/.test(key)) {
    return { valor: key, desdeNumpad: false };
  }

  return null;
}

export function formatearEtiquetaTecla(valor) {
  if (valor === 'Enter') return 'Intro';
  if (valor === '-') return '−';
  if (valor === '.') return '. (punto)';
  return valor;
}

export function obtenerNombreDedo(valor) {
  const id = MAPA_DEDO_TECLA[valor];
  const info = DEDOS_INFO.find((d) => d.id === id);
  return info ? info.nombre : '';
}
