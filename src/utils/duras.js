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

// Funciones matemáticas y combinatorias originales (duras.js + barajado de Búsqueda)

export function aleatorioentre(min, max) {
  const minCeil = Math.ceil(min);
  const maxFloor = Math.floor(max);
  return Math.floor(Math.random() * (maxFloor - minCeil + 1) + minCeil);
}

// Elige nturnos aleatorios no consecutivos dentro de [n1, rango - n2 - 1], ordenados de menor a mayor
export function turnosnoconsec(rango, nturnos, n1, n2) {
  const contenedor = [];
  for (let i = 0; i < rango; i++) {
    contenedor[i] = i;
  }

  if (n1 > 0) {
    contenedor.splice(0, n1);
  }
  if (n2 > 0 && contenedor.length >= n2) {
    contenedor.splice(contenedor.length - n2, n2);
  } else if (n2 > 0) {
    return [];
  }

  const resultado = [];
  while (resultado.length < nturnos && contenedor.length > 0) {
    const alea = contenedor[aleatorioentre(0, contenedor.length - 1)];
    resultado.push(alea);

    const index = contenedor.indexOf(alea);
    if (index >= 0) contenedor.splice(index, 1);

    const index1 = contenedor.indexOf(alea - 1);
    if (index1 >= 0) contenedor.splice(index1, 1);

    const index2 = contenedor.indexOf(alea + 1);
    if (index2 >= 0) contenedor.splice(index2, 1);
  }

  resultado.sort((a, b) => a - b);
  return resultado;
}

export function turnosmuestra(fijacionesportest, proporcionmuestras, intervalorespuesta) {
  return turnosnoconsec(
    fijacionesportest,
    Math.floor((fijacionesportest * proporcionmuestras) / 100),
    1,
    intervalorespuesta,
  );
}

export function formaobjetivo(tamanofijacion) {
  const guarismos = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', ' ', ' ', ' ', ' ', ' '];
  const objetivo = [];
  let eleccion = 9;

  for (let i = 0; i < tamanofijacion; i++) {
    if (tamanofijacion < 4 || objetivo[i - 1] === ' ' || i === 0 || i === tamanofijacion - 1) {
      eleccion = 9;
    } else if (tamanofijacion > 3 && tamanofijacion < 5) {
      eleccion = 10;
    } else if (tamanofijacion > 4 && tamanofijacion < 7) {
      eleccion = 11;
    } else if (tamanofijacion > 6 && tamanofijacion < 9) {
      eleccion = 12;
    } else if (tamanofijacion > 8 && tamanofijacion < 12) {
      eleccion = 13;
    } else {
      eleccion = 14;
    }
    objetivo[i] = guarismos[aleatorioentre(0, eleccion)];
  }
  return objetivo;
}

export function formaantiobjetivo(objetivo) {
  const sologuarismos = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const antiobjetivo = [...objetivo];
  const paracambiar = [];

  for (let u = 0; u < objetivo.length; u++) {
    if (objetivo[u] !== ' ') {
      paracambiar.push(u);
    }
  }

  if (paracambiar.length === 0) return antiobjetivo;

  const posicionFalsa = paracambiar[aleatorioentre(0, paracambiar.length - 1)];
  const digitoOriginal = antiobjetivo[posicionFalsa];
  const disponibles = sologuarismos.filter((d) => d !== digitoOriginal);
  const cifraFalsa = disponibles[aleatorioentre(0, disponibles.length - 1)];

  antiobjetivo[posicionFalsa] = cifraFalsa;
  return antiobjetivo;
}

// Ajusta anchopizarra para que siempre sea divisible por tamanofijacion
export function ajustarAnchoDivisible(ancho, tamanofijacion) {
  const tam = Math.max(1, tamanofijacion);
  if (ancho < tam) return tam;
  if (ancho % tam === 0) return ancho;

  for (let i = 1; i < ancho + tam; i++) {
    if (ancho - i >= tam && (ancho - i) % tam === 0) {
      return ancho - i;
    }
    if ((ancho + i) % tam === 0) {
      return ancho + i;
    }
  }
  return tam;
}

// Barajado aleatorio uniforme (Fisher-Yates) para los números de Búsqueda
export function barajarCuadricula(rango) {
  const total = rango * rango;
  const numeros = Array.from({ length: total }, (_, idx) => idx + 1);
  for (let i = numeros.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [numeros[i], numeros[j]] = [numeros[j], numeros[i]];
  }
  return numeros;
}

// Calcula el tamaño de celda y la separación entre celdas en Búsqueda a partir del tamaño de fuente.
// Al reducir la fuente se reduce también la celda y se juntan más todas las celdas, y viceversa.
export function calcularGeometriaBusqueda(tamanoFuente) {
  const tamanoCelda = Math.max(26, Math.round(tamanoFuente * 1.65));
  const separacionCeldas = Math.max(2, Math.round(tamanoFuente * 0.16));
  return { tamanoCelda, separacionCeldas };
}

// Genera de forma uniforme un reparto de sumaObjetivo entre totalCeldas dígitos en [0, maxPorCelda]
function componerSumaAcotada(totalCeldas, sumaObjetivo, maxPorCelda) {
  const dp = Array.from({ length: totalCeldas + 1 }, () =>
    Array(sumaObjetivo + 1).fill(0),
  );
  dp[0][0] = 1;

  for (let i = 1; i <= totalCeldas; i++) {
    for (let s = 0; s <= sumaObjetivo; s++) {
      let total = 0;
      for (let d = 0; d <= maxPorCelda && d <= s; d++) {
        total += dp[i - 1][s - d];
      }
      dp[i][s] = total;
    }
  }

  if (dp[totalCeldas][sumaObjetivo] === 0) {
    return Array(totalCeldas).fill(1);
  }

  const resultado = [];
  let restante = sumaObjetivo;
  for (let i = totalCeldas; i >= 1; i--) {
    const totalFormas = dp[i][restante];
    let tiro = Math.random() * totalFormas;
    for (let d = 0; d <= maxPorCelda && d <= restante; d++) {
      const formasConD = dp[i - 1][restante - d];
      if (tiro < formasConD) {
        resultado.push(d);
        restante -= d;
        break;
      }
      tiro -= formasConD;
    }
  }

  return resultado;
}

// Genera una muestra para Campo Visual: cada celda contiene una cifra entre 0 y 2.
// Si es objetivo, la suma total es igual a totalCeldas; si es antiobjetivo, varía en +1 o -1.
export function generarMuestraCampoVisual(totalCeldas, esAntiobjetivo, muestraAnterior = null) {
  const maxPorCelda = 2;
  let sumaObjetivo = totalCeldas;

  if (esAntiobjetivo) {
    const desplazamiento = Math.random() < 0.5 ? -1 : 1;
    sumaObjetivo = Math.max(0, Math.min(totalCeldas * maxPorCelda, totalCeldas + desplazamiento));
  }

  for (let intento = 0; intento < 8; intento++) {
    const candidato = componerSumaAcotada(totalCeldas, sumaObjetivo, maxPorCelda);
    if (
      !muestraAnterior ||
      candidato.some((v, idx) => v !== muestraAnterior[idx])
    ) {
      return candidato;
    }
  }

  return componerSumaAcotada(totalCeldas, sumaObjetivo, maxPorCelda);
}

// Genera una cifra numérica pura (sin espacios) de longitud tamanofijacion para la categoría Flash
export function generarCifraFlash(tamanofijacion) {
  const longitud = Math.max(1, tamanofijacion);
  let cifra = '';
  for (let i = 0; i < longitud; i++) {
    cifra += String(aleatorioentre(0, 9));
  }
  return cifra;
}

// Genera los 5 colores (centro, arriba, abajo, izquierda, derecha) para Visión periférica.
// Objetivo: todos idénticos. Antiobjetivo: uno de los 4 círculos de los lados cambia sutilmente de tono.
export function generarColoresVisionPeriferica(esAntiobjetivo, diferenciaGrados = 32) {
  const h = aleatorioentre(0, 359);
  const s = aleatorioentre(68, 86);
  const l = aleatorioentre(44, 56);
  const base = `hsl(${h}, ${s}%, ${l}%)`;
  const colores = [base, base, base, base, base];

  if (!esAntiobjetivo) {
    return { colores, idxDistinto: -1 };
  }

  const idxDistinto = aleatorioentre(1, 4);
  const direccion = Math.random() < 0.5 ? -1 : 1;
  const h2 = (h + direccion * diferenciaGrados + 360) % 360;
  const ajusteLuz = Math.random() < 0.5 ? -5 : 5;
  const l2 = Math.max(36, Math.min(64, l + ajusteLuz));
  colores[idxDistinto] = `hsl(${h2}, ${s}%, ${l2}%)`;

  return { colores, idxDistinto };
}

// Genera las 5 muestras numéricas (centro, arriba, abajo, izquierda, derecha) para Visión Periférica 2.
// Objetivo: todas idénticas. Antiobjetivo: una de las 4 muestras exteriores cambia en 1 dígito.
export function generarNumerosVisionPeriferica2(tamanofijacion, esAntiobjetivo) {
  const base = generarCifraFlash(tamanofijacion);
  const muestras = [base, base, base, base, base];

  if (!esAntiobjetivo) {
    return { muestras, idxDistinto: -1 };
  }

  const idxDistinto = aleatorioentre(1, 4);
  muestras[idxDistinto] = formaantiobjetivo(base.split('')).join('');

  return { muestras, idxDistinto };
}

