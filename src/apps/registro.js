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

// Registro central de categorías (aplicaciones) y niveles estandarizados (1 a 10)
// para los modos Competición y Olimpiada.

export const CONFIG_DEFECTO_BUSQUEDA = {
  rango: 4,
  tamanoFuente: 34,
  mostrarSiguiente: true,
  ocultarPulsadas: false,
};

export const CONFIG_DEFECTO_SEGUIMIENTO = {
  anchopizarra: 20,
  altopizarra: 8,
  ancholetra: 30,
  separletras: 32,
  altorenglon: 44,
  fijacionesportest: 100,
  tamanofijacion: 4,
  fijacionesporsegundo: 3.0,
  proporcionmuestras: 17,
  intervalorespuesta: 3,
};

export const CONFIG_DEFECTO_COMPARACION = {
  separacionmuestras: 1,
  ancholetra: 64,
  separletras: 38,
  fijacionesportest: 100,
  tamanofijacion: 2,
  fijacionesporsegundo: 0.95,
  proporcionmuestras: 20,
  intervalorespuesta: 3,
};

export const CONFIG_DEFECTO_COMPARACION_TRAICIONERA = {
  ...CONFIG_DEFECTO_COMPARACION,
};

export const CONFIG_DEFECTO_CAMPO_VISUAL = {
  estructura: 4,
  tamanoFuente: 34,
  separacionCeldas: 0,
  fijacionesportest: 60,
  fijacionesporsegundo: 0.9,
  proporcionmuestras: 20,
  intervalorespuesta: 3,
};

export const CONFIG_DEFECTO_FLASH = {
  tamanoFuente: 56,
  tamanofijacion: 4,
  tiempoExposicion: 250,
  fijacionesportest: 10,
};

export const CONFIG_DEFECTO_FLASH_TRAIDOR = {
  ...CONFIG_DEFECTO_FLASH,
};

export const CONFIG_DEFECTO_VISION_PERIFERICA = {
  tamanoCirculo: 22,
  distanciaCirculos: 100,
  tiempoExposicion: 280,
  diferenciaColor: 32,
  fijacionesportest: 60,
  fijacionesporsegundo: 0.85,
  proporcionmuestras: 20,
  intervalorespuesta: 3,
};

export const CONFIG_DEFECTO_VISION_PERIFERICA_2 = {
  tamanoFuente: 28,
  tamanofijacion: 3,
  distanciaMuestras: 100,
  tiempoExposicion: 280,
  fijacionesportest: 60,
  fijacionesporsegundo: 0.85,
  proporcionmuestras: 20,
  intervalorespuesta: 3,
};

export function crearConfiguracionesPorDefecto() {
  return {
    busqueda: { ...CONFIG_DEFECTO_BUSQUEDA },
    seguimiento: { ...CONFIG_DEFECTO_SEGUIMIENTO },
    comparacion: { ...CONFIG_DEFECTO_COMPARACION },
    comparacion_traicionera: { ...CONFIG_DEFECTO_COMPARACION_TRAICIONERA },
    campo_visual: { ...CONFIG_DEFECTO_CAMPO_VISUAL },
    flash: { ...CONFIG_DEFECTO_FLASH },
    flash_traidor: { ...CONFIG_DEFECTO_FLASH_TRAIDOR },
    vision_periferica: { ...CONFIG_DEFECTO_VISION_PERIFERICA },
    vision_periferica_2: { ...CONFIG_DEFECTO_VISION_PERIFERICA_2 },
  };
}

export function crearNivelesCompeticionPorDefecto() {
  return {
    busqueda: 3,
    seguimiento: 3,
    comparacion: 3,
    comparacion_traicionera: 3,
    campo_visual: 3,
    flash: 3,
    flash_traidor: 3,
    vision_periferica: 3,
    vision_periferica_2: 3,
  };
}

export const CATEGORIAS = [
  {
    id: 'busqueda',
    titulo: 'Búsqueda',
    subtitulo: 'Rastreo visual en cuadrícula (Tabla de Schulte)',
    descripcion:
      'Encuentra los números del 1 al N² en orden ascendente sobre una matriz aleatoria en el menor tiempo posible.',
    etiqueta: 'Agilidad ocular',
  },
  {
    id: 'seguimiento',
    titulo: 'Seguimiento',
    subtitulo: 'Fijaciones móviles sobre pizarra',
    descripcion:
      'Memoriza la secuencia objetivo y sigue su avance por los renglones. Pulsa cuando detectes un dígito cambiado.',
    etiqueta: 'Ritmo sacádico',
  },
  {
    id: 'comparacion',
    titulo: 'Comparación',
    subtitulo: 'Discriminación periférica simultánea',
    descripcion:
      'Compara dos bloques numéricos separados horizontalmente en cada fijación y detecta al instante cualquier diferencia.',
    etiqueta: 'Visión periférica',
  },
  {
    id: 'comparacion_traicionera',
    titulo: 'Comparación Traicionera',
    subtitulo: 'Memoria posicional ocular entre dos mitades',
    descripcion:
      'Igual que Comparación, pero cada muestra aparece aleatoriamente en una posición de su mitad de la pizarra para entrenar la memoria posicional ocular.',
    etiqueta: 'Memoria posicional',
  },
  {
    id: 'campo_visual',
    titulo: 'Campo Visual',
    subtitulo: 'Suma global simultánea en patrón geométrico',
    descripcion:
      'Observa de un vistazo todas las cifras dispuestas en figura y pulsa cuando su suma no coincida con el número de celdas.',
    etiqueta: 'Amplitud visual',
  },
  {
    id: 'flash',
    titulo: 'Flash',
    subtitulo: 'Exposición taquistoscópica y escritura inmediata',
    descripcion:
      'Capta la cifra completa durante unos milisegundos de exposición y escríbela a continuación para comprobar tu retención visual.',
    etiqueta: 'Memoria fotográfica',
  },
  {
    id: 'flash_traidor',
    titulo: 'Flash Traidor',
    subtitulo: 'Exposición periférica en posición aleatoria',
    descripcion:
      'Igual que Flash, pero la cifra puede aparecer en cualquier lugar de la pizarra mientras mantienes la vista en la cruz central.',
    etiqueta: 'Flash periférico',
  },
  {
    id: 'vision_periferica',
    titulo: 'Visión periférica',
    subtitulo: 'Detección cromática en los cuatro límites',
    descripcion:
      'Mantén la vista en la cruz central y detecta en un flash si alguno de los cuatro círculos de los bordes tiene un matiz distinto al del centro.',
    etiqueta: 'Cromática periférica',
  },
  {
    id: 'vision_periferica_2',
    titulo: 'Visión Periférica 2',
    subtitulo: 'Detección numérica en los cuatro extremos',
    descripcion:
      'Igual que Visión periférica pero con cifras: fija la vista en la cruz central y detecta si alguno de los cuatro números exteriores difiere del central.',
    etiqueta: 'Lectura periférica',
  },
];

// Escala estandarizada de 10 pasos para Competición y Olimpiada.
// Parte de la velocidad del nivel 3 previo y avanza de forma suave y progresiva.
export const NIVELES_DIFICULTAD = {
  busqueda: [
    {
      nivel: 1,
      titulo: 'Nivel 1 · Cuadrícula 4×4 amplia',
      resumen: '16 casillas · Fuente 40 px · Sin guía',
      config: { rango: 4, tamanoFuente: 40, mostrarSiguiente: false, ocultarPulsadas: false },
    },
    {
      nivel: 2,
      titulo: 'Nivel 2 · Cuadrícula 4×4 compacta',
      resumen: '16 casillas · Fuente 30 px · Sin guía',
      config: { rango: 4, tamanoFuente: 30, mostrarSiguiente: false, ocultarPulsadas: false },
    },
    {
      nivel: 3,
      titulo: 'Nivel 3 · Cuadrícula 5×5 amplia',
      resumen: '25 casillas · Fuente 36 px · Sin guía',
      config: { rango: 5, tamanoFuente: 36, mostrarSiguiente: false, ocultarPulsadas: false },
    },
    {
      nivel: 4,
      titulo: 'Nivel 4 · Cuadrícula 5×5 compacta',
      resumen: '25 casillas · Fuente 28 px · Sin guía',
      config: { rango: 5, tamanoFuente: 28, mostrarSiguiente: false, ocultarPulsadas: false },
    },
    {
      nivel: 5,
      titulo: 'Nivel 5 · Cuadrícula 6×6 amplia',
      resumen: '36 casillas · Fuente 32 px · Sin guía',
      config: { rango: 6, tamanoFuente: 32, mostrarSiguiente: false, ocultarPulsadas: false },
    },
    {
      nivel: 6,
      titulo: 'Nivel 6 · Cuadrícula 6×6 compacta',
      resumen: '36 casillas · Fuente 24 px · Sin guía',
      config: { rango: 6, tamanoFuente: 24, mostrarSiguiente: false, ocultarPulsadas: false },
    },
    {
      nivel: 7,
      titulo: 'Nivel 7 · Cuadrícula 7×7',
      resumen: '49 casillas · Fuente 26 px · Sin guía',
      config: { rango: 7, tamanoFuente: 26, mostrarSiguiente: false, ocultarPulsadas: false },
    },
    {
      nivel: 8,
      titulo: 'Nivel 8 · Cuadrícula 8×8',
      resumen: '64 casillas · Fuente 24 px · Sin guía',
      config: { rango: 8, tamanoFuente: 24, mostrarSiguiente: false, ocultarPulsadas: false },
    },
    {
      nivel: 9,
      titulo: 'Nivel 9 · Cuadrícula 9×9',
      resumen: '81 casillas · Fuente 20 px · Sin guía',
      config: { rango: 9, tamanoFuente: 20, mostrarSiguiente: false, ocultarPulsadas: false },
    },
    {
      nivel: 10,
      titulo: 'Nivel 10 · Cuadrícula 10×10',
      resumen: '100 casillas · Fuente 18 px · Sin guía',
      config: { rango: 10, tamanoFuente: 18, mostrarSiguiente: false, ocultarPulsadas: false },
    },
  ],

  seguimiento: [
    {
      nivel: 1,
      titulo: 'Nivel 1 · 3 dígitos · 2.2 fij/s',
      resumen: 'Pizarra 15×6 (5 fij./renglón) · 60 fijaciones · Tasa 16% · Margen 3',
      config: {
        anchopizarra: 15, altopizarra: 6, ancholetra: 32, separletras: 34, altorenglon: 46,
        fijacionesportest: 60, tamanofijacion: 3, fijacionesporsegundo: 2.2, proporcionmuestras: 16, intervalorespuesta: 3,
      },
    },
    {
      nivel: 2,
      titulo: 'Nivel 2 · 3 dígitos · 2.45 fij/s',
      resumen: 'Pizarra 15×6 (5 fij./renglón) · 65 fijaciones · Tasa 17% · Margen 3',
      config: {
        anchopizarra: 15, altopizarra: 6, ancholetra: 32, separletras: 34, altorenglon: 46,
        fijacionesportest: 65, tamanofijacion: 3, fijacionesporsegundo: 2.45, proporcionmuestras: 17, intervalorespuesta: 3,
      },
    },
    {
      nivel: 3,
      titulo: 'Nivel 3 · 3 dígitos · 2.7 fij/s',
      resumen: 'Pizarra 18×6 (6 fij./renglón) · 70 fijaciones · Tasa 18% · Margen 3',
      config: {
        anchopizarra: 18, altopizarra: 6, ancholetra: 30, separletras: 32, altorenglon: 44,
        fijacionesportest: 70, tamanofijacion: 3, fijacionesporsegundo: 2.7, proporcionmuestras: 18, intervalorespuesta: 3,
      },
    },
    {
      nivel: 4,
      titulo: 'Nivel 4 · 4 dígitos · 3.0 fij/s',
      resumen: 'Pizarra 20×7 (5 fij./renglón) · 80 fijaciones · Tasa 18% · Margen 3',
      config: {
        anchopizarra: 20, altopizarra: 7, ancholetra: 30, separletras: 32, altorenglon: 44,
        fijacionesportest: 80, tamanofijacion: 4, fijacionesporsegundo: 3.0, proporcionmuestras: 18, intervalorespuesta: 3,
      },
    },
    {
      nivel: 5,
      titulo: 'Nivel 5 · 4 dígitos · 3.3 fij/s',
      resumen: 'Pizarra 20×7 (5 fij./renglón) · 90 fijaciones · Tasa 18% · Margen 3',
      config: {
        anchopizarra: 20, altopizarra: 7, ancholetra: 28, separletras: 30, altorenglon: 42,
        fijacionesportest: 90, tamanofijacion: 4, fijacionesporsegundo: 3.3, proporcionmuestras: 18, intervalorespuesta: 3,
      },
    },
    {
      nivel: 6,
      titulo: 'Nivel 6 · 4 dígitos · 3.6 fij/s',
      resumen: 'Pizarra 20×8 (5 fij./renglón) · 95 fijaciones · Tasa 19% · Margen 3',
      config: {
        anchopizarra: 20, altopizarra: 8, ancholetra: 28, separletras: 30, altorenglon: 42,
        fijacionesportest: 95, tamanofijacion: 4, fijacionesporsegundo: 3.6, proporcionmuestras: 19, intervalorespuesta: 3,
      },
    },
    {
      nivel: 7,
      titulo: 'Nivel 7 · 4 dígitos · 4.0 fij/s',
      resumen: 'Pizarra 20×8 (5 fij./renglón) · 100 fijaciones · Tasa 20% · Margen 2',
      config: {
        anchopizarra: 20, altopizarra: 8, ancholetra: 28, separletras: 30, altorenglon: 42,
        fijacionesportest: 100, tamanofijacion: 4, fijacionesporsegundo: 4.0, proporcionmuestras: 20, intervalorespuesta: 2,
      },
    },
    {
      nivel: 8,
      titulo: 'Nivel 8 · 5 dígitos · 4.4 fij/s',
      resumen: 'Pizarra 25×8 (5 fij./renglón) · 110 fijaciones · Tasa 20% · Margen 2',
      config: {
        anchopizarra: 25, altopizarra: 8, ancholetra: 26, separletras: 28, altorenglon: 40,
        fijacionesportest: 110, tamanofijacion: 5, fijacionesporsegundo: 4.4, proporcionmuestras: 20, intervalorespuesta: 2,
      },
    },
    {
      nivel: 9,
      titulo: 'Nivel 9 · 5 dígitos · 4.8 fij/s',
      resumen: 'Pizarra 25×8 (5 fij./renglón) · 120 fijaciones · Tasa 21% · Margen 2',
      config: {
        anchopizarra: 25, altopizarra: 8, ancholetra: 26, separletras: 28, altorenglon: 40,
        fijacionesportest: 120, tamanofijacion: 5, fijacionesporsegundo: 4.8, proporcionmuestras: 21, intervalorespuesta: 2,
      },
    },
    {
      nivel: 10,
      titulo: 'Nivel 10 · 5 dígitos · 5.2 fij/s',
      resumen: 'Pizarra 25×9 (5 fij./renglón) · 130 fijaciones · Tasa 22% · Margen 2',
      config: {
        anchopizarra: 25, altopizarra: 9, ancholetra: 24, separletras: 26, altorenglon: 38,
        fijacionesportest: 130, tamanofijacion: 5, fijacionesporsegundo: 5.2, proporcionmuestras: 22, intervalorespuesta: 2,
      },
    },
  ],

  comparacion: [
    {
      nivel: 1,
      titulo: 'Nivel 1 · 2 dígitos · 0.95 fij/s',
      resumen: 'Separación 1 car. · 45 fijaciones · Tasa 18% · Margen 3',
      config: {
        separacionmuestras: 1, ancholetra: 64, separletras: 38,
        fijacionesportest: 45, tamanofijacion: 2, fijacionesporsegundo: 0.95, proporcionmuestras: 18, intervalorespuesta: 3,
      },
    },
    {
      nivel: 2,
      titulo: 'Nivel 2 · 2 dígitos · 1.00 fij/s',
      resumen: 'Separación 1 car. · 50 fijaciones · Tasa 19% · Margen 3',
      config: {
        separacionmuestras: 1, ancholetra: 62, separletras: 36,
        fijacionesportest: 50, tamanofijacion: 2, fijacionesporsegundo: 1.0, proporcionmuestras: 19, intervalorespuesta: 3,
      },
    },
    {
      nivel: 3,
      titulo: 'Nivel 3 · 3 dígitos · 1.05 fij/s',
      resumen: 'Separación 1 car. · 55 fijaciones · Tasa 20% · Margen 3',
      config: {
        separacionmuestras: 1, ancholetra: 58, separletras: 34,
        fijacionesportest: 55, tamanofijacion: 3, fijacionesporsegundo: 1.05, proporcionmuestras: 20, intervalorespuesta: 3,
      },
    },
    {
      nivel: 4,
      titulo: 'Nivel 4 · 3 dígitos · 1.12 fij/s',
      resumen: 'Separación 1 car. · 65 fijaciones · Tasa 20% · Margen 3',
      config: {
        separacionmuestras: 1, ancholetra: 56, separletras: 33,
        fijacionesportest: 65, tamanofijacion: 3, fijacionesporsegundo: 1.12, proporcionmuestras: 20, intervalorespuesta: 3,
      },
    },
    {
      nivel: 5,
      titulo: 'Nivel 5 · 3 dígitos · 1.20 fij/s',
      resumen: 'Separación 2 car. · 70 fijaciones · Tasa 20% · Margen 3',
      config: {
        separacionmuestras: 2, ancholetra: 54, separletras: 32,
        fijacionesportest: 70, tamanofijacion: 3, fijacionesporsegundo: 1.2, proporcionmuestras: 20, intervalorespuesta: 3,
      },
    },
    {
      nivel: 6,
      titulo: 'Nivel 6 · 3 dígitos · 1.28 fij/s',
      resumen: 'Separación 2 car. · 80 fijaciones · Tasa 21% · Margen 2',
      config: {
        separacionmuestras: 2, ancholetra: 52, separletras: 31,
        fijacionesportest: 80, tamanofijacion: 3, fijacionesporsegundo: 1.28, proporcionmuestras: 21, intervalorespuesta: 2,
      },
    },
    {
      nivel: 7,
      titulo: 'Nivel 7 · 4 dígitos · 1.36 fij/s',
      resumen: 'Separación 2 car. · 85 fijaciones · Tasa 22% · Margen 2',
      config: {
        separacionmuestras: 2, ancholetra: 48, separletras: 29,
        fijacionesportest: 85, tamanofijacion: 4, fijacionesporsegundo: 1.36, proporcionmuestras: 22, intervalorespuesta: 2,
      },
    },
    {
      nivel: 8,
      titulo: 'Nivel 8 · 4 dígitos · 1.45 fij/s',
      resumen: 'Separación 2 car. · 95 fijaciones · Tasa 22% · Margen 2',
      config: {
        separacionmuestras: 2, ancholetra: 46, separletras: 28,
        fijacionesportest: 95, tamanofijacion: 4, fijacionesporsegundo: 1.45, proporcionmuestras: 22, intervalorespuesta: 2,
      },
    },
    {
      nivel: 9,
      titulo: 'Nivel 9 · 4 dígitos · 1.55 fij/s',
      resumen: 'Separación 3 car. · 105 fijaciones · Tasa 24% · Margen 2',
      config: {
        separacionmuestras: 3, ancholetra: 44, separletras: 27,
        fijacionesportest: 105, tamanofijacion: 4, fijacionesporsegundo: 1.55, proporcionmuestras: 24, intervalorespuesta: 2,
      },
    },
    {
      nivel: 10,
      titulo: 'Nivel 10 · 5 dígitos · 1.65 fij/s',
      resumen: 'Separación 3 car. · 115 fijaciones · Tasa 25% · Margen 2',
      config: {
        separacionmuestras: 3, ancholetra: 42, separletras: 26,
        fijacionesportest: 115, tamanofijacion: 5, fijacionesporsegundo: 1.65, proporcionmuestras: 25, intervalorespuesta: 2,
      },
    },
  ],

  comparacion_traicionera: [
    {
      nivel: 1,
      titulo: 'Nivel 1 · 2 dígitos · 0.95 fij/s (aleatorio)',
      resumen: 'Margen central 1 car. · 45 fijaciones · Tasa 18% · Margen 3',
      config: {
        separacionmuestras: 1, ancholetra: 64, separletras: 38,
        fijacionesportest: 45, tamanofijacion: 2, fijacionesporsegundo: 0.95, proporcionmuestras: 18, intervalorespuesta: 3,
      },
    },
    {
      nivel: 2,
      titulo: 'Nivel 2 · 2 dígitos · 1.00 fij/s (aleatorio)',
      resumen: 'Margen central 1 car. · 50 fijaciones · Tasa 19% · Margen 3',
      config: {
        separacionmuestras: 1, ancholetra: 62, separletras: 36,
        fijacionesportest: 50, tamanofijacion: 2, fijacionesporsegundo: 1.0, proporcionmuestras: 19, intervalorespuesta: 3,
      },
    },
    {
      nivel: 3,
      titulo: 'Nivel 3 · 3 dígitos · 1.05 fij/s (aleatorio)',
      resumen: 'Margen central 1 car. · 55 fijaciones · Tasa 20% · Margen 3',
      config: {
        separacionmuestras: 1, ancholetra: 58, separletras: 34,
        fijacionesportest: 55, tamanofijacion: 3, fijacionesporsegundo: 1.05, proporcionmuestras: 20, intervalorespuesta: 3,
      },
    },
    {
      nivel: 4,
      titulo: 'Nivel 4 · 3 dígitos · 1.12 fij/s (aleatorio)',
      resumen: 'Margen central 1 car. · 65 fijaciones · Tasa 20% · Margen 3',
      config: {
        separacionmuestras: 1, ancholetra: 56, separletras: 33,
        fijacionesportest: 65, tamanofijacion: 3, fijacionesporsegundo: 1.12, proporcionmuestras: 20, intervalorespuesta: 3,
      },
    },
    {
      nivel: 5,
      titulo: 'Nivel 5 · 3 dígitos · 1.20 fij/s (aleatorio)',
      resumen: 'Margen central 2 car. · 70 fijaciones · Tasa 20% · Margen 3',
      config: {
        separacionmuestras: 2, ancholetra: 54, separletras: 32,
        fijacionesportest: 70, tamanofijacion: 3, fijacionesporsegundo: 1.2, proporcionmuestras: 20, intervalorespuesta: 3,
      },
    },
    {
      nivel: 6,
      titulo: 'Nivel 6 · 3 dígitos · 1.28 fij/s (aleatorio)',
      resumen: 'Margen central 2 car. · 80 fijaciones · Tasa 21% · Margen 2',
      config: {
        separacionmuestras: 2, ancholetra: 52, separletras: 31,
        fijacionesportest: 80, tamanofijacion: 3, fijacionesporsegundo: 1.28, proporcionmuestras: 21, intervalorespuesta: 2,
      },
    },
    {
      nivel: 7,
      titulo: 'Nivel 7 · 4 dígitos · 1.36 fij/s (aleatorio)',
      resumen: 'Margen central 2 car. · 85 fijaciones · Tasa 22% · Margen 2',
      config: {
        separacionmuestras: 2, ancholetra: 48, separletras: 29,
        fijacionesportest: 85, tamanofijacion: 4, fijacionesporsegundo: 1.36, proporcionmuestras: 22, intervalorespuesta: 2,
      },
    },
    {
      nivel: 8,
      titulo: 'Nivel 8 · 4 dígitos · 1.45 fij/s (aleatorio)',
      resumen: 'Margen central 2 car. · 95 fijaciones · Tasa 22% · Margen 2',
      config: {
        separacionmuestras: 2, ancholetra: 46, separletras: 28,
        fijacionesportest: 95, tamanofijacion: 4, fijacionesporsegundo: 1.45, proporcionmuestras: 22, intervalorespuesta: 2,
      },
    },
    {
      nivel: 9,
      titulo: 'Nivel 9 · 4 dígitos · 1.55 fij/s (aleatorio)',
      resumen: 'Margen central 3 car. · 105 fijaciones · Tasa 24% · Margen 2',
      config: {
        separacionmuestras: 3, ancholetra: 44, separletras: 27,
        fijacionesportest: 105, tamanofijacion: 4, fijacionesporsegundo: 1.55, proporcionmuestras: 24, intervalorespuesta: 2,
      },
    },
    {
      nivel: 10,
      titulo: 'Nivel 10 · 5 dígitos · 1.65 fij/s (aleatorio)',
      resumen: 'Margen central 3 car. · 115 fijaciones · Tasa 25% · Margen 2',
      config: {
        separacionmuestras: 3, ancholetra: 42, separletras: 26,
        fijacionesportest: 115, tamanofijacion: 5, fijacionesporsegundo: 1.65, proporcionmuestras: 25, intervalorespuesta: 2,
      },
    },
  ],

  campo_visual: [
    {
      nivel: 1,
      titulo: 'Nivel 1 · 2 celdas (pareja) · 0.95 fij/s',
      resumen: 'Suma objetivo 2 · 40 fijaciones · Tasa 18% · Margen 3',
      config: {
        estructura: 1, tamanoFuente: 40, separacionCeldas: 0,
        fijacionesportest: 40, fijacionesporsegundo: 0.95, proporcionmuestras: 18, intervalorespuesta: 3,
      },
    },
    {
      nivel: 2,
      titulo: 'Nivel 2 · 3 celdas (triángulo) · 0.90 fij/s',
      resumen: 'Suma objetivo 3 · 45 fijaciones · Tasa 18% · Margen 3',
      config: {
        estructura: 2, tamanoFuente: 38, separacionCeldas: 0,
        fijacionesportest: 45, fijacionesporsegundo: 0.9, proporcionmuestras: 18, intervalorespuesta: 3,
      },
    },
    {
      nivel: 3,
      titulo: 'Nivel 3 · 4 celdas (cuadrado) · 0.90 fij/s',
      resumen: 'Suma objetivo 4 · 50 fijaciones · Tasa 20% · Margen 3',
      config: {
        estructura: 3, tamanoFuente: 36, separacionCeldas: 0,
        fijacionesportest: 50, fijacionesporsegundo: 0.9, proporcionmuestras: 20, intervalorespuesta: 3,
      },
    },
    {
      nivel: 4,
      titulo: 'Nivel 4 · 5 celdas (cruz) · 0.85 fij/s',
      resumen: 'Suma objetivo 5 · 55 fijaciones · Tasa 20% · Margen 3',
      config: {
        estructura: 4, tamanoFuente: 34, separacionCeldas: 0,
        fijacionesportest: 55, fijacionesporsegundo: 0.85, proporcionmuestras: 20, intervalorespuesta: 3,
      },
    },
    {
      nivel: 5,
      titulo: 'Nivel 5 · 6 celdas (3×2) · 0.85 fij/s',
      resumen: 'Suma objetivo 6 · 60 fijaciones · Tasa 20% · Margen 3',
      config: {
        estructura: 5, tamanoFuente: 34, separacionCeldas: 0,
        fijacionesportest: 60, fijacionesporsegundo: 0.85, proporcionmuestras: 20, intervalorespuesta: 3,
      },
    },
    {
      nivel: 6,
      titulo: 'Nivel 6 · 7 celdas (hexágono) · 0.85 fij/s',
      resumen: 'Suma objetivo 7 · 65 fijaciones · Tasa 21% · Margen 3',
      config: {
        estructura: 6, tamanoFuente: 32, separacionCeldas: 0,
        fijacionesportest: 65, fijacionesporsegundo: 0.85, proporcionmuestras: 21, intervalorespuesta: 3,
      },
    },
    {
      nivel: 7,
      titulo: 'Nivel 7 · 8 celdas (marco 3×3) · 0.85 fij/s',
      resumen: 'Suma objetivo 8 · 70 fijaciones · Tasa 21% · Margen 2',
      config: {
        estructura: 7, tamanoFuente: 32, separacionCeldas: 0,
        fijacionesportest: 70, fijacionesporsegundo: 0.85, proporcionmuestras: 21, intervalorespuesta: 2,
      },
    },
    {
      nivel: 8,
      titulo: 'Nivel 8 · 9 celdas (3×3) · 0.85 fij/s',
      resumen: 'Suma objetivo 9 · 75 fijaciones · Tasa 22% · Margen 2',
      config: {
        estructura: 8, tamanoFuente: 30, separacionCeldas: 0,
        fijacionesportest: 75, fijacionesporsegundo: 0.85, proporcionmuestras: 22, intervalorespuesta: 2,
      },
    },
    {
      nivel: 9,
      titulo: 'Nivel 9 · 10 celdas (3-4-3) · 0.85 fij/s',
      resumen: 'Suma objetivo 10 · 80 fijaciones · Tasa 22% · Margen 2',
      config: {
        estructura: 9, tamanoFuente: 28, separacionCeldas: 0,
        fijacionesportest: 80, fijacionesporsegundo: 0.85, proporcionmuestras: 22, intervalorespuesta: 2,
      },
    },
    {
      nivel: 10,
      titulo: 'Nivel 10 · 11 celdas (cruz 3-5-3) · 0.85 fij/s',
      resumen: 'Suma objetivo 11 · 90 fijaciones · Tasa 24% · Margen 2',
      config: {
        estructura: 10, tamanoFuente: 28, separacionCeldas: 0,
        fijacionesportest: 90, fijacionesporsegundo: 0.85, proporcionmuestras: 24, intervalorespuesta: 2,
      },
    },
  ],

  flash: [
    {
      nivel: 1,
      titulo: 'Nivel 1 · 3 dígitos · 450 ms',
      resumen: 'Fuente 56 px · 8 cifras por prueba',
      config: { tamanoFuente: 56, tamanofijacion: 3, tiempoExposicion: 450, fijacionesportest: 8 },
    },
    {
      nivel: 2,
      titulo: 'Nivel 2 · 3 dígitos · 350 ms',
      resumen: 'Fuente 54 px · 8 cifras por prueba',
      config: { tamanoFuente: 54, tamanofijacion: 3, tiempoExposicion: 350, fijacionesportest: 8 },
    },
    {
      nivel: 3,
      titulo: 'Nivel 3 · 4 dígitos · 350 ms',
      resumen: 'Fuente 52 px · 10 cifras por prueba',
      config: { tamanoFuente: 52, tamanofijacion: 4, tiempoExposicion: 350, fijacionesportest: 10 },
    },
    {
      nivel: 4,
      titulo: 'Nivel 4 · 4 dígitos · 260 ms',
      resumen: 'Fuente 50 px · 10 cifras por prueba',
      config: { tamanoFuente: 50, tamanofijacion: 4, tiempoExposicion: 260, fijacionesportest: 10 },
    },
    {
      nivel: 5,
      titulo: 'Nivel 5 · 5 dígitos · 260 ms',
      resumen: 'Fuente 48 px · 10 cifras por prueba',
      config: { tamanoFuente: 48, tamanofijacion: 5, tiempoExposicion: 260, fijacionesportest: 10 },
    },
    {
      nivel: 6,
      titulo: 'Nivel 6 · 5 dígitos · 200 ms',
      resumen: 'Fuente 46 px · 10 cifras por prueba',
      config: { tamanoFuente: 46, tamanofijacion: 5, tiempoExposicion: 200, fijacionesportest: 10 },
    },
    {
      nivel: 7,
      titulo: 'Nivel 7 · 6 dígitos · 200 ms',
      resumen: 'Fuente 44 px · 12 cifras por prueba',
      config: { tamanoFuente: 44, tamanofijacion: 6, tiempoExposicion: 200, fijacionesportest: 12 },
    },
    {
      nivel: 8,
      titulo: 'Nivel 8 · 6 dígitos · 150 ms',
      resumen: 'Fuente 42 px · 12 cifras por prueba',
      config: { tamanoFuente: 42, tamanofijacion: 6, tiempoExposicion: 150, fijacionesportest: 12 },
    },
    {
      nivel: 9,
      titulo: 'Nivel 9 · 7 dígitos · 140 ms',
      resumen: 'Fuente 40 px · 12 cifras por prueba',
      config: { tamanoFuente: 40, tamanofijacion: 7, tiempoExposicion: 140, fijacionesportest: 12 },
    },
    {
      nivel: 10,
      titulo: 'Nivel 10 · 8 dígitos · 120 ms',
      resumen: 'Fuente 38 px · 12 cifras por prueba',
      config: { tamanoFuente: 38, tamanofijacion: 8, tiempoExposicion: 120, fijacionesportest: 12 },
    },
  ],

  flash_traidor: [
    {
      nivel: 1,
      titulo: 'Nivel 1 · 3 dígitos · 450 ms (aleatorio)',
      resumen: 'Fuente 56 px · 8 cifras por prueba',
      config: { tamanoFuente: 56, tamanofijacion: 3, tiempoExposicion: 450, fijacionesportest: 8 },
    },
    {
      nivel: 2,
      titulo: 'Nivel 2 · 3 dígitos · 350 ms (aleatorio)',
      resumen: 'Fuente 54 px · 8 cifras por prueba',
      config: { tamanoFuente: 54, tamanofijacion: 3, tiempoExposicion: 350, fijacionesportest: 8 },
    },
    {
      nivel: 3,
      titulo: 'Nivel 3 · 4 dígitos · 350 ms (aleatorio)',
      resumen: 'Fuente 52 px · 10 cifras por prueba',
      config: { tamanoFuente: 52, tamanofijacion: 4, tiempoExposicion: 350, fijacionesportest: 10 },
    },
    {
      nivel: 4,
      titulo: 'Nivel 4 · 4 dígitos · 260 ms (aleatorio)',
      resumen: 'Fuente 50 px · 10 cifras por prueba',
      config: { tamanoFuente: 50, tamanofijacion: 4, tiempoExposicion: 260, fijacionesportest: 10 },
    },
    {
      nivel: 5,
      titulo: 'Nivel 5 · 5 dígitos · 260 ms (aleatorio)',
      resumen: 'Fuente 48 px · 10 cifras por prueba',
      config: { tamanoFuente: 48, tamanofijacion: 5, tiempoExposicion: 260, fijacionesportest: 10 },
    },
    {
      nivel: 6,
      titulo: 'Nivel 6 · 5 dígitos · 200 ms (aleatorio)',
      resumen: 'Fuente 46 px · 10 cifras por prueba',
      config: { tamanoFuente: 46, tamanofijacion: 5, tiempoExposicion: 200, fijacionesportest: 10 },
    },
    {
      nivel: 7,
      titulo: 'Nivel 7 · 6 dígitos · 200 ms (aleatorio)',
      resumen: 'Fuente 44 px · 12 cifras por prueba',
      config: { tamanoFuente: 44, tamanofijacion: 6, tiempoExposicion: 200, fijacionesportest: 12 },
    },
    {
      nivel: 8,
      titulo: 'Nivel 8 · 6 dígitos · 150 ms (aleatorio)',
      resumen: 'Fuente 42 px · 12 cifras por prueba',
      config: { tamanoFuente: 42, tamanofijacion: 6, tiempoExposicion: 150, fijacionesportest: 12 },
    },
    {
      nivel: 9,
      titulo: 'Nivel 9 · 7 dígitos · 140 ms (aleatorio)',
      resumen: 'Fuente 40 px · 12 cifras por prueba',
      config: { tamanoFuente: 40, tamanofijacion: 7, tiempoExposicion: 140, fijacionesportest: 12 },
    },
    {
      nivel: 10,
      titulo: 'Nivel 10 · 8 dígitos · 120 ms (aleatorio)',
      resumen: 'Fuente 38 px · 12 cifras por prueba',
      config: { tamanoFuente: 38, tamanofijacion: 8, tiempoExposicion: 120, fijacionesportest: 12 },
    },
  ],

  vision_periferica: [
    {
      nivel: 1,
      titulo: 'Nivel 1 · Contraste 54° · Distancia 45%',
      resumen: 'Círculo 28 px · Flash 420 ms · 0.75 fij/s · 40 fijaciones',
      config: {
        tamanoCirculo: 28, distanciaCirculos: 45, tiempoExposicion: 420, diferenciaColor: 54,
        fijacionesportest: 40, fijacionesporsegundo: 0.75, proporcionmuestras: 18, intervalorespuesta: 3,
      },
    },
    {
      nivel: 2,
      titulo: 'Nivel 2 · Contraste 48° · Distancia 52%',
      resumen: 'Círculo 26 px · Flash 380 ms · 0.80 fij/s · 45 fijaciones',
      config: {
        tamanoCirculo: 26, distanciaCirculos: 52, tiempoExposicion: 380, diferenciaColor: 48,
        fijacionesportest: 45, fijacionesporsegundo: 0.8, proporcionmuestras: 18, intervalorespuesta: 3,
      },
    },
    {
      nivel: 3,
      titulo: 'Nivel 3 · Contraste 42° · Distancia 60%',
      resumen: 'Círculo 24 px · Flash 340 ms · 0.85 fij/s · 50 fijaciones',
      config: {
        tamanoCirculo: 24, distanciaCirculos: 60, tiempoExposicion: 340, diferenciaColor: 42,
        fijacionesportest: 50, fijacionesporsegundo: 0.85, proporcionmuestras: 20, intervalorespuesta: 3,
      },
    },
    {
      nivel: 4,
      titulo: 'Nivel 4 · Contraste 36° · Distancia 68%',
      resumen: 'Círculo 22 px · Flash 300 ms · 0.90 fij/s · 55 fijaciones',
      config: {
        tamanoCirculo: 22, distanciaCirculos: 68, tiempoExposicion: 300, diferenciaColor: 36,
        fijacionesportest: 55, fijacionesporsegundo: 0.9, proporcionmuestras: 20, intervalorespuesta: 3,
      },
    },
    {
      nivel: 5,
      titulo: 'Nivel 5 · Contraste 32° · Distancia 75%',
      resumen: 'Círculo 22 px · Flash 280 ms · 0.95 fij/s · 60 fijaciones',
      config: {
        tamanoCirculo: 22, distanciaCirculos: 75, tiempoExposicion: 280, diferenciaColor: 32,
        fijacionesportest: 60, fijacionesporsegundo: 0.95, proporcionmuestras: 20, intervalorespuesta: 3,
      },
    },
    {
      nivel: 6,
      titulo: 'Nivel 6 · Contraste 28° · Distancia 82%',
      resumen: 'Círculo 20 px · Flash 250 ms · 1.00 fij/s · 65 fijaciones',
      config: {
        tamanoCirculo: 20, distanciaCirculos: 82, tiempoExposicion: 250, diferenciaColor: 28,
        fijacionesportest: 65, fijacionesporsegundo: 1.0, proporcionmuestras: 21, intervalorespuesta: 3,
      },
    },
    {
      nivel: 7,
      titulo: 'Nivel 7 · Contraste 25° · Distancia 88%',
      resumen: 'Círculo 20 px · Flash 220 ms · 1.05 fij/s · 70 fijaciones',
      config: {
        tamanoCirculo: 20, distanciaCirculos: 88, tiempoExposicion: 220, diferenciaColor: 25,
        fijacionesportest: 70, fijacionesporsegundo: 1.05, proporcionmuestras: 21, intervalorespuesta: 2,
      },
    },
    {
      nivel: 8,
      titulo: 'Nivel 8 · Contraste 22° · Distancia 92%',
      resumen: 'Círculo 18 px · Flash 200 ms · 1.10 fij/s · 75 fijaciones',
      config: {
        tamanoCirculo: 18, distanciaCirculos: 92, tiempoExposicion: 200, diferenciaColor: 22,
        fijacionesportest: 75, fijacionesporsegundo: 1.1, proporcionmuestras: 22, intervalorespuesta: 2,
      },
    },
    {
      nivel: 9,
      titulo: 'Nivel 9 · Contraste 19° · Distancia 96%',
      resumen: 'Círculo 18 px · Flash 180 ms · 1.15 fij/s · 80 fijaciones',
      config: {
        tamanoCirculo: 18, distanciaCirculos: 96, tiempoExposicion: 180, diferenciaColor: 19,
        fijacionesportest: 80, fijacionesporsegundo: 1.15, proporcionmuestras: 22, intervalorespuesta: 2,
      },
    },
    {
      nivel: 10,
      titulo: 'Nivel 10 · Contraste 16° · Distancia 100%',
      resumen: 'Círculo 16 px · Flash 160 ms · 1.20 fij/s · 90 fijaciones',
      config: {
        tamanoCirculo: 16, distanciaCirculos: 100, tiempoExposicion: 160, diferenciaColor: 16,
        fijacionesportest: 90, fijacionesporsegundo: 1.2, proporcionmuestras: 24, intervalorespuesta: 2,
      },
    },
  ],

  vision_periferica_2: [
    {
      nivel: 1,
      titulo: 'Nivel 1 · 1 dígito · Distancia 45%',
      resumen: 'Fuente 34 px · Flash 420 ms · 0.75 fij/s · 40 fijaciones',
      config: {
        tamanoFuente: 34, tamanofijacion: 1, distanciaMuestras: 45, tiempoExposicion: 420,
        fijacionesportest: 40, fijacionesporsegundo: 0.75, proporcionmuestras: 18, intervalorespuesta: 3,
      },
    },
    {
      nivel: 2,
      titulo: 'Nivel 2 · 2 dígitos · Distancia 52%',
      resumen: 'Fuente 32 px · Flash 380 ms · 0.80 fij/s · 45 fijaciones',
      config: {
        tamanoFuente: 32, tamanofijacion: 2, distanciaMuestras: 52, tiempoExposicion: 380,
        fijacionesportest: 45, fijacionesporsegundo: 0.8, proporcionmuestras: 18, intervalorespuesta: 3,
      },
    },
    {
      nivel: 3,
      titulo: 'Nivel 3 · 2 dígitos · Distancia 60%',
      resumen: 'Fuente 30 px · Flash 340 ms · 0.85 fij/s · 50 fijaciones',
      config: {
        tamanoFuente: 30, tamanofijacion: 2, distanciaMuestras: 60, tiempoExposicion: 340,
        fijacionesportest: 50, fijacionesporsegundo: 0.85, proporcionmuestras: 20, intervalorespuesta: 3,
      },
    },
    {
      nivel: 4,
      titulo: 'Nivel 4 · 3 dígitos · Distancia 68%',
      resumen: 'Fuente 28 px · Flash 300 ms · 0.90 fij/s · 55 fijaciones',
      config: {
        tamanoFuente: 28, tamanofijacion: 3, distanciaMuestras: 68, tiempoExposicion: 300,
        fijacionesportest: 55, fijacionesporsegundo: 0.9, proporcionmuestras: 20, intervalorespuesta: 3,
      },
    },
    {
      nivel: 5,
      titulo: 'Nivel 5 · 3 dígitos · Distancia 75%',
      resumen: 'Fuente 28 px · Flash 280 ms · 0.95 fij/s · 60 fijaciones',
      config: {
        tamanoFuente: 28, tamanofijacion: 3, distanciaMuestras: 75, tiempoExposicion: 280,
        fijacionesportest: 60, fijacionesporsegundo: 0.95, proporcionmuestras: 20, intervalorespuesta: 3,
      },
    },
    {
      nivel: 6,
      titulo: 'Nivel 6 · 3 dígitos · Distancia 82%',
      resumen: 'Fuente 26 px · Flash 250 ms · 1.00 fij/s · 65 fijaciones',
      config: {
        tamanoFuente: 26, tamanofijacion: 3, distanciaMuestras: 82, tiempoExposicion: 250,
        fijacionesportest: 65, fijacionesporsegundo: 1.0, proporcionmuestras: 21, intervalorespuesta: 3,
      },
    },
    {
      nivel: 7,
      titulo: 'Nivel 7 · 4 dígitos · Distancia 88%',
      resumen: 'Fuente 26 px · Flash 220 ms · 1.05 fij/s · 70 fijaciones',
      config: {
        tamanoFuente: 26, tamanofijacion: 4, distanciaMuestras: 88, tiempoExposicion: 220,
        fijacionesportest: 70, fijacionesporsegundo: 1.05, proporcionmuestras: 21, intervalorespuesta: 2,
      },
    },
    {
      nivel: 8,
      titulo: 'Nivel 8 · 4 dígitos · Distancia 92%',
      resumen: 'Fuente 24 px · Flash 200 ms · 1.10 fij/s · 75 fijaciones',
      config: {
        tamanoFuente: 24, tamanofijacion: 4, distanciaMuestras: 92, tiempoExposicion: 200,
        fijacionesportest: 75, fijacionesporsegundo: 1.1, proporcionmuestras: 22, intervalorespuesta: 2,
      },
    },
    {
      nivel: 9,
      titulo: 'Nivel 9 · 4 dígitos · Distancia 96%',
      resumen: 'Fuente 24 px · Flash 180 ms · 1.15 fij/s · 80 fijaciones',
      config: {
        tamanoFuente: 24, tamanofijacion: 4, distanciaMuestras: 96, tiempoExposicion: 180,
        fijacionesportest: 80, fijacionesporsegundo: 1.15, proporcionmuestras: 22, intervalorespuesta: 2,
      },
    },
    {
      nivel: 10,
      titulo: 'Nivel 10 · 5 dígitos · Distancia 100%',
      resumen: 'Fuente 22 px · Flash 160 ms · 1.20 fij/s · 90 fijaciones',
      config: {
        tamanoFuente: 22, tamanofijacion: 5, distanciaMuestras: 100, tiempoExposicion: 160,
        fijacionesportest: 90, fijacionesporsegundo: 1.2, proporcionmuestras: 24, intervalorespuesta: 2,
      },
    },
  ],
};

export function obtenerCategoria(categoriaId) {
  return CATEGORIAS.find((c) => c.id === categoriaId) || CATEGORIAS[0];
}

export function obtenerInfoNivel(categoriaId, numeroNivel) {
  const lista = NIVELES_DIFICULTAD[categoriaId] || [];
  return lista.find((n) => n.nivel === numeroNivel) || lista[0];
}
