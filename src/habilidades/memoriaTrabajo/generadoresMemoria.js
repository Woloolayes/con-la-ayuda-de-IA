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

// Generadores puros para los 6 ejercicios de Memoria de trabajo

function azar(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function azarEntero(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function barajar(arr) {
  const copia = [...arr];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export const TIEMPOS_FLASH_MS = [350, 550, 800, 1100, 1500, 2000];

export const COLORES_MEMORIA = [
  { id: 'rojo', nombre: 'Rojo', bg: '#dc2626', fg: '#ffffff' },
  { id: 'verde', nombre: 'Verde', bg: '#16a34a', fg: '#ffffff' },
  { id: 'azul', nombre: 'Azul', bg: '#2563eb', fg: '#ffffff' },
  { id: 'amarillo', nombre: 'Amarillo', bg: '#eab308', fg: '#1c1917' },
  { id: 'morado', nombre: 'Morado', bg: '#7c3aed', fg: '#ffffff' },
  { id: 'naranja', nombre: 'Naranja', bg: '#ea580c', fg: '#ffffff' },
];

export const NIVELES_POR_EJERCICIO = {
  mt_flash_reves: [
    { nivel: 1, titulo: 'Nivel 1 · 3 dígitos', etiquetaCorta: '3 cifras', resumen: 'Retén 3 dígitos en flash y escríbelos al revés.', digitos: 3 },
    { nivel: 2, titulo: 'Nivel 2 · 4 dígitos', etiquetaCorta: '4 cifras', resumen: 'Retén 4 dígitos en flash e invierte su orden.', digitos: 4 },
    { nivel: 3, titulo: 'Nivel 3 · 5 dígitos', etiquetaCorta: '5 cifras', resumen: 'Retén 5 dígitos en flash y anótalos al revés.', digitos: 5 },
    { nivel: 4, titulo: 'Nivel 4 · 6 dígitos', etiquetaCorta: '6 cifras', resumen: 'Retén 6 dígitos en flash y escríbelos al revés.', digitos: 6 },
  ],
  mt_flash_secuencias_reves: [
    { nivel: 1, titulo: 'Nivel 1 · 3 flashes', etiquetaCorta: '3 cifras', resumen: '3 cifras independientes una a una, respuesta inversa.', longitud: 3 },
    { nivel: 2, titulo: 'Nivel 2 · 4 flashes', etiquetaCorta: '4 cifras', resumen: '4 cifras en flashes independientes, respuesta inversa.', longitud: 4 },
    { nivel: 3, titulo: 'Nivel 3 · 5 flashes', etiquetaCorta: '5 cifras', resumen: '5 cifras una a una en flash, respuesta al revés.', longitud: 5 },
    { nivel: 4, titulo: 'Nivel 4 · 6 flashes', etiquetaCorta: '6 cifras', resumen: '6 cifras consecutivas para invertir al final.', longitud: 6 },
  ],
  mt_flash_operacion: [
    { nivel: 1, titulo: 'Nivel 1 · 2 letras (+ / −)', etiquetaCorta: 'A, B', resumen: 'Memoriza A y B en flash y calcula A + B o A − B.', vars: 2, ops: 'basico' },
    { nivel: 2, titulo: 'Nivel 2 · 2 letras (+ / − / ×)', etiquetaCorta: 'A, B · ×', resumen: 'Incluye multiplicaciones con dos variables en flash.', vars: 2, ops: 'medio' },
    { nivel: 3, titulo: 'Nivel 3 · 3 letras', etiquetaCorta: 'A, B, C', resumen: 'Tres variables en flash y operaciones combinadas.', vars: 3, ops: 'avanzado' },
    { nivel: 4, titulo: 'Nivel 4 · 4 letras', etiquetaCorta: 'A, B, C, D', resumen: 'Cuatro variables en flash y cálculo encadenado.', vars: 4, ops: 'experto' },
  ],
  mt_recordar_cifra: [
    { nivel: 1, titulo: 'Nivel 1 · 1 operación', etiquetaCorta: 'Cifra + 1 op.', resumen: 'Recuerda una cifra, haz 1 operación y encadénalas al final.', pasos: 1, maxBase: 9 },
    { nivel: 2, titulo: 'Nivel 2 · 2 operaciones', etiquetaCorta: 'Cifra + 2 ops.', resumen: 'Recuerda la cifra inicial mientras encadenas 2 operaciones.', pasos: 2, maxBase: 12 },
    { nivel: 3, titulo: 'Nivel 3 · 3 operaciones', etiquetaCorta: 'Cifra + 3 ops.', resumen: 'Tres operaciones encadenadas antes de recuperar la cifra.', pasos: 3, maxBase: 15 },
    { nivel: 4, titulo: 'Nivel 4 · 4 operaciones', etiquetaCorta: 'Cifra + 4 ops.', resumen: 'Cadena larga con sumas, restas y multiplicaciones.', pasos: 4, maxBase: 15 },
  ],
  mt_simbolos_colores: [
    { nivel: 1, titulo: 'Nivel 1 · 2 colores (+ / −)', etiquetaCorta: '2 pares', resumen: 'Asocia 2 cifras a 2 colores y suma o resta.', pares: 2, modo: 'basico' },
    { nivel: 2, titulo: 'Nivel 2 · 2 colores (+ / − / ×)', etiquetaCorta: '2 pares · ×', resumen: 'Como el anterior añadiendo multiplicación.', pares: 2, modo: 'medio' },
    { nivel: 3, titulo: 'Nivel 3 · 3 colores', etiquetaCorta: '3 pares', resumen: 'Recuerda 3 asociaciones color–cifra y opera con ellas.', pares: 3, modo: 'avanzado' },
    { nivel: 4, titulo: 'Nivel 4 · 4 colores', etiquetaCorta: '4 pares', resumen: 'Cuatro colores con cifras en flash y expresión combinada.', pares: 4, modo: 'experto' },
  ],
  mt_busqueda_compleja: [
    { nivel: 1, titulo: 'Nivel 1 · 2 categorías', etiquetaCorta: '1, A, 2, B…', resumen: 'Cuadrícula 4×4 alternando números y letras (16 celdas).', cols: 4, filas: 4, rondas: 8, cats: ['numeros', 'letras'] },
    { nivel: 2, titulo: 'Nivel 2 · 3 categorías', etiquetaCorta: '1, A, DO…', resumen: 'Cuadrícula 6×3: números, letras y notas musicales (18 celdas).', cols: 6, filas: 3, rondas: 6, cats: ['numeros', 'letras', 'notas'] },
    { nivel: 3, titulo: 'Nivel 3 · 4 categorías', etiquetaCorta: '1, A, DO, lunes…', resumen: 'Cuadrícula 5×4 añadiendo días de la semana (20 celdas).', cols: 5, filas: 4, rondas: 5, cats: ['numeros', 'letras', 'notas', 'dias'] },
    { nivel: 4, titulo: 'Nivel 4 · 5 categorías', etiquetaCorta: '1, A, DO, lunes, enero…', resumen: 'Cuadrícula 5×5 completa con meses del año (25 celdas).', cols: 5, filas: 5, rondas: 5, cats: ['numeros', 'letras', 'notas', 'dias', 'meses'] },
  ],
};

// 1. Flash revés
export function generarFlashReves(nivel = 1) {
  const cfg = NIVELES_POR_EJERCICIO.mt_flash_reves.find((n) => n.nivel === nivel) || NIVELES_POR_EJERCICIO.mt_flash_reves[0];
  const min = Math.pow(10, cfg.digitos - 1);
  const max = Math.pow(10, cfg.digitos) - 1;
  let original = String(azarEntero(min, max));
  // Evitar capicúas triviales donde al revés es igual al original
  let intentos = 0;
  while (original === original.split('').reverse().join('') && intentos < 10) {
    original = String(azarEntero(min, max));
    intentos += 1;
  }
  const respuesta = original.split('').reverse().join('');
  return { original, respuesta, digitos: cfg.digitos };
}

// 2. Flash secuencias revés
export function generarFlashSecuenciaReves(nivel = 1) {
  const cfg = NIVELES_POR_EJERCICIO.mt_flash_secuencias_reves.find((n) => n.nivel === nivel) || NIVELES_POR_EJERCICIO.mt_flash_secuencias_reves[0];
  const cifras = [];
  for (let i = 0; i < cfg.longitud; i++) {
    let d = String(azarEntero(0, 9));
    while (i > 0 && d === cifras[i - 1]) {
      d = String(azarEntero(0, 9));
    }
    cifras.push(d);
  }
  return {
    cifras,
    original: cifras.join(''),
    respuesta: [...cifras].reverse().join(''),
    longitud: cfg.longitud,
  };
}

// 3. Flash y operación (A=2, B=5 -> A + B)
export function generarFlashOperacion(nivel = 1) {
  const cfg = NIVELES_POR_EJERCICIO.mt_flash_operacion.find((n) => n.nivel === nivel) || NIVELES_POR_EJERCICIO.mt_flash_operacion[0];
  const letras = ['A', 'B', 'C', 'D'].slice(0, cfg.vars);
  const asignaciones = letras.map((letra) => ({
    letra,
    valor: azarEntero(2, 9),
  }));
  const [a, b, c, d] = asignaciones.map((x) => x.valor);

  let expresion = '';
  let respuesta = 0;
  let calculo = '';

  if (cfg.vars === 2) {
    const op = cfg.ops === 'basico' ? azar(['+', '-']) : azar(['+', '-', '×']);
    if (op === '+') {
      expresion = 'A + B';
      respuesta = a + b;
      calculo = `${a} + ${b} = ${respuesta}`;
    } else if (op === '-') {
      if (a >= b) {
        expresion = 'A − B';
        respuesta = a - b;
        calculo = `${a} − ${b} = ${respuesta}`;
      } else {
        expresion = 'B − A';
        respuesta = b - a;
        calculo = `${b} − ${a} = ${respuesta}`;
      }
    } else {
      expresion = 'A × B';
      respuesta = a * b;
      calculo = `${a} × ${b} = ${respuesta}`;
    }
  } else if (cfg.vars === 3) {
    const tipo = azar(['sum_sub', 'mul_add', 'add_mul']);
    if (tipo === 'sum_sub') {
      const aAdj = Math.max(a, c + 1);
      asignaciones[0].valor = aAdj;
      expresion = 'A + B − C';
      respuesta = aAdj + b - c;
      calculo = `${aAdj} + ${b} − ${c} = ${respuesta}`;
    } else if (tipo === 'mul_add') {
      expresion = 'A × B + C';
      respuesta = a * b + c;
      calculo = `${a} × ${b} + ${c} = ${respuesta}`;
    } else {
      expresion = '(A + B) × C';
      respuesta = (a + b) * c;
      calculo = `(${a} + ${b}) × ${c} = ${respuesta}`;
    }
  } else {
    const tipo = azar(['linear', 'pairs_mul']);
    if (tipo === 'linear') {
      const sumBase = a + b + c;
      const dAdj = Math.min(d, sumBase - 1);
      asignaciones[3].valor = dAdj;
      expresion = 'A + B + C − D';
      respuesta = sumBase - dAdj;
      calculo = `${a} + ${b} + ${c} − ${dAdj} = ${respuesta}`;
    } else {
      expresion = 'A × B + C − D';
      const val = a * b + c - d;
      if (val < 0) {
        expresion = 'A × B + C + D';
        respuesta = a * b + c + d;
        calculo = `${a} × ${b} + ${c} + ${d} = ${respuesta}`;
      } else {
        respuesta = val;
        calculo = `${a} × ${b} + ${c} − ${d} = ${respuesta}`;
      }
    }
  }

  return {
    asignaciones,
    expresion,
    respuesta,
    explicacion: `${asignaciones.map((x) => `${x.letra}=${x.valor}`).join(', ')} → ${calculo}`,
  };
}

// 4. Recordar cifra + operaciones encadenadas
export function generarRecordarCifra(nivel = 1) {
  const cfg = NIVELES_POR_EJERCICIO.mt_recordar_cifra.find((n) => n.nivel === nivel) || NIVELES_POR_EJERCICIO.mt_recordar_cifra[0];
  const cifraBase = azarEntero(2, cfg.maxBase);
  const pasos = [];

  // Primera operación independiente de la cifra recordada
  const op1 = nivel >= 3 && Math.random() < 0.35 ? '×' : Math.random() < 0.6 ? '+' : '−';
  let a1;
  let b1;
  let resActual;
  if (op1 === '+') {
    a1 = azarEntero(2, 9);
    b1 = azarEntero(2, 9);
    resActual = a1 + b1;
  } else if (op1 === '−') {
    b1 = azarEntero(2, 7);
    a1 = b1 + azarEntero(2, 9);
    resActual = a1 - b1;
  } else {
    a1 = azarEntero(2, 6);
    b1 = azarEntero(2, 5);
    resActual = a1 * b1;
  }
  pasos.push({
    titulo: `Operación 1 de ${cfg.pasos}`,
    texto: `${a1} ${op1} ${b1} = ?`,
    calculo: `${a1} ${op1} ${b1} = ${resActual}`,
    resultado: resActual,
    esFinal: false,
  });

  // Siguientes operaciones intermedias encadenadas al resultado anterior
  for (let i = 2; i <= cfg.pasos; i++) {
    const prev = resActual;
    let op = azar(['+', '−']);
    if (nivel >= 4 && i === 2 && prev <= 12 && Math.random() < 0.4) op = '×';
    let b;
    let next;
    if (op === '+') {
      b = azarEntero(2, 9);
      next = prev + b;
    } else if (op === '−' && prev > 3) {
      b = azarEntero(2, Math.min(8, prev - 1));
      next = prev - b;
    } else if (op === '×') {
      b = azarEntero(2, 3);
      next = prev * b;
    } else {
      op = '+';
      b = azarEntero(2, 9);
      next = prev + b;
    }
    resActual = next;
    pasos.push({
      titulo: `Operación ${i} de ${cfg.pasos}`,
      texto: `Resultado anterior ${op} ${b} = ?`,
      calculo: `${prev} ${op} ${b} = ${resActual}`,
      resultado: resActual,
      esFinal: false,
    });
  }

  // Operación final: encadena el último resultado con la cifra recordada
  const prevFinal = resActual;
  let opFinal = azar(['+', '−']);
  if (nivel >= 4 && prevFinal <= 15 && cifraBase <= 9 && Math.random() < 0.35) {
    opFinal = '×';
  }
  if (opFinal === '−' && prevFinal < cifraBase) {
    opFinal = '+';
  }
  const resultadoFinal =
    opFinal === '+'
      ? prevFinal + cifraBase
      : opFinal === '−'
        ? prevFinal - cifraBase
        : prevFinal * cifraBase;

  pasos.push({
    titulo: 'Operación final',
    texto: `Resultado anterior ${opFinal} cifra recordada = ?`,
    calculo: `${prevFinal} ${opFinal} ${cifraBase} = ${resultadoFinal}`,
    resultado: resultadoFinal,
    esFinal: true,
  });

  return {
    cifraBase,
    pasos,
    respuestaFinal: resultadoFinal,
    resumenCadena: `Cifra recordada: ${cifraBase} · ${pasos.map((p) => p.calculo).join(' · ')}`,
  };
}

// 5. Asociar símbolos y colores en flash
export function generarSimbolosColores(nivel = 1) {
  const cfg = NIVELES_POR_EJERCICIO.mt_simbolos_colores.find((n) => n.nivel === nivel) || NIVELES_POR_EJERCICIO.mt_simbolos_colores[0];
  const colores = barajar(COLORES_MEMORIA).slice(0, cfg.pares);
  const valoresUsados = barajar([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, cfg.pares);
  const pares = colores.map((color, idx) => ({ color, valor: valoresUsados[idx] }));

  // Elegir orden de consulta independiente del orden mostrado
  const orden = barajar(pares);
  const tokens = [];
  let respuesta = 0;
  let calculo = '';

  if (cfg.pares === 2) {
    let [p1, p2] = orden;
    const op = cfg.modo === 'basico' ? azar(['+', '−']) : azar(['×', '+', '−']);
    if (op === '−' && p1.valor < p2.valor) [p1, p2] = [p2, p1];
    tokens.push({ tipo: 'color', ...p1 }, { tipo: 'op', texto: op }, { tipo: 'color', ...p2 });
    respuesta = op === '+' ? p1.valor + p2.valor : op === '−' ? p1.valor - p2.valor : p1.valor * p2.valor;
    calculo = `${p1.valor} ${op} ${p2.valor} = ${respuesta}`;
  } else if (cfg.pares === 3) {
    const [p1, p2, p3] = orden;
    const tipo = azar(['add_sub', 'mul_add']);
    if (tipo === 'add_sub') {
      const val = p1.valor + p2.valor - p3.valor;
      if (val >= 0) {
        tokens.push(
          { tipo: 'color', ...p1 },
          { tipo: 'op', texto: '+' },
          { tipo: 'color', ...p2 },
          { tipo: 'op', texto: '−' },
          { tipo: 'color', ...p3 },
        );
        respuesta = val;
        calculo = `${p1.valor} + ${p2.valor} − ${p3.valor} = ${respuesta}`;
      } else {
        tokens.push(
          { tipo: 'color', ...p1 },
          { tipo: 'op', texto: '+' },
          { tipo: 'color', ...p2 },
          { tipo: 'op', texto: '+' },
          { tipo: 'color', ...p3 },
        );
        respuesta = p1.valor + p2.valor + p3.valor;
        calculo = `${p1.valor} + ${p2.valor} + ${p3.valor} = ${respuesta}`;
      }
    } else {
      tokens.push(
        { tipo: 'color', ...p1 },
        { tipo: 'op', texto: '×' },
        { tipo: 'color', ...p2 },
        { tipo: 'op', texto: '+' },
        { tipo: 'color', ...p3 },
      );
      respuesta = p1.valor * p2.valor + p3.valor;
      calculo = `${p1.valor} × ${p2.valor} + ${p3.valor} = ${respuesta}`;
    }
  } else {
    const [p1, p2, p3, p4] = orden;
    const val = p1.valor + p2.valor + p3.valor - p4.valor;
    if (val >= 0 && Math.random() < 0.5) {
      tokens.push(
        { tipo: 'color', ...p1 },
        { tipo: 'op', texto: '+' },
        { tipo: 'color', ...p2 },
        { tipo: 'op', texto: '+' },
        { tipo: 'color', ...p3 },
        { tipo: 'op', texto: '−' },
        { tipo: 'color', ...p4 },
      );
      respuesta = val;
      calculo = `${p1.valor} + ${p2.valor} + ${p3.valor} − ${p4.valor} = ${respuesta}`;
    } else {
      tokens.push(
        { tipo: 'color', ...p1 },
        { tipo: 'op', texto: '×' },
        { tipo: 'color', ...p2 },
        { tipo: 'op', texto: '+' },
        { tipo: 'color', ...p3 },
        { tipo: 'op', texto: '+' },
        { tipo: 'color', ...p4 },
      );
      respuesta = p1.valor * p2.valor + p3.valor + p4.valor;
      calculo = `${p1.valor} × ${p2.valor} + ${p3.valor} + ${p4.valor} = ${respuesta}`;
    }
  }

  return {
    pares,
    tokens,
    respuesta,
    explicacion: `${pares.map((p) => `${p.color.nombre}=${p.valor}`).join(', ')} → ${calculo}`,
  };
}

// 6. Búsqueda compleja (categorías intercaladas)
const CATEGORIAS_BUSQUEDA = {
  numeros: { nombre: 'Números', items: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'] },
  letras: { nombre: 'Letras', items: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'] },
  notas: { nombre: 'Notas', items: ['DO', 'RE', 'MI', 'FA', 'SOL', 'LA', 'SI'] },
  dias: { nombre: 'Días', items: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'] },
  meses: { nombre: 'Meses', items: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'] },
};

export function generarBusquedaCompleja(nivel = 1) {
  const cfg = NIVELES_POR_EJERCICIO.mt_busqueda_compleja.find((n) => n.nivel === nivel) || NIVELES_POR_EJERCICIO.mt_busqueda_compleja[0];
  const secuenciaOrdenada = [];
  for (let r = 0; r < cfg.rondas; r++) {
    for (const catId of cfg.cats) {
      const cat = CATEGORIAS_BUSQUEDA[catId];
      secuenciaOrdenada.push({
        id: `${catId}_${r}`,
        etiqueta: cat.items[r],
        categoria: cat.nombre,
        ronda: r + 1,
      });
    }
  }

  const ejemploCount = Math.min(secuenciaOrdenada.length, cfg.cats.length + 2);
  const ejemploOrden = secuenciaOrdenada.slice(0, ejemploCount).map((x) => x.etiqueta).join(', ') + '…';

  return {
    nivel: cfg.nivel,
    cols: cfg.cols,
    filas: cfg.filas,
    total: secuenciaOrdenada.length,
    categoriasNombres: cfg.cats.map((id) => CATEGORIAS_BUSQUEDA[id].nombre),
    ejemploOrden,
    secuenciaOrdenada,
    celdasBarajadas: barajar(secuenciaOrdenada),
  };
}
