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

// Motor generativo de armonía tonal, jazz, acordes extendidos y modulaciones.
// Nomenclatura inglesa (C, D, E, F, G, A, B) con símbolo bemol musical real (♭).
// Las claves internas de VexFlow (vexKey / vexAcc) mantienen ASCII ('b', '#').

const LETRAS_DIATONICAS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const SEMIS_NATURALES = [0, 2, 4, 5, 7, 9, 11];

const NOMBRES_PC_SOST = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NOMBRES_PC_BEM = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];

// Catálogo de fundamentales con ortografía limpia (nomenclatura inglesa y bemol real ♭)
export const FUNDAMENTALES = [
  { letra: 0, alt: 0, label: 'C' },
  { letra: 0, alt: 1, label: 'C#' },
  { letra: 1, alt: -1, label: 'D♭' },
  { letra: 1, alt: 0, label: 'D' },
  { letra: 2, alt: -1, label: 'E♭' },
  { letra: 2, alt: 0, label: 'E' },
  { letra: 3, alt: 0, label: 'F' },
  { letra: 3, alt: 1, label: 'F#' },
  { letra: 4, alt: -1, label: 'G♭' },
  { letra: 4, alt: 0, label: 'G' },
  { letra: 5, alt: -1, label: 'A♭' },
  { letra: 5, alt: 0, label: 'A' },
  { letra: 6, alt: -1, label: 'B♭' },
  { letra: 6, alt: 0, label: 'B' },
];

export const TONALIDADES_ARMONIA = [
  { id: 'C_maj', fundamental: FUNDAMENTALES[0], modo: 'mayor', vexKey: 'C', nombre: 'C Major' },
  { id: 'G_maj', fundamental: FUNDAMENTALES[9], modo: 'mayor', vexKey: 'G', nombre: 'G Major' },
  { id: 'D_maj', fundamental: FUNDAMENTALES[3], modo: 'mayor', vexKey: 'D', nombre: 'D Major' },
  { id: 'A_maj', fundamental: FUNDAMENTALES[11], modo: 'mayor', vexKey: 'A', nombre: 'A Major' },
  { id: 'E_maj', fundamental: FUNDAMENTALES[5], modo: 'mayor', vexKey: 'E', nombre: 'E Major' },
  { id: 'F_maj', fundamental: FUNDAMENTALES[6], modo: 'mayor', vexKey: 'F', nombre: 'F Major' },
  { id: 'Bb_maj', fundamental: FUNDAMENTALES[12], modo: 'mayor', vexKey: 'Bb', nombre: 'B♭ Major' },
  { id: 'Eb_maj', fundamental: FUNDAMENTALES[4], modo: 'mayor', vexKey: 'Eb', nombre: 'E♭ Major' },
  { id: 'Ab_maj', fundamental: FUNDAMENTALES[10], modo: 'mayor', vexKey: 'Ab', nombre: 'A♭ Major' },
  { id: 'A_min', fundamental: FUNDAMENTALES[11], modo: 'menor', vexKey: 'Am', nombre: 'A Minor' },
  { id: 'E_min', fundamental: FUNDAMENTALES[5], modo: 'menor', vexKey: 'Em', nombre: 'E Minor' },
  { id: 'D_min', fundamental: FUNDAMENTALES[3], modo: 'menor', vexKey: 'Dm', nombre: 'D Minor' },
  { id: 'G_min', fundamental: FUNDAMENTALES[9], modo: 'menor', vexKey: 'Gm', nombre: 'G Minor' },
  { id: 'C_min', fundamental: FUNDAMENTALES[0], modo: 'menor', vexKey: 'Cm', nombre: 'C Minor' },
  { id: 'F#_min', fundamental: FUNDAMENTALES[7], modo: 'menor', vexKey: 'F#m', nombre: 'F# Minor' },
  { id: 'B_min', fundamental: FUNDAMENTALES[13], modo: 'menor', vexKey: 'Bm', nombre: 'B Minor' },
];

// 6 niveles progresivos con un Nivel 1 muy accesible
export const NIVELES_ARMONIA = [
  {
    nivel: 1,
    titulo: 'Nivel 1 · Iniciación',
    etiquetaCorta: 'M · m · I–IV–V',
    resumen: 'Solo acordes mayores y menores. Progresiones sencillas de 3 acordes (I, IV, V).',
  },
  {
    nivel: 2,
    titulo: 'Nivel 2 · Tríadas, sus y barra',
    etiquetaCorta: 'M · m · ° · + · sus · C/G',
    resumen: 'Añade disminuida, aumentada, sus2/sus4 e inversiones/acordes con barra. Progresiones de 3 y 4 acordes.',
  },
  {
    nivel: 3,
    titulo: 'Nivel 3 · Séptimas y color',
    etiquetaCorta: '6 · maj7 · 7 · m7 · C/E',
    resumen: 'Sextas y séptimas diatónicas, enlaces con inversiones y modo menor (3 y 4 acordes).',
  },
  {
    nivel: 4,
    titulo: 'Nivel 4 · Dominantes sec.',
    etiquetaCorta: 'ø7 · °7 · 9 · V7/X',
    resumen: 'Semidisminuidos, disminuidos de paso, novenas y dominantes secundarias (4 y 5 acordes).',
  },
  {
    nivel: 5,
    titulo: 'Nivel 5 · Jazz y extensiones',
    etiquetaCorta: '11 · 13 · #11 · tritono',
    resumen: 'Extensiones de jazz, II–V–I, sustitución tritonal e intercambio modal (3 a 5 acordes).',
  },
  {
    nivel: 6,
    titulo: 'Nivel 6 · Avanzado y mod.',
    etiquetaCorta: 'alt · híbridos · mod.',
    resumen: 'Acordes alterados, cuartales, slash híbridos y modulaciones reales con pivote (4 y 5 acordes).',
  },
];

// Definición precisa de escalas asociadas para dibujarlas en pentagrama y teclado
const ESCALAS_DEFINICION = {
  jonica: {
    nombre: 'Escala Mayor (Jónica)',
    pasos: [
      { grado: 0, semis: 0 },
      { grado: 1, semis: 2 },
      { grado: 2, semis: 4 },
      { grado: 3, semis: 5 },
      { grado: 4, semis: 7 },
      { grado: 5, semis: 9 },
      { grado: 6, semis: 11 },
      { grado: 7, semis: 12 },
    ],
  },
  eolica: {
    nombre: 'Menor natural (Eólica)',
    pasos: [
      { grado: 0, semis: 0 },
      { grado: 1, semis: 2 },
      { grado: 2, semis: 3 },
      { grado: 3, semis: 5 },
      { grado: 4, semis: 7 },
      { grado: 5, semis: 8 },
      { grado: 6, semis: 10 },
      { grado: 7, semis: 12 },
    ],
  },
  dorica: {
    nombre: 'Dórica',
    pasos: [
      { grado: 0, semis: 0 },
      { grado: 1, semis: 2 },
      { grado: 2, semis: 3 },
      { grado: 3, semis: 5 },
      { grado: 4, semis: 7 },
      { grado: 5, semis: 9 },
      { grado: 6, semis: 10 },
      { grado: 7, semis: 12 },
    ],
  },
  mixolidia: {
    nombre: 'Mixolidia',
    pasos: [
      { grado: 0, semis: 0 },
      { grado: 1, semis: 2 },
      { grado: 2, semis: 4 },
      { grado: 3, semis: 5 },
      { grado: 4, semis: 7 },
      { grado: 5, semis: 9 },
      { grado: 6, semis: 10 },
      { grado: 7, semis: 12 },
    ],
  },
  lidia: {
    nombre: 'Lidia',
    pasos: [
      { grado: 0, semis: 0 },
      { grado: 1, semis: 2 },
      { grado: 2, semis: 4 },
      { grado: 3, semis: 6 },
      { grado: 4, semis: 7 },
      { grado: 5, semis: 9 },
      { grado: 6, semis: 11 },
      { grado: 7, semis: 12 },
    ],
  },
  locria: {
    nombre: 'Locria',
    pasos: [
      { grado: 0, semis: 0 },
      { grado: 1, semis: 1 },
      { grado: 2, semis: 3 },
      { grado: 3, semis: 5 },
      { grado: 4, semis: 6 },
      { grado: 5, semis: 8 },
      { grado: 6, semis: 10 },
      { grado: 7, semis: 12 },
    ],
  },
  tonos_enteros: {
    nombre: 'Tonos enteros',
    pasos: [
      { grado: 0, semis: 0 },
      { grado: 1, semis: 2 },
      { grado: 2, semis: 4 },
      { grado: 3, semis: 6 },
      { grado: 4, semis: 8 },
      { grado: 5, semis: 10 },
      { grado: 7, semis: 12 },
    ],
  },
  menor_melodica: {
    nombre: 'Menor melódica',
    pasos: [
      { grado: 0, semis: 0 },
      { grado: 1, semis: 2 },
      { grado: 2, semis: 3 },
      { grado: 3, semis: 5 },
      { grado: 4, semis: 7 },
      { grado: 5, semis: 9 },
      { grado: 6, semis: 11 },
      { grado: 7, semis: 12 },
    ],
  },
  lidia_aumentada: {
    nombre: 'Lidia aumentada',
    pasos: [
      { grado: 0, semis: 0 },
      { grado: 1, semis: 2 },
      { grado: 2, semis: 4 },
      { grado: 3, semis: 6 },
      { grado: 4, semis: 8 },
      { grado: 5, semis: 9 },
      { grado: 6, semis: 11 },
      { grado: 7, semis: 12 },
    ],
  },
  lidia_dominante: {
    nombre: 'Lidia dominante',
    pasos: [
      { grado: 0, semis: 0 },
      { grado: 1, semis: 2 },
      { grado: 2, semis: 4 },
      { grado: 3, semis: 6 },
      { grado: 4, semis: 7 },
      { grado: 5, semis: 9 },
      { grado: 6, semis: 10 },
      { grado: 7, semis: 12 },
    ],
  },
  disminuida_st_t: {
    nombre: 'Disminuida (ST–T)',
    pasos: [
      { grado: 0, semis: 0 },
      { grado: 1, semis: 1 },
      { grado: 2, semis: 3 },
      { grado: 2, semis: 4 },
      { grado: 3, semis: 6 },
      { grado: 4, semis: 7 },
      { grado: 5, semis: 9 },
      { grado: 6, semis: 10 },
      { grado: 7, semis: 12 },
    ],
  },
  disminuida_t_st: {
    nombre: 'Disminuida (T–ST)',
    pasos: [
      { grado: 0, semis: 0 },
      { grado: 1, semis: 2 },
      { grado: 2, semis: 3 },
      { grado: 3, semis: 5 },
      { grado: 4, semis: 6 },
      { grado: 5, semis: 8 },
      { grado: 6, semis: 9 },
      { grado: 6, semis: 11 },
      { grado: 7, semis: 12 },
    ],
  },
  mixolidia_b9_b13: {
    nombre: 'Mixolidia ♭9♭13',
    pasos: [
      { grado: 0, semis: 0 },
      { grado: 1, semis: 1 },
      { grado: 2, semis: 4 },
      { grado: 3, semis: 5 },
      { grado: 4, semis: 7 },
      { grado: 5, semis: 8 },
      { grado: 6, semis: 10 },
      { grado: 7, semis: 12 },
    ],
  },
  mixolidia_b13: {
    nombre: 'Mixolidia ♭13',
    pasos: [
      { grado: 0, semis: 0 },
      { grado: 1, semis: 2 },
      { grado: 2, semis: 4 },
      { grado: 3, semis: 5 },
      { grado: 4, semis: 7 },
      { grado: 5, semis: 8 },
      { grado: 6, semis: 10 },
      { grado: 7, semis: 12 },
    ],
  },
  alterada: {
    nombre: 'Alterada (Superlocria)',
    pasos: [
      { grado: 0, semis: 0 },
      { grado: 1, semis: 1 },
      { grado: 1, semis: 3 },
      { grado: 2, semis: 4 },
      { grado: 4, semis: 6 },
      { grado: 5, semis: 8 },
      { grado: 6, semis: 10 },
      { grado: 7, semis: 12 },
    ],
  },
  pentatonica_mayor: {
    nombre: 'Pentatónica mayor',
    pasos: [
      { grado: 0, semis: 0 },
      { grado: 1, semis: 2 },
      { grado: 2, semis: 4 },
      { grado: 4, semis: 7 },
      { grado: 5, semis: 9 },
      { grado: 7, semis: 12 },
    ],
  },
};

// Especificación de especies de acordes con intervalos exactos y escala asociada
export const TIPOS_ACORDE = {
  maj: {
    id: 'maj',
    nivelMin: 1,
    nombre: 'Mayor',
    sufijo: '',
    familia: 'Tríada consonante',
    color: 'Luminoso, estable y resuelto',
    escala: 'Jónica (Major)',
    escalaId: 'jonica',
    funcionTipica: 'I, IV o V en mayor; III, VI o V en menor armónico',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 4, semis: 7, etiqueta: '5J' },
    ],
  },
  min: {
    id: 'min',
    nivelMin: 1,
    nombre: 'Menor',
    sufijo: 'm',
    familia: 'Tríada consonante',
    color: 'Oscuro, recogido o melancólico',
    escala: 'Eólica / Dórica',
    escalaId: 'eolica',
    funcionTipica: 'i, iv en menor; ii, iii o vi en mayor',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 3, etiqueta: '3m' },
      { grado: 4, semis: 7, etiqueta: '5J' },
    ],
  },
  dim: {
    id: 'dim',
    nivelMin: 2,
    nombre: 'Disminuida',
    sufijo: '°',
    familia: 'Tríada tensa',
    color: 'Inestable y contraído (contiene un tritono)',
    escala: 'Locria / Disminuida T–ST',
    escalaId: 'locria',
    funcionTipica: 'vii° en mayor/menor o ii° en menor',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 3, etiqueta: '3m' },
      { grado: 4, semis: 6, etiqueta: '5d' },
    ],
  },
  aug: {
    id: 'aug',
    nivelMin: 2,
    nombre: 'Aumentada',
    sufijo: '+',
    familia: 'Tríada simétrica',
    color: 'Etéreo, suspendido e inquieto',
    escala: 'Tonos enteros / Lidia aumentada',
    escalaId: 'tonos_enteros',
    funcionTipica: 'III+ en menor armónico o dominante de paso (V+)',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 4, semis: 8, etiqueta: '5A' },
    ],
  },
  sus2: {
    id: 'sus2',
    nivelMin: 2,
    nombre: 'Suspendida 2ª',
    sufijo: 'sus2',
    familia: 'Acorde suspendido',
    color: 'Abierto, sin tercera definida',
    escala: 'Mayor / Mixolidia',
    escalaId: 'jonica',
    funcionTipica: 'Variante expresiva de I, IV o V',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 1, semis: 2, etiqueta: '2M' },
      { grado: 4, semis: 7, etiqueta: '5J' },
    ],
  },
  sus4: {
    id: 'sus4',
    nivelMin: 2,
    nombre: 'Suspendida 4ª',
    sufijo: 'sus4',
    familia: 'Acorde suspendido',
    color: 'Tensión limpia que suele resolver en la 3ª',
    escala: 'Mixolidia / Mayor',
    escalaId: 'mixolidia',
    funcionTipica: 'Retardo armónico sobre V o I',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 3, semis: 5, etiqueta: '4J' },
      { grado: 4, semis: 7, etiqueta: '5J' },
    ],
  },
  '6': {
    id: '6',
    nivelMin: 3,
    nombre: 'Mayor con 6ª',
    sufijo: '6',
    familia: 'Coloración diatónica',
    color: 'Cálido y relajado, muy usado en cadencias jazz/swing',
    escala: 'Jónica / Lidia',
    escalaId: 'jonica',
    funcionTipica: 'Tónica (I6) o subdominante (IV6)',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 5, semis: 9, etiqueta: '6M' },
    ],
  },
  m6: {
    id: 'm6',
    nivelMin: 3,
    nombre: 'Menor con 6ª',
    sufijo: 'm6',
    familia: 'Coloración menor',
    color: 'Agridulce y elegante (contiene tritono entre 3m y 6M)',
    escala: 'Menor melódica / Dórica',
    escalaId: 'menor_melodica',
    funcionTipica: 'Tónica menor jazz (im6) o subdominante menor (iv6)',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 3, etiqueta: '3m' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 5, semis: 9, etiqueta: '6M' },
    ],
  },
  maj7: {
    id: 'maj7',
    nivelMin: 3,
    nombre: 'Mayor 7ª',
    sufijo: 'maj7',
    familia: 'Cuatríada diatónica',
    color: 'Soñador, reposado y luminoso',
    escala: 'Jónica / Lidia',
    escalaId: 'jonica',
    funcionTipica: 'Imaj7 o IVmaj7 en modo mayor; ♭VImaj7 en menor',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 6, semis: 11, etiqueta: '7M' },
    ],
  },
  '7': {
    id: '7',
    nivelMin: 3,
    nombre: 'Dominante 7ª',
    sufijo: '7',
    familia: 'Cuatríada dominante',
    color: 'Fuerte empuje de resolución por tritono (3M–7m)',
    escala: 'Mixolidia',
    escalaId: 'mixolidia',
    funcionTipica: 'V7, dominantes secundarias (V7/X) o blues',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 6, semis: 10, etiqueta: '7m' },
    ],
  },
  m7: {
    id: 'm7',
    nivelMin: 3,
    nombre: 'Menor 7ª',
    sufijo: 'm7',
    familia: 'Cuatríada diatónica',
    color: 'Suave, moderno y equilibrado',
    escala: 'Dórica / Eólica',
    escalaId: 'dorica',
    funcionTipica: 'ii7, iii7, vi7 en mayor; i7, iv7 en menor',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 3, etiqueta: '3m' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 6, semis: 10, etiqueta: '7m' },
    ],
  },
  m7b5: {
    id: 'm7b5',
    nivelMin: 4,
    nombre: 'Semidisminuido',
    sufijo: 'm7♭5',
    familia: 'Cuatríada tensa',
    color: 'Melancólico e inestable, puente clásico hacia menor',
    escala: 'Locria / Locria ♮2',
    escalaId: 'locria',
    funcionTipica: 'iiø7 en menor o viiø7 en mayor',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 3, etiqueta: '3m' },
      { grado: 4, semis: 6, etiqueta: '5d' },
      { grado: 6, semis: 10, etiqueta: '7m' },
    ],
  },
  dim7: {
    id: 'dim7',
    nivelMin: 4,
    nombre: 'Disminuido 7ª',
    sufijo: '°7',
    familia: 'Cuatríada simétrica',
    color: 'Dramático y simétrico (terceras menores apiladas)',
    escala: 'Disminuida T–ST',
    escalaId: 'disminuida_t_st',
    funcionTipica: 'vii°7 en menor armónico o acorde de paso cromático',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 3, etiqueta: '3m' },
      { grado: 4, semis: 6, etiqueta: '5d' },
      { grado: 6, semis: 9, etiqueta: '7d' },
    ],
  },
  mmaj7: {
    id: 'mmaj7',
    nivelMin: 4,
    nombre: 'Menor-Mayor 7ª',
    sufijo: 'm(maj7)',
    familia: 'Cuatríada cromática',
    color: 'Misterioso, cinematográfico y tenso',
    escala: 'Menor melódica / Menor armónica',
    escalaId: 'menor_melodica',
    funcionTipica: 'Tónica menor expresiva o acorde de paso (i–im(maj7)–im7)',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 3, etiqueta: '3m' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 6, semis: 11, etiqueta: '7M' },
    ],
  },
  maj7sharp5: {
    id: 'maj7sharp5',
    nivelMin: 4,
    nombre: 'Mayor 7ª aumentada',
    sufijo: 'maj7#5',
    familia: 'Cuatríada colorida',
    color: 'Expansivo, flotante y moderno',
    escala: 'Lidia aumentada (III de menor melódica)',
    escalaId: 'lidia_aumentada',
    funcionTipica: 'IIImaj7#5 en menor melódica o tónica colorista',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 4, semis: 8, etiqueta: '5A' },
      { grado: 6, semis: 11, etiqueta: '7M' },
    ],
  },
  '7sus4': {
    id: '7sus4',
    nivelMin: 3,
    nombre: 'Dominante 7ª sus4',
    sufijo: '7sus4',
    familia: 'Dominante suspendida',
    color: 'Brillante, contemporáneo y con tensión suave',
    escala: 'Mixolidia',
    escalaId: 'mixolidia',
    funcionTipica: 'V7sus4 en pop, gospel y jazz modal',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 3, semis: 5, etiqueta: '4J' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 6, semis: 10, etiqueta: '7m' },
    ],
  },
  add9: {
    id: 'add9',
    nivelMin: 4,
    nombre: 'Mayor add9',
    sufijo: 'add9',
    familia: 'Extensión ligera',
    color: 'Brillante y abierto, sin la séptima',
    escala: 'Jónica / Lidia',
    escalaId: 'jonica',
    funcionTipica: 'Iadd9 o IVadd9 en acústico y pop',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 8, semis: 14, etiqueta: '9M' },
    ],
  },
  maj9: {
    id: 'maj9',
    nivelMin: 4,
    nombre: 'Mayor 9ª',
    sufijo: 'maj9',
    familia: 'Acorde extendido',
    color: 'Aterciopelado, sofisticado y sereno',
    escala: 'Jónica / Lidia',
    escalaId: 'lidia',
    funcionTipica: 'Imaj9 o IVmaj9 en jazz y neo-soul',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 6, semis: 11, etiqueta: '7M' },
      { grado: 8, semis: 14, etiqueta: '9M' },
    ],
  },
  '9': {
    id: '9',
    nivelMin: 4,
    nombre: 'Dominante 9ª',
    sufijo: '9',
    familia: 'Acorde extendido',
    color: 'Bluesy, con empuje y cuerpo rico',
    escala: 'Mixolidia',
    escalaId: 'mixolidia',
    funcionTipica: 'V9 en jazz, funk y blues',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 6, semis: 10, etiqueta: '7m' },
      { grado: 8, semis: 14, etiqueta: '9M' },
    ],
  },
  m9: {
    id: 'm9',
    nivelMin: 4,
    nombre: 'Menor 9ª',
    sufijo: 'm9',
    familia: 'Acorde extendido',
    color: 'Profundo, cálido y expresivo',
    escala: 'Dórica',
    escalaId: 'dorica',
    funcionTipica: 'ii9 o i9 en jazz, bossa y R&B',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 3, etiqueta: '3m' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 6, semis: 10, etiqueta: '7m' },
      { grado: 8, semis: 14, etiqueta: '9M' },
    ],
  },
  '69': {
    id: '69',
    nivelMin: 5,
    nombre: 'Mayor 6/9',
    sufijo: '6/9',
    familia: 'Jazz clásico',
    color: 'Luminoso, abierto y sin tritono',
    escala: 'Pentatónica mayor / Lidia',
    escalaId: 'pentatonica_mayor',
    funcionTipica: 'Acorde final de tónica en jazz y bossa nova',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 5, semis: 9, etiqueta: '6M' },
      { grado: 8, semis: 14, etiqueta: '9M' },
    ],
  },
  maj7sharp11: {
    id: 'maj7sharp11',
    nivelMin: 5,
    nombre: 'Mayor 7ª (#11)',
    sufijo: 'maj7#11',
    familia: 'Jazz / Lidio',
    color: 'Flotante, brillante y espacial',
    escala: 'Lidia',
    escalaId: 'lidia',
    funcionTipica: 'IVmaj7#11 o tónica lidia contemporánea',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 6, semis: 11, etiqueta: '7M' },
      { grado: 10, semis: 18, etiqueta: '#11' },
    ],
  },
  m11: {
    id: 'm11',
    nivelMin: 5,
    nombre: 'Menor 11ª',
    sufijo: 'm11',
    familia: 'Acorde extendido',
    color: 'Espacioso y modal (con sabor cuartal)',
    escala: 'Dórica',
    escalaId: 'dorica',
    funcionTipica: 'ii11 o tónica de jazz modal',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 3, etiqueta: '3m' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 6, semis: 10, etiqueta: '7m' },
      { grado: 8, semis: 14, etiqueta: '9M' },
      { grado: 10, semis: 17, etiqueta: '11J' },
    ],
  },
  '13': {
    id: '13',
    nivelMin: 5,
    nombre: 'Dominante 13ª',
    sufijo: '13',
    familia: 'Acorde extendido',
    color: 'Pleno, brillante y muy idiomático en swing',
    escala: 'Mixolidia',
    escalaId: 'mixolidia',
    funcionTipica: 'V13 resolviendo a Imaj9',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 6, semis: 10, etiqueta: '7m' },
      { grado: 8, semis: 14, etiqueta: '9M' },
      { grado: 12, semis: 21, etiqueta: '13M' },
    ],
  },
  '7b9': {
    id: '7b9',
    nivelMin: 5,
    nombre: 'Dominante 7♭9',
    sufijo: '7♭9',
    familia: 'Dominante alterada',
    color: 'Alta tensión dramática (contiene un °7 desde la 3ª)',
    escala: 'Disminuida ST–T / Mixolidia ♭9♭13',
    escalaId: 'mixolidia_b9_b13',
    funcionTipica: 'V7♭9 hacia acorde menor (i)',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 6, semis: 10, etiqueta: '7m' },
      { grado: 8, semis: 13, etiqueta: '♭9' },
    ],
  },
  '7sharp9': {
    id: '7sharp9',
    nivelMin: 5,
    nombre: 'Dominante 7#9',
    sufijo: '7#9',
    familia: 'Dominante alterada',
    color: 'Fricción intensa entre 3M y #9 (muy funk/jazz)',
    escala: 'Alterada / Disminuida ST–T',
    escalaId: 'disminuida_st_t',
    funcionTipica: 'V7#9 hacia menor o tónica blues-rock',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 6, semis: 10, etiqueta: '7m' },
      { grado: 8, semis: 15, etiqueta: '#9' },
    ],
  },
  '7sharp11': {
    id: '7sharp11',
    nivelMin: 5,
    nombre: 'Dominante 7#11',
    sufijo: '7#11',
    familia: 'Dominante lidia',
    color: 'Brillante e intrigante (sabor a sustitución tritonal)',
    escala: 'Lidia dominante (IV de menor melódica)',
    escalaId: 'lidia_dominante',
    funcionTipica: 'Sustituto tritonal (♭II7#11) o II7 secundario',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 6, semis: 10, etiqueta: '7m' },
      { grado: 10, semis: 18, etiqueta: '#11' },
    ],
  },
  '7b13': {
    id: '7b13',
    nivelMin: 5,
    nombre: 'Dominante 7♭13',
    sufijo: '7♭13',
    familia: 'Dominante alterada',
    color: 'Anhelo resolutivo muy expresivo hacia menor o mayor',
    escala: 'Mixolidia ♭13 / Alterada',
    escalaId: 'mixolidia_b13',
    funcionTipica: 'V7♭13 en cadencias jazz y boleros',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 6, semis: 10, etiqueta: '7m' },
      { grado: 8, semis: 14, etiqueta: '9M' },
      { grado: 12, semis: 20, etiqueta: '♭13' },
    ],
  },
  '7alt': {
    id: '7alt',
    nivelMin: 6,
    nombre: 'Dominante alterada (♭9 ♭13)',
    sufijo: '7alt',
    familia: 'Armonía alterada',
    color: 'Máxima tensión cromática con múltiples resoluciones de semitono',
    escala: 'Superlocria / Alterada (VII de menor melódica)',
    escalaId: 'alterada',
    funcionTipica: 'V7alt en jazz moderno resolviendo a Imaj7 o im7',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 6, semis: 10, etiqueta: '7m' },
      { grado: 8, semis: 13, etiqueta: '♭9' },
      { grado: 12, semis: 20, etiqueta: '♭13' },
    ],
  },
  '7sharp9b5': {
    id: '7sharp9b5',
    nivelMin: 6,
    nombre: 'Dominante 7#9♭5',
    sufijo: '7#9♭5',
    familia: 'Armonía alterada',
    color: 'Sonoridad muy moderna, incisiva y cromática',
    escala: 'Superlocria / Alterada',
    escalaId: 'alterada',
    funcionTipica: 'V7alt hacia menor o sustitución tritonal',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 4, semis: 6, etiqueta: '♭5' },
      { grado: 6, semis: 10, etiqueta: '7m' },
      { grado: 8, semis: 15, etiqueta: '#9' },
    ],
  },
  maj9sharp11: {
    id: 'maj9sharp11',
    nivelMin: 6,
    nombre: 'Mayor 9ª (#11)',
    sufijo: 'maj9#11',
    familia: 'Extensión avanzada',
    color: 'Orquestal, radiante y suspendido en el aire',
    escala: 'Lidia',
    escalaId: 'lidia',
    funcionTipica: 'Acorde de tónica en jazz contemporáneo y cine',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 6, semis: 11, etiqueta: '7M' },
      { grado: 8, semis: 14, etiqueta: '9M' },
      { grado: 10, semis: 18, etiqueta: '#11' },
    ],
  },
  '13b9': {
    id: '13b9',
    nivelMin: 6,
    nombre: 'Dominante 13♭9',
    sufijo: '13♭9',
    familia: 'Armonía alterada',
    color: 'Brillante arriba y tenso en el centro (muy sofisticado)',
    escala: 'Disminuida ST–T',
    escalaId: 'disminuida_st_t',
    funcionTipica: 'V13♭9 hacia I6/9 o Imaj9',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 6, semis: 10, etiqueta: '7m' },
      { grado: 8, semis: 13, etiqueta: '♭9' },
      { grado: 12, semis: 21, etiqueta: '13M' },
    ],
  },
  cuartal: {
    id: 'cuartal',
    nivelMin: 6,
    nombre: 'Acorde cuartal',
    sufijo: '4ths',
    familia: 'Armonía modal',
    color: 'Ambiguo, moderno y abierto (superposición de cuartas justas)',
    escala: 'Dórica / Pentatónica',
    escalaId: 'dorica',
    funcionTipica: 'Voicing modal característico del jazz post-bop',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 3, semis: 5, etiqueta: '4J' },
      { grado: 6, semis: 10, etiqueta: '7m' },
      { grado: 9, semis: 15, etiqueta: '3m(10ª)' },
    ],
  },
};

export const LISTA_INVERSIONES = [
  { id: 0, nombre: 'Fundamental', bajoDesc: 'Fundamental en el bajo', cifradoBajo: '5/3 (fundamental)' },
  { id: 1, nombre: '1ª inversión', bajoDesc: '3ª en el bajo', cifradoBajo: '6 (tríada) / 6/5 (cuatríada)' },
  { id: 2, nombre: '2ª inversión', bajoDesc: '5ª en el bajo', cifradoBajo: '6/4 (tríada) / 4/3 (cuatríada)' },
  { id: 3, nombre: '3ª inversión', bajoDesc: '7ª en el bajo', cifradoBajo: '4/2' },
];

let ultimaFundamentalLabel = null;
let ultimaTonalidadId = null;

function azar(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function azarSinRepetir(arr, ultimoValor, claveFn) {
  if (arr.length <= 1) return arr[0];
  const filtrados = arr.filter((x) => claveFn(x) !== ultimoValor);
  return azar(filtrados.length > 0 ? filtrados : arr);
}

function mezclar(arr) {
  const copia = [...arr];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function mod12(n) {
  return ((n % 12) + 12) % 12;
}

function sufijoAltDisplay(alt) {
  if (alt === 1) return '#';
  if (alt === -1) return '♭';
  if (alt === 2) return '𝄪';
  if (alt === -2) return '𝄫';
  return '';
}

function sufijoAltVex(alt) {
  if (alt === 1) return '#';
  if (alt === -1) return 'b';
  if (alt === 2) return '##';
  if (alt === -2) return 'bb';
  return '';
}

export function nombrePitchClass(pc, preferirBemoles = false) {
  return (preferirBemoles ? NOMBRES_PC_BEM : NOMBRES_PC_SOST)[mod12(pc)];
}

export function construirNotaDesdeSpelling(letra, alt, octava) {
  const l = ((letra % 7) + 7) % 7;
  const midi = (octava + 1) * 12 + SEMIS_NATURALES[l] + alt;
  const pc = mod12(midi);
  const labelDisplay = `${LETRAS_DIATONICAS[l]}${sufijoAltDisplay(alt)}`;
  return {
    letra: l,
    alt,
    octava,
    midi,
    pc,
    label: labelDisplay,
    nombre: labelDisplay,
    vexKey: `${LETRAS_DIATONICAS[l].toLowerCase()}${sufijoAltVex(alt)}/${octava}`,
    vexAcc: alt === 0 ? null : sufijoAltVex(alt),
  };
}

export function construirNotaPorIntervalo(root, gradoCero, semis, octavaBase = 4) {
  const totalGrado = root.letra + gradoCero;
  const letraObj = ((totalGrado % 7) + 7) % 7;
  const octDelta = Math.floor(totalGrado / 7);
  const octava = octavaBase + octDelta;

  const midiRoot = (octavaBase + 1) * 12 + SEMIS_NATURALES[root.letra] + root.alt;
  const midiObjetivo = midiRoot + semis;
  const midiNaturalObj = (octava + 1) * 12 + SEMIS_NATURALES[letraObj];
  const alt = midiObjetivo - midiNaturalObj;

  if (alt > 2 || alt < -2) {
    const pc = mod12(midiObjetivo);
    const preferirBem = root.alt < 0;
    const candidatos = [0, 1, 2, 3, 4, 5, 6].map((l) => {
      const nat = SEMIS_NATURALES[l];
      let d = pc - nat;
      if (d > 6) d -= 12;
      if (d < -6) d += 12;
      return { l, d };
    });
    candidatos.sort((a, b) => {
      const pa = Math.abs(a.d) + (preferirBem && a.d > 0 ? 0.2 : !preferirBem && a.d < 0 ? 0.2 : 0);
      const pb = Math.abs(b.d) + (preferirBem && b.d > 0 ? 0.2 : !preferirBem && b.d < 0 ? 0.2 : 0);
      return pa - pb;
    });
    const mejor = candidatos[0];
    const octAj = Math.floor((midiObjetivo - mejor.d) / 12) - 1;
    return construirNotaDesdeSpelling(mejor.l, mejor.d, octAj);
  }

  return construirNotaDesdeSpelling(letraObj, alt, octava);
}

// Construye la escala asociada al acorde (para mostrar en pentagrama, teclado y escuchar)
export function construirEscalaDeAcorde(acorde) {
  const def = ESCALAS_DEFINICION[acorde?.tipo?.escalaId] || ESCALAS_DEFINICION.jonica;
  const root = acorde.fundamental;
  const notas = def.pasos.map((p) => construirNotaPorIntervalo(root, p.grado, p.semis, 4));
  // Asegurar que las notas estén estrictamente ascendentes en MIDI
  for (let i = 1; i < notas.length; i++) {
    while (notas[i].midi <= notas[i - 1].midi) {
      notas[i] = construirNotaDesdeSpelling(notas[i].letra, notas[i].alt, notas[i].octava + 1);
    }
  }
  const pitchClasses = Array.from(new Set(notas.map((n) => n.pc)));
  const rootPc = mod12(notas[0].pc);
  return {
    nombre: `${root.label} ${def.nombre}`,
    notas,
    midis: notas.map((n) => n.midi),
    pitchClasses,
    rootPc,
  };
}

export function construirAcorde(fundamental, tipoId, inversion = 0, bajoOverride = null) {
  const fundNorm = {
    letra: fundamental.letra,
    alt: fundamental.alt,
    label:
      fundamental.label ||
      fundamental.nombre ||
      `${LETRAS_DIATONICAS[fundamental.letra]}${sufijoAltDisplay(fundamental.alt)}`,
  };
  const tipo = TIPOS_ACORDE[tipoId] || TIPOS_ACORDE.maj;
  const notasTeoricas = tipo.intervalos.map((it) => ({
    ...construirNotaPorIntervalo(fundNorm, it.grado, it.semis, 4),
    intervalo: it.etiqueta,
    semis: it.semis,
  }));

  const maxInv = Math.min(3, notasTeoricas.length - 1);
  const invReal = bajoOverride ? 0 : Math.max(0, Math.min(maxInv, inversion));

  let notasVoicing;
  if (bajoOverride) {
    const notaBajo = construirNotaDesdeSpelling(bajoOverride.letra, bajoOverride.alt, 3);
    notasVoicing = [notaBajo, ...notasTeoricas.map((n) => ({ ...n }))];
  } else {
    notasVoicing = notasTeoricas.map((n) => ({ ...n }));
    for (let i = 0; i < invReal; i++) {
      const primera = notasVoicing.shift();
      notasVoicing.push({
        ...primera,
        octava: primera.octava + 1,
        midi: primera.midi + 12,
        vexKey: `${LETRAS_DIATONICAS[primera.letra].toLowerCase()}${sufijoAltVex(primera.alt)}/${primera.octava + 1}`,
      });
    }
    while (notasVoicing[0].midi >= 60) {
      notasVoicing = notasVoicing.map((n) => ({
        ...n,
        octava: n.octava - 1,
        midi: n.midi - 12,
        vexKey: `${LETRAS_DIATONICAS[n.letra].toLowerCase()}${sufijoAltVex(n.alt)}/${n.octava - 1}`,
      }));
    }
    for (let i = 1; i < notasVoicing.length; i++) {
      while (notasVoicing[i].midi <= notasVoicing[i - 1].midi) {
        const n = notasVoicing[i];
        notasVoicing[i] = {
          ...n,
          octava: n.octava + 1,
          midi: n.midi + 12,
          vexKey: `${LETRAS_DIATONICAS[n.letra].toLowerCase()}${sufijoAltVex(n.alt)}/${n.octava + 1}`,
        };
      }
      while (
        notasVoicing[i].midi - notasVoicing[i - 1].midi > 12 &&
        notasVoicing[i].midi - 12 > notasVoicing[i - 1].midi
      ) {
        const n = notasVoicing[i];
        notasVoicing[i] = {
          ...n,
          octava: n.octava - 1,
          midi: n.midi - 12,
          vexKey: `${LETRAS_DIATONICAS[n.letra].toLowerCase()}${sufijoAltVex(n.alt)}/${n.octava - 1}`,
        };
      }
    }
  }

  const invInfo = LISTA_INVERSIONES[invReal] || LISTA_INVERSIONES[0];
  const bajo = notasVoicing[0];
  const simboloBase = `${fundNorm.label}${tipo.sufijo}`;
  const simboloConBajo =
    bajoOverride || invReal > 0 ? `${simboloBase}/${bajo.label}` : simboloBase;
  const nombreCompleto = `${fundNorm.label} ${tipo.nombre}${
    bajoOverride ? ` sobre ${bajo.label}` : invReal > 0 ? ` (${invInfo.nombre})` : ''
  }`;

  const pitchClasses = Array.from(new Set(notasTeoricas.map((n) => n.pc)));

  return {
    fundamental: fundNorm,
    tipoId: tipo.id,
    tipo,
    inversion: invReal,
    inversionInfo: invInfo,
    bajoPc: bajo.pc,
    bajoNombre: bajo.label,
    bajoOverride,
    simboloBase,
    simbolo: simboloConBajo,
    nombreCompleto,
    notasTeoricas,
    notasVoicing,
    midis: notasVoicing.map((n) => n.midi),
    pitchClasses,
    explicacion: explicarAcorde({
      fundamental: fundNorm,
      tipo,
      notasTeoricas,
      inversion: invReal,
      invInfo,
      bajoOverride,
      bajo,
    }),
  };
}

export function explicarAcorde({ fundamental, tipo, notasTeoricas, inversion, invInfo, bajoOverride, bajo }) {
  const formula = tipo.intervalos.map((i) => i.etiqueta).join(' – ');
  const notasTxt = notasTeoricas.map((n) => `${n.label} (${n.intervalo})`).join(' · ');
  const semisTxt = tipo.intervalos.map((i) => i.semis).join(' – ');
  const lineas = [
    `Notas: ${notasTxt}.`,
    `Estructura interválica: ${formula} (semitonos desde ${fundamental.label}: ${semisTxt}).`,
    `Sonoridad: ${tipo.color}.`,
    `Uso habitual: ${tipo.funcionTipica}.`,
    `Escala asociada: ${tipo.escala}.`,
  ];
  if (bajoOverride) {
    lineas.push(`Acorde con barra/híbrido: el bajo real es ${bajo.label}, distinto de la fundamental.`);
  } else if (inversion > 0) {
    lineas.push(`Disposición: ${invInfo.nombre} (${invInfo.bajoDesc}, cifrado ${invInfo.cifradoBajo}).`);
  }
  return lineas;
}

export function tiposDisponiblesParaNivel(nivel) {
  return Object.values(TIPOS_ACORDE).filter((t) => t.nivelMin <= nivel);
}

// Generador ilimitado de ejercicios del Área 1 (Acordes)
export function generarEjercicioAcorde({
  nivel = 1,
  submodo = 'reconocer',
  permitirInversiones = false,
  acordeForzado = null,
}) {
  let acorde;
  if (acordeForzado) {
    acorde = acordeForzado;
  } else {
    const pool = tiposDisponiblesParaNivel(nivel);
    const propios = pool.filter((t) => t.nivelMin === nivel);
    let tipoElegido = propios.length > 0 && Math.random() < 0.72 ? azar(propios) : azar(pool);

    const fundPool =
      nivel === 1
        ? FUNDAMENTALES.filter((f) => f.alt === 0)
        : nivel === 2
          ? FUNDAMENTALES.filter((f) => f.alt === 0 || ['B♭', 'E♭', 'F#'].includes(f.label))
          : FUNDAMENTALES;
    const fundamental = azarSinRepetir(fundPool, ultimaFundamentalLabel, (f) => f.label);
    ultimaFundamentalLabel = fundamental.label;

    let inv = 0;
    let bajoOverride = null;
    if (permitirInversiones && nivel >= 2 && Math.random() < 0.24) {
      // Garantiza acordes con barra explícitos (p. ej. C/G, C/E o híbrido IV/V como F/G)
      tipoElegido = Math.random() < 0.72 ? TIPOS_ACORDE.maj : TIPOS_ACORDE.min;
      if (Math.random() < 0.58) {
        inv = Math.random() < 0.55 ? 2 : 1; // 2ª inv = C/G, 1ª inv = C/E
      } else {
        // Acorde híbrido IV/V (ej. F/G)
        bajoOverride = construirNotaPorIntervalo(fundamental, 1, 2, 3);
      }
    } else {
      // En nivel 2+, dar buen protagonismo a sus2 / sus4 / 7sus4 para que aparezcan con frecuencia
      if (nivel >= 2 && Math.random() < 0.24) {
        const susPool = pool.filter((t) => t.id === 'sus2' || t.id === 'sus4' || t.id === '7sus4');
        if (susPool.length > 0) tipoElegido = azar(susPool);
      }
      if (permitirInversiones) {
        const maxInv = tipoElegido.nivelMin <= 2 ? 2 : Math.min(2, tipoElegido.intervalos.length - 1);
        inv = Math.floor(Math.random() * (maxInv + 1));
      }
    }

    acorde = construirAcorde(fundamental, tipoElegido.id, inv, bajoOverride);
  }

  const poolNivel = tiposDisponiblesParaNivel(Math.max(nivel, acorde.tipo.nivelMin));
  const candidatos = poolNivel.filter((t) => t.id !== acorde.tipoId);
  const mismaAridad = candidatos.filter((t) => t.intervalos.length === acorde.tipo.intervalos.length);
  const otros = candidatos.filter((t) => t.intervalos.length !== acorde.tipo.intervalos.length);
  const distractores = [...mezclar(mismaAridad), ...mezclar(otros)].slice(0, 3);

  const opcionesEspecie = mezclar([acorde.tipo, ...distractores]).map((t) => ({
    id: t.id,
    etiqueta: t.nombre,
    subetiqueta: `${acorde.fundamental.label}${t.sufijo}`,
  }));

  const maxInvOpcion = Math.min(2, acorde.notasTeoricas.length - 1);
  const opcionesInversion = LISTA_INVERSIONES.slice(0, Math.max(3, maxInvOpcion + 1)).map((inv) => ({
    id: String(inv.id),
    etiqueta: inv.nombre,
  }));

  return {
    area: 'acordes',
    submodo,
    nivel,
    acorde,
    pedirInversion: Boolean(permitirInversiones && !acorde.bajoOverride && submodo === 'reconocer'),
    opcionesEspecie,
    opcionesInversion,
  };
}

export function evaluarConstruccionAcorde(acorde, midisUsuario, exigirBajo = false) {
  const pcsUsuario = Array.from(new Set(midisUsuario.map((m) => mod12(m))));
  const pcsObjetivo = acorde.pitchClasses;

  const acertadas = pcsUsuario.filter((pc) => pcsObjetivo.includes(pc));
  const sobrantes = pcsUsuario.filter((pc) => !pcsObjetivo.includes(pc));
  const faltantes = pcsObjetivo.filter((pc) => !pcsUsuario.includes(pc));

  let bajoOk = true;
  if (exigirBajo && midisUsuario.length > 0) {
    const bajoUsuario = Math.min(...midisUsuario);
    bajoOk = mod12(bajoUsuario) === acorde.bajoPc;
  } else if (exigirBajo && midisUsuario.length === 0) {
    bajoOk = false;
  }

  const exacta = faltantes.length === 0 && sobrantes.length === 0 && bajoOk;
  return {
    exacta,
    acertadas,
    sobrantes,
    faltantes,
    bajoOk,
  };
}

// --------- ÁREA 2 Y 3: PROGRESIONES, ANÁLISIS, MODULACIONES Y COMPLETAR ---------

function construirPasoDesdeTonalidad(
  tonalidad,
  { grado, altGrado = 0, tipoId, romano, funcion, rol, esPivote = false, nuevaTonNombre = null },
) {
  const escalaSemis = tonalidad.modo === 'menor' ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
  const gMod = ((grado % 7) + 7) % 7;
  const semisBase = escalaSemis[gMod] + altGrado;
  const fundamental = construirNotaPorIntervalo(tonalidad.fundamental, gMod, semisBase, 4);
  const acorde = construirAcorde(fundamental, tipoId, 0);

  return {
    romano,
    funcion,
    rol,
    tonalidadNombre: tonalidad.nombre,
    esPivote,
    nuevaTonNombre,
    acorde,
  };
}

export function aplicarVoicingSuave(pasos) {
  let prevCentro = 64;
  return pasos.map((p, idx) => {
    const notas = p.acorde.notasVoicing;
    const bajoBase = notas[0];
    let bajoMidi = bajoBase.midi;
    while (bajoMidi >= 57) bajoMidi -= 12;
    while (bajoMidi < 40) bajoMidi += 12;
    const bajoOct = Math.floor((bajoMidi - bajoBase.alt) / 12) - 1;
    const bajoNota = construirNotaDesdeSpelling(bajoBase.letra, bajoBase.alt, bajoOct);

    const superiores = notas.slice(1).map((n) => {
      let best = n.midi;
      let bestDist = Infinity;
      for (const delta of [-12, 0, 12]) {
        const cand = n.midi + delta;
        if (cand <= bajoMidi + 2 || cand > 77) continue;
        const dist = Math.abs(cand - (idx === 0 ? 64 : prevCentro));
        if (dist < bestDist) {
          bestDist = dist;
          best = cand;
        }
      }
      const oct = Math.floor((best - n.alt) / 12) - 1;
      return construirNotaDesdeSpelling(n.letra, n.alt, oct);
    });

    const ordenadas = [bajoNota, ...superiores.sort((a, b) => a.midi - b.midi)];
    if (superiores.length > 0) {
      prevCentro = superiores.reduce((acc, s) => acc + s.midi, 0) / superiores.length;
    }

    return {
      ...p,
      acorde: {
        ...p.acorde,
        notasVoicing: ordenadas,
        midis: ordenadas.map((n) => n.midi),
      },
    };
  });
}

function obtenerTonalidadRelativa(tonalidad, semitonosShift, nuevoModo = null) {
  const modoDestino = nuevoModo || tonalidad.modo;
  const gMap = { 7: 4, 5: 3, 9: 5, 3: 2, 2: 1, 1: 0 };
  const g = gMap[semitonosShift] ?? 0;
  const nuevaFund = construirNotaPorIntervalo(tonalidad.fundamental, g, semitonosShift, 4);
  const encontrada = TONALIDADES_ARMONIA.find(
    (t) =>
      mod12(construirNotaDesdeSpelling(t.fundamental.letra, t.fundamental.alt, 4).pc) === nuevaFund.pc &&
      t.modo === modoDestino,
  );
  if (encontrada) return encontrada;
  return {
    id: `${nuevaFund.label}_${modoDestino}`,
    fundamental: { letra: nuevaFund.letra, alt: nuevaFund.alt, label: nuevaFund.label },
    modo: modoDestino,
    vexKey: 'C',
    nombre: `${nuevaFund.label} ${modoDestino === 'mayor' ? 'Major' : 'Minor'}`,
  };
}

const PLANTILLAS_PROGRESION = [
  // NIVEL 1 (3 acordes, I, IV, V en Mayor)
  {
    id: 'n1_i_iv_i',
    nivel: 1,
    numAcordes: 3,
    modo: 'mayor',
    nombre: 'Cadencia plagal (I – IV – I)',
    cadencia: 'Plagal (IV → I)',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Tónica de reposo inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'maj', romano: 'IV', funcion: 'SD', rol: 'Subdominante cálida' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Regreso suave a la tónica' }),
    ],
  },
  {
    id: 'n1_i_v_i',
    nivel: 1,
    numAcordes: 3,
    modo: 'mayor',
    nombre: 'Cadencia auténtica (I – V – I)',
    cadencia: 'Auténtica (V → I)',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Tónica inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: 'maj', romano: 'V', funcion: 'D', rol: 'Dominante con tensión clara hacia I' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Resolución firme en tónica' }),
    ],
  },
  {
    id: 'n1_i_iv_v',
    nivel: 1,
    numAcordes: 3,
    modo: 'mayor',
    nombre: 'Semicadencia (I – IV – V)',
    cadencia: 'Semicadencia abierta (termina en V)',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Tónica de partida' }),
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'maj', romano: 'IV', funcion: 'SD', rol: 'Subdominante preparatoria' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: 'maj', romano: 'V', funcion: 'D', rol: 'Dominante suspendida sin resolver' }),
    ],
  },
  {
    id: 'n1_iv_v_i',
    nivel: 1,
    numAcordes: 3,
    modo: 'mayor',
    nombre: 'Llegada a tónica (IV – V – I)',
    cadencia: 'Auténtica completa (sin empezar en I)',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'maj', romano: 'IV', funcion: 'SD', rol: 'Comienza en subdominante' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: 'maj', romano: 'V', funcion: 'D', rol: 'Impulso de dominante' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Resolución final en tónica' }),
    ],
  },
  {
    id: 'n1_v_iv_i',
    nivel: 1,
    numAcordes: 3,
    modo: 'mayor',
    nombre: 'Resolución rock/folk (V – IV – I)',
    cadencia: 'Plagal descendente (V → IV → I)',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: 'maj', romano: 'V', funcion: 'D', rol: 'Arranque brillante desde la dominante' }),
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'maj', romano: 'IV', funcion: 'SD', rol: 'Descenso hacia subdominante' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Reposo en la tónica' }),
    ],
  },

  // NIVEL 2 (3 y 4 acordes, tríadas completas)
  {
    id: 'n2_i_ii_v',
    nivel: 2,
    numAcordes: 3,
    modo: 'mayor',
    nombre: 'Semicadencia (I – ii – V)',
    cadencia: 'Semicadencia en la dominante',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Tónica de partida' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'min', romano: 'ii', funcion: 'SD', rol: 'Subdominante menor que impulsa al V' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: 'maj', romano: 'V', funcion: 'D', rol: 'Dominante abierta sin resolver' }),
    ],
  },
  {
    id: 'n2_ii_v_i',
    nivel: 2,
    numAcordes: 3,
    modo: 'mayor',
    nombre: 'Cadencia (ii – V – I)',
    cadencia: 'Auténtica por ciclo de quintas',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'min', romano: 'ii', funcion: 'SD', rol: 'Subdominante menor inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: 'maj', romano: 'V', funcion: 'D', rol: 'Dominante' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Tónica resuelta' }),
    ],
  },
  {
    id: 'n2_i_iv_v_i',
    nivel: 2,
    numAcordes: 4,
    modo: 'mayor',
    nombre: 'Cadencia auténtica (I – IV – V – I)',
    cadencia: 'Auténtica perfecta (V → I)',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Tónica inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'maj', romano: 'IV', funcion: 'SD', rol: 'Subdominante' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: 'maj', romano: 'V', funcion: 'D', rol: 'Dominante' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Tónica final' }),
    ],
  },
  {
    id: 'n2_i_iv_v_vi',
    nivel: 2,
    numAcordes: 4,
    modo: 'mayor',
    nombre: 'Cadencia rota (I – IV – V – vi)',
    cadencia: 'Rota o engañosa (V → vi)',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Tónica inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'maj', romano: 'IV', funcion: 'SD', rol: 'Subdominante' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: 'maj', romano: 'V', funcion: 'D', rol: 'Dominante que promete resolver en I' }),
      construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: 'min', romano: 'vi', funcion: 'T', rol: 'Resolución sorpresa en el relativo menor' }),
    ],
  },
  {
    id: 'n2_i_v_vi_iv',
    nivel: 2,
    numAcordes: 4,
    modo: 'mayor',
    nombre: 'Progresión pop (I – V – vi – IV)',
    cadencia: 'Circular abierta (IV → I)',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Tónica estable' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: 'maj', romano: 'V', funcion: 'D', rol: 'Dominante de enlace' }),
      construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: 'min', romano: 'vi', funcion: 'T', rol: 'Relativo menor emotivo' }),
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'maj', romano: 'IV', funcion: 'SD', rol: 'Subdominante de retorno' }),
    ],
  },
  {
    id: 'n2_vi_iv_i_v',
    nivel: 2,
    numAcordes: 4,
    modo: 'mayor',
    nombre: 'Giro menor-mayor (vi – IV – I – V)',
    cadencia: 'Semicadencia circular',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: 'min', romano: 'vi', funcion: 'T', rol: 'Comienza en el relativo menor' }),
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'maj', romano: 'IV', funcion: 'SD', rol: 'Subdominante expansiva' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Paso por la tónica mayor' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: 'maj', romano: 'V', funcion: 'D', rol: 'Dominante que reinicia el ciclo' }),
    ],
  },

  // NIVEL 3 (3 y 4 acordes, séptimas y modo menor)
  {
    id: 'n3_ivmaj7_v7_imaj7',
    nivel: 3,
    numAcordes: 3,
    modo: 'mayor',
    nombre: 'Cadencia con 7ª (IVmaj7 – V7 – Imaj7)',
    cadencia: 'Auténtica con cuatríadas',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'maj7', romano: 'IVmaj7', funcion: 'SD', rol: 'Subdominante luminosa con 7ª mayor' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante con tritono activo' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica resuelta con maj7' }),
    ],
  },
  {
    id: 'n3_fifties',
    nivel: 3,
    numAcordes: 4,
    modo: 'mayor',
    nombre: 'Clásica (Imaj7 – vi7 – IVmaj7 – V7)',
    cadencia: 'Auténtica hacia la repetición',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica con 7ª mayor' }),
      construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: 'm7', romano: 'vi7', funcion: 'T', rol: 'Relativo menor con 7ª' }),
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'maj7', romano: 'IVmaj7', funcion: 'SD', rol: 'Subdominante cálida' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante séptima' }),
    ],
  },
  {
    id: 'n3_diatonica_ii_v_i',
    nivel: 3,
    numAcordes: 4,
    modo: 'mayor',
    nombre: 'II–V–I diatónica (Imaj7 – ii7 – V7 – Imaj7)',
    cadencia: 'Auténtica perfecta con séptimas',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm7', romano: 'ii7', funcion: 'SD', rol: 'Subdominante por movimiento de 5ª' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante séptima' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Resolución completa en I' }),
    ],
  },
  {
    id: 'n3_menor_autentica',
    nivel: 3,
    numAcordes: 4,
    modo: 'menor',
    nombre: 'Menor armónica (i – iv – V7 – i)',
    cadencia: 'Auténtica en modo menor',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'min', romano: 'i', funcion: 'T', rol: 'Tónica menor' }),
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'min', romano: 'iv', funcion: 'SD', rol: 'Subdominante menor' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante mayorizada con sensible' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'min', romano: 'i', funcion: 'T', rol: 'Resolución en tónica menor' }),
    ],
  },
  {
    id: 'n3_andaluza',
    nivel: 3,
    numAcordes: 4,
    modo: 'menor',
    nombre: 'Cadencia andaluza (i – ♭VII – ♭VI – V7)',
    cadencia: 'Cadencia frigia hacia dominante',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'min', romano: 'i', funcion: 'T', rol: 'Tónica menor inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 6, tipoId: 'maj', romano: '♭VII', funcion: 'SD', rol: 'Subtónica descendente' }),
      construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: 'maj', romano: '♭VI', funcion: 'SD', rol: 'Puente frigio hacia la dominante' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante frigia característica' }),
    ],
  },
  {
    id: 'n3_vi_ii_v_i',
    nivel: 3,
    numAcordes: 4,
    modo: 'mayor',
    nombre: 'Ciclo de quintas (vi7 – ii7 – V7 – Imaj7)',
    cadencia: 'Auténtica iniciada en vi',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: 'm7', romano: 'vi7', funcion: 'T', rol: 'Arranca en el relativo menor' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm7', romano: 'ii7', funcion: 'SD', rol: 'Baja una 5ª hacia subdominante' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante séptima' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica mayor final' }),
    ],
  },

  // NIVEL 4 (4 y 5 acordes, dominantes secundarias)
  {
    id: 'n4_sec_dom_v_de_v',
    nivel: 4,
    numAcordes: 4,
    modo: 'mayor',
    nombre: 'Dominante del V (Imaj7 – V7/V – V7 – Imaj7)',
    cadencia: 'Auténtica con dominante secundaria',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: '7', romano: 'V7/V', funcion: 'SEC', rol: 'Dominante secundaria que apunta al V' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante principal' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Resolución en I' }),
    ],
  },
  {
    id: 'n4_sec_dom_v_de_ii',
    nivel: 4,
    numAcordes: 4,
    modo: 'mayor',
    nombre: 'Dominante al ii (Imaj7 – V7/ii – ii7 – V7)',
    cadencia: 'Cadena de dominantes sobre ii–V',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica de partida' }),
      construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: '7', romano: 'V7/ii', funcion: 'SEC', rol: 'Dominante secundaria que resuelve al ii7' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm7', romano: 'ii7', funcion: 'SD', rol: 'Subdominante alcanzada como tónica breve' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante principal' }),
    ],
  },
  {
    id: 'n4_sec_dom_v_de_iv',
    nivel: 4,
    numAcordes: 4,
    modo: 'mayor',
    nombre: 'Tonicización del IV (Imaj7 – V7/IV – IVmaj7 – V7)',
    cadencia: 'Tonicización hacia subdominante',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: '7', romano: 'V7/IV', funcion: 'SEC', rol: 'Convierte al I en dominante de IV' }),
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'maj7', romano: 'IVmaj7', funcion: 'SD', rol: 'Subdominante enfatizada' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante principal' }),
    ],
  },
  {
    id: 'n4_dim_paso',
    nivel: 4,
    numAcordes: 4,
    modo: 'mayor',
    nombre: 'Disminuido de paso (Imaj7 – #i°7 – ii7 – V7)',
    cadencia: 'Enlace cromático ascendente en el bajo',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, altGrado: 1, tipoId: 'dim7', romano: '#i°7', funcion: 'SEC', rol: 'Disminuido de paso (vii°7/ii)' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm7', romano: 'ii7', funcion: 'SD', rol: 'Subdominante' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante' }),
    ],
  },
  {
    id: 'n4_cadena_5',
    nivel: 4,
    numAcordes: 5,
    modo: 'mayor',
    nombre: 'Cadena secundaria (iii7 – V7/ii – ii7 – V9 – Imaj9)',
    cadencia: 'Cadena de dominantes de 5 acordes',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 2, tipoId: 'm7', romano: 'iii7', funcion: 'T', rol: 'Mediante inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: '7', romano: 'V7/ii', funcion: 'SEC', rol: 'Dominante secundaria hacia ii7' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm7', romano: 'ii7', funcion: 'SD', rol: 'Subdominante' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '9', romano: 'V9', funcion: 'D', rol: 'Dominante con 9ª' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj9', romano: 'Imaj9', funcion: 'T', rol: 'Tónica extendida' }),
    ],
  },
  {
    id: 'n4_v_de_vi_5',
    nivel: 4,
    numAcordes: 5,
    modo: 'mayor',
    nombre: 'Tonicización vi (Imaj7 – V7/vi – vi7 – ii7 – V7)',
    cadencia: 'Enlace secundario hacia relativo menor',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 2, tipoId: '7', romano: 'V7/vi', funcion: 'SEC', rol: 'Dominante secundaria del relativo menor' }),
      construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: 'm7', romano: 'vi7', funcion: 'T', rol: 'Relativo menor tonicizado' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm7', romano: 'ii7', funcion: 'SD', rol: 'Subdominante' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante principal' }),
    ],
  },
  {
    id: 'n4_iv_v_iii_vi_5',
    nivel: 4,
    numAcordes: 5,
    modo: 'mayor',
    nombre: 'Secuencia con paso (IVmaj7 – V7 – iii7 – V7/ii – ii7)',
    cadencia: 'Semicadencia cromática prolongada',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'maj7', romano: 'IVmaj7', funcion: 'SD', rol: 'Subdominante inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante que resuelve en iii7' }),
      construirPasoDesdeTonalidad(ton, { grado: 2, tipoId: 'm7', romano: 'iii7', funcion: 'T', rol: 'Sustituto de tónica' }),
      construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: '7', romano: 'V7/ii', funcion: 'SEC', rol: 'Dominante secundaria hacia ii7' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm7', romano: 'ii7', funcion: 'SD', rol: 'Subdominante final en espera' }),
    ],
  },
  {
    id: 'n4_dim_v_i_5',
    nivel: 4,
    numAcordes: 5,
    modo: 'mayor',
    nombre: 'Cromatismo doble (Imaj7 – #i°7 – ii7 – V7/V – V7sus4)',
    cadencia: 'Ascenso cromático hacia la dominante',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, altGrado: 1, tipoId: 'dim7', romano: '#i°7', funcion: 'SEC', rol: 'Acorde disminuido de paso' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm7', romano: 'ii7', funcion: 'SD', rol: 'Subdominante' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: '7', romano: 'V7/V', funcion: 'SEC', rol: 'Dominante secundaria hacia V' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7sus4', romano: 'V7sus4', funcion: 'D', rol: 'Dominante suspendida final' }),
    ],
  },

  // NIVEL 5 (Jazz, sustitución tritonal e intercambio modal)
  {
    id: 'n5_jazz_ii_v_i_menor',
    nivel: 5,
    numAcordes: 3,
    modo: 'menor',
    nombre: 'II–V–I menor jazz (iiø7 – V7♭9 – im9)',
    cadencia: 'Cadencia menor jazz',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm7b5', romano: 'iiø7', funcion: 'SD', rol: 'Semidisminuido del modo menor' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7b9', romano: 'V7♭9', funcion: 'D', rol: 'Dominante alterada hacia menor' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'm9', romano: 'im9', funcion: 'T', rol: 'Tónica menor extendida' }),
    ],
  },
  {
    id: 'n5_tritono',
    nivel: 5,
    numAcordes: 3,
    modo: 'mayor',
    nombre: 'Sustitución tritonal (ii9 – ♭II7#11 – Imaj9)',
    cadencia: 'Resolución cromática descendente (♭II7 → I)',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm9', romano: 'ii9', funcion: 'SD', rol: 'Subdominante habitual' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, altGrado: -1, tipoId: '7sharp11', romano: '♭II7#11', funcion: 'SUB', rol: 'Sustituto tritonal del V7' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj9', romano: 'Imaj9', funcion: 'T', rol: 'Resolución por semitono en el bajo' }),
    ],
  },
  {
    id: 'n5_jazz_ii_v_i_mayor',
    nivel: 5,
    numAcordes: 3,
    modo: 'mayor',
    nombre: 'II–V–I mayor jazz (ii9 – V13 – Imaj9)',
    cadencia: 'Cadencia estándar de jazz',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm9', romano: 'ii9', funcion: 'SD', rol: 'Subdominante con novena' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '13', romano: 'V13', funcion: 'D', rol: 'Dominante de 13ª' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj9', romano: 'Imaj9', funcion: 'T', rol: 'Tónica extendida' }),
    ],
  },
  {
    id: 'n5_backdoor_3',
    nivel: 5,
    numAcordes: 3,
    modo: 'mayor',
    nombre: 'Backdoor corta (iv7 – ♭VII9 – Imaj7)',
    cadencia: 'Puerta trasera (♭VII9 → I)',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'm7', romano: 'iv7', funcion: 'INT', rol: 'Subdominante prestada del paralelo menor' }),
      construirPasoDesdeTonalidad(ton, { grado: 6, altGrado: -1, tipoId: '9', romano: '♭VII9', funcion: 'INT', rol: 'Dominante de puerta trasera' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Resolución elegante a I' }),
    ],
  },
  {
    id: 'n5_jazz_turnaround',
    nivel: 5,
    numAcordes: 4,
    modo: 'mayor',
    nombre: 'Turnaround jazz (Imaj9 – vi7 – ii9 – V13)',
    cadencia: 'Turnaround circular estándar',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj9', romano: 'Imaj9', funcion: 'T', rol: 'Tónica extendida' }),
      construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: 'm7', romano: 'vi7', funcion: 'T', rol: 'Relativo menor de enlace' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm9', romano: 'ii9', funcion: 'SD', rol: 'Subdominante jazz con 9ª' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '13', romano: 'V13', funcion: 'D', rol: 'Dominante de 13ª' }),
    ],
  },
  {
    id: 'n5_backdoor',
    nivel: 5,
    numAcordes: 4,
    modo: 'mayor',
    nombre: 'Puerta trasera (Imaj7 – iv7 – ♭VII9 – Imaj7)',
    cadencia: 'Backdoor cadence (♭VII9 → I)',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'm7', romano: 'iv7', funcion: 'INT', rol: 'Préstamo del iv del modo menor' }),
      construirPasoDesdeTonalidad(ton, { grado: 6, altGrado: -1, tipoId: '9', romano: '♭VII9', funcion: 'INT', rol: 'Dominante prestada del paralelo menor' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Regreso elegante a I' }),
    ],
  },
  {
    id: 'n5_prestamo_menor',
    nivel: 5,
    numAcordes: 4,
    modo: 'mayor',
    nombre: 'Intercambio modal (Imaj7 – ♭VImaj7 – ♭VII7 – I6/9)',
    cadencia: 'Cadencia épica por préstamo eólico',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica mayor luminosa' }),
      construirPasoDesdeTonalidad(ton, { grado: 5, altGrado: -1, tipoId: 'maj7', romano: '♭VImaj7', funcion: 'INT', rol: 'Préstamo eólico cinematográfico' }),
      construirPasoDesdeTonalidad(ton, { grado: 6, altGrado: -1, tipoId: '7', romano: '♭VII7', funcion: 'INT', rol: 'Subtónica prestada hacia I' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: '69', romano: 'I6/9', funcion: 'T', rol: 'Resolución amplia y abierta' }),
    ],
  },
  {
    id: 'n5_turnaround_sub_5',
    nivel: 5,
    numAcordes: 5,
    modo: 'mayor',
    nombre: 'Turnaround con tritono (iii7 – ♭III7#11 – ii9 – ♭II7#11 – Imaj9)',
    cadencia: 'Descenso cromático continuo de jazz',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 2, tipoId: 'm7', romano: 'iii7', funcion: 'T', rol: 'Mediante inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 2, altGrado: -1, tipoId: '7sharp11', romano: '♭III7#11', funcion: 'SUB', rol: 'Sustituto tritonal hacia ii9' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm9', romano: 'ii9', funcion: 'SD', rol: 'Subdominante' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, altGrado: -1, tipoId: '7sharp11', romano: '♭II7#11', funcion: 'SUB', rol: 'Sustituto tritonal hacia Imaj9' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj9', romano: 'Imaj9', funcion: 'T', rol: 'Tónica resuelta' }),
    ],
  },

  // NIVEL 6 (Modulaciones reales y armonía alterada)
  {
    id: 'n6_mod_dominante',
    nivel: 6,
    numAcordes: 4,
    modo: 'mayor',
    nombre: 'Modulación a la dominante (I → V)',
    cadencia: 'Modulación por acorde pivote',
    construir: (ton) => {
      const destino = obtenerTonalidadRelativa(ton, 7, 'mayor');
      return [
        construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'I', funcion: 'T', rol: `Tónica original (${ton.nombre})` }),
        construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: 'm7', romano: 'vi = ii (piv.)', funcion: 'MOD', esPivote: true, rol: `Acorde pivote: vi en ${ton.nombre} = ii en ${destino.nombre}` }),
        construirPasoDesdeTonalidad(destino, { grado: 4, tipoId: '7alt', romano: 'V7alt (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Dominante alterada hacia ${destino.nombre}` }),
        construirPasoDesdeTonalidad(destino, { grado: 0, tipoId: 'maj9', romano: 'I (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Nueva tónica: ${destino.nombre}` }),
      ];
    },
  },
  {
    id: 'n6_mod_relativo',
    nivel: 6,
    numAcordes: 4,
    modo: 'mayor',
    nombre: 'Modulación al relativo menor (I → vi)',
    cadencia: 'Modulación diatónica hacia el relativo',
    construir: (ton) => {
      const destino = obtenerTonalidadRelativa(ton, 9, 'menor');
      return [
        construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'I', funcion: 'T', rol: `Tónica original (${ton.nombre})` }),
        construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm7', romano: 'ii = iv (piv.)', funcion: 'MOD', esPivote: true, rol: `Pivote: ii en ${ton.nombre} = iv en ${destino.nombre}` }),
        construirPasoDesdeTonalidad(destino, { grado: 4, tipoId: '7b9', romano: 'V7♭9 (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Introduce la sensible de ${destino.nombre}` }),
        construirPasoDesdeTonalidad(destino, { grado: 0, tipoId: 'm9', romano: 'i (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Nueva tónica menor: ${destino.nombre}` }),
      ];
    },
  },
  {
    id: 'n6_mod_subdominante',
    nivel: 6,
    numAcordes: 4,
    modo: 'mayor',
    nombre: 'Modulación a la subdominante (I → IV)',
    cadencia: 'Modulación hacia IV como nueva tónica',
    construir: (ton) => {
      const destino = obtenerTonalidadRelativa(ton, 5, 'mayor');
      return [
        construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'I', funcion: 'T', rol: `Tónica original (${ton.nombre})` }),
        construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: 'm7', romano: 'v = ii (piv.)', funcion: 'MOD', esPivote: true, rol: `Pivote: convierte la dominante en ii de ${destino.nombre}` }),
        construirPasoDesdeTonalidad(destino, { grado: 4, tipoId: '13b9', romano: 'V13♭9 (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Dominante extendida hacia ${destino.nombre}` }),
        construirPasoDesdeTonalidad(destino, { grado: 0, tipoId: 'maj9sharp11', romano: 'I (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Resolución amplia en ${destino.nombre}` }),
      ];
    },
  },
  {
    id: 'n6_mod_cromatica',
    nivel: 6,
    numAcordes: 4,
    modo: 'mayor',
    nombre: 'Modulación cromática (+½ tono)',
    cadencia: 'Salto cromático ascendente directo',
    construir: (ton) => {
      const destino = obtenerTonalidadRelativa(ton, 1, 'mayor');
      return [
        construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm9', romano: 'ii9', funcion: 'SD', rol: `Subdominante en ${ton.nombre}` }),
        construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7alt', romano: 'V7alt', funcion: 'D', rol: `Dominante alterada en ${ton.nombre}` }),
        construirPasoDesdeTonalidad(destino, { grado: 4, tipoId: '7sharp9b5', romano: 'V7#9♭5 (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Salto cromático directo hacia ${destino.nombre}` }),
        construirPasoDesdeTonalidad(destino, { grado: 0, tipoId: 'maj9', romano: 'I (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Nueva tónica un semitono más alta (${destino.nombre})` }),
      ];
    },
  },
  {
    id: 'n6_mod_dom_5',
    nivel: 6,
    numAcordes: 5,
    modo: 'mayor',
    nombre: 'Modulación extendida al V (I → vi/ii → V → I)',
    cadencia: 'Modulación completa con confirmación II–V–I',
    construir: (ton) => {
      const destino = obtenerTonalidadRelativa(ton, 7, 'mayor');
      return [
        construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj9', romano: 'Imaj9', funcion: 'T', rol: `Tónica original (${ton.nombre})` }),
        construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'maj7sharp11', romano: 'IVmaj7#11', funcion: 'SD', rol: `Color lidio en ${ton.nombre}` }),
        construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: 'm9', romano: 'vi = ii (piv.)', funcion: 'MOD', esPivote: true, rol: `Pivote: vi en ${ton.nombre} = ii en ${destino.nombre}` }),
        construirPasoDesdeTonalidad(destino, { grado: 4, tipoId: '13b9', romano: 'V13♭9 (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Dominante extendida en ${destino.nombre}` }),
        construirPasoDesdeTonalidad(destino, { grado: 0, tipoId: 'maj9sharp11', romano: 'I (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Nueva tonalidad confirmada: ${destino.nombre}` }),
      ];
    },
  },
  {
    id: 'n6_mod_tono_5',
    nivel: 6,
    numAcordes: 5,
    modo: 'mayor',
    nombre: 'Modulación de +1 tono (I → ii–V en nueva)',
    cadencia: 'Modulación clásica de estribillo (+1 tono)',
    construir: (ton) => {
      const destino = obtenerTonalidadRelativa(ton, 2, 'mayor');
      return [
        construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: '69', romano: 'I6/9', funcion: 'T', rol: `Tónica inicial (${ton.nombre})` }),
        construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '13', romano: 'V13', funcion: 'D', rol: `Dominante en ${ton.nombre}` }),
        construirPasoDesdeTonalidad(destino, { grado: 1, tipoId: 'm9', romano: 'ii9 (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Abre el ii–V en ${destino.nombre}` }),
        construirPasoDesdeTonalidad(destino, { grado: 4, tipoId: '7alt', romano: 'V7alt (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Dominante alterada hacia ${destino.nombre}` }),
        construirPasoDesdeTonalidad(destino, { grado: 0, tipoId: 'maj9', romano: 'I (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Nueva tonalidad (+1 tono): ${destino.nombre}` }),
      ];
    },
  },
];

export const ETIQUETAS_FUNCION = {
  T: 'Tónica (reposo)',
  SD: 'Subdominante (tensión media)',
  D: 'Dominante (tensión resolutiva)',
  SEC: 'Dominante secundaria / paso',
  SUB: 'Sustitución tritonal',
  INT: 'Intercambio modal',
  MOD: 'Modulación / pivote',
};

function elegirTonalidadVariada(modo) {
  const tonPool = TONALIDADES_ARMONIA.filter((t) => t.modo === modo);
  const elegida = azarSinRepetir(tonPool.length > 0 ? tonPool : TONALIDADES_ARMONIA, ultimaTonalidadId, (t) => t.id);
  ultimaTonalidadId = elegida.id;
  return elegida;
}

function construirOpcionesProgresion(elegida, pool) {
  const mismaLongPool = pool.filter((p) => p.id !== elegida.id && p.numAcordes === elegida.numAcordes);
  const mismoModo = mismaLongPool.filter((p) => p.modo === elegida.modo);
  const otroModo = mismaLongPool.filter((p) => p.modo !== elegida.modo);
  let distractores = [...mezclar(mismoModo), ...mezclar(otroModo)].slice(0, 3);
  if (distractores.length < 3) {
    const extraMismaLong = PLANTILLAS_PROGRESION.filter(
      (p) =>
        p.id !== elegida.id &&
        p.numAcordes === elegida.numAcordes &&
        !distractores.some((d) => d.id === p.id),
    );
    distractores = [...distractores, ...mezclar(extraMismaLong)].slice(0, 3);
  }
  return mezclar([elegida, ...distractores]).map((p) => ({
    id: p.id,
    etiqueta: p.nombre,
  }));
}

function construirOpcionesFuncion(pasoObj, nivel) {
  const funcionesPool = ['T', 'SD', 'D', 'SEC', 'SUB', 'INT', 'MOD'].filter((f) => {
    if (nivel <= 3) return ['T', 'SD', 'D'].includes(f);
    if (nivel === 4) return ['T', 'SD', 'D', 'SEC'].includes(f);
    if (nivel === 5) return ['T', 'SD', 'D', 'SEC', 'SUB', 'INT'].includes(f);
    return true;
  });
  const funcDistractores = mezclar(funcionesPool.filter((f) => f !== pasoObj.funcion)).slice(0, 3);
  return mezclar([pasoObj.funcion, ...funcDistractores]).map((f) => ({
    id: f,
    etiqueta: ETIQUETAS_FUNCION[f],
  }));
}

export function generarEjercicioProgresion({
  nivel = 1,
  submodo = 'reconocer',
  plantillaForzadaId = null,
  tonalidadForzadaId = null,
  indiceObjetivoForzado = null,
}) {
  const pool = PLANTILLAS_PROGRESION.filter((p) => p.nivel <= nivel);
  let elegida = plantillaForzadaId ? PLANTILLAS_PROGRESION.find((p) => p.id === plantillaForzadaId) : null;
  if (!elegida) {
    const propias = pool.filter((p) => p.nivel === nivel);
    elegida = propias.length > 0 && Math.random() < 0.78 ? azar(propias) : azar(pool);
  }

  let tonalidad = tonalidadForzadaId ? TONALIDADES_ARMONIA.find((t) => t.id === tonalidadForzadaId) : null;
  if (!tonalidad) tonalidad = elegirTonalidadVariada(elegida.modo);

  const pasos = aplicarVoicingSuave(elegida.construir(tonalidad));
  const tonicaRef = construirAcorde(tonalidad.fundamental, tonalidad.modo === 'menor' ? 'min' : 'maj', 0);

  const opcionesProgresion = construirOpcionesProgresion(elegida, pool);

  let indiceObjetivo = 0;
  if (indiceObjetivoForzado !== null && indiceObjetivoForzado >= 0 && indiceObjetivoForzado < pasos.length) {
    indiceObjetivo = indiceObjetivoForzado;
  } else if (pasos.length > 1) {
    const preferidos = pasos
      .map((p, idx) => ({ p, idx }))
      .filter((x) => x.idx > 0 && ['SEC', 'SUB', 'INT', 'MOD', 'D', 'SD'].includes(x.p.funcion));
    indiceObjetivo = preferidos.length > 0 ? azar(preferidos).idx : 1 + Math.floor(Math.random() * (pasos.length - 1));
  }

  const pasoObj = pasos[indiceObjetivo];
  const opcionesFuncion = construirOpcionesFuncion(pasoObj, nivel);

  return {
    area: 'progresiones',
    submodo,
    nivel,
    plantilla: elegida,
    tonalidad,
    tonicaRef,
    pasos,
    opcionesProgresion,
    indiceObjetivo,
    opcionesFuncion,
    cadencia: elegida.cadencia,
  };
}

// ---------- ÁREA 3: COMPLETAR PROGRESIONES ----------

function generarCandidatosBanco(tonalidad, nivel, pasosObjetivo, indicesHueco) {
  const defDiatonicas =
    tonalidad.modo === 'menor'
      ? [
          { grado: 0, tipoId: nivel >= 3 ? 'm7' : 'min', romano: nivel >= 3 ? 'i7' : 'i' },
          { grado: 1, tipoId: nivel >= 4 ? 'm7b5' : 'dim', romano: nivel >= 4 ? 'iiø7' : 'ii°' },
          { grado: 2, tipoId: nivel >= 3 ? 'maj7' : 'maj', romano: nivel >= 3 ? '♭IIImaj7' : '♭III' },
          { grado: 3, tipoId: nivel >= 3 ? 'm7' : 'min', romano: nivel >= 3 ? 'iv7' : 'iv' },
          { grado: 4, tipoId: nivel >= 3 ? '7' : 'maj', romano: nivel >= 3 ? 'V7' : 'V' },
          { grado: 5, tipoId: nivel >= 3 ? 'maj7' : 'maj', romano: nivel >= 3 ? '♭VImaj7' : '♭VI' },
          { grado: 6, tipoId: nivel >= 3 ? '7' : 'maj', romano: nivel >= 3 ? '♭VII7' : '♭VII' },
        ]
      : nivel === 1
        ? [
            { grado: 0, tipoId: 'maj', romano: 'I' },
            { grado: 1, tipoId: 'min', romano: 'ii' },
            { grado: 3, tipoId: 'maj', romano: 'IV' },
            { grado: 4, tipoId: 'maj', romano: 'V' },
            { grado: 5, tipoId: 'min', romano: 'vi' },
          ]
        : [
            { grado: 0, tipoId: nivel >= 3 ? 'maj7' : 'maj', romano: nivel >= 3 ? 'Imaj7' : 'I' },
            { grado: 1, tipoId: nivel >= 3 ? 'm7' : 'min', romano: nivel >= 3 ? 'ii7' : 'ii' },
            { grado: 2, tipoId: nivel >= 3 ? 'm7' : 'min', romano: nivel >= 3 ? 'iii7' : 'iii' },
            { grado: 3, tipoId: nivel >= 3 ? 'maj7' : 'maj', romano: nivel >= 3 ? 'IVmaj7' : 'IV' },
            { grado: 4, tipoId: nivel >= 3 ? '7' : 'maj', romano: nivel >= 3 ? 'V7' : 'V' },
            { grado: 5, tipoId: nivel >= 3 ? 'm7' : 'min', romano: nivel >= 3 ? 'vi7' : 'vi' },
          ];

  const mapa = new Map();
  for (const idx of indicesHueco) {
    const p = pasosObjetivo[idx];
    if (!mapa.has(p.acorde.simbolo)) {
      mapa.set(p.acorde.simbolo, {
        simbolo: p.acorde.simbolo,
        romano: p.romano,
        acorde: p.acorde,
      });
    }
  }

  const objetivoTam = Math.min(8, Math.max(5, mapa.size + 4));
  const poolDistractores = mezclar(defDiatonicas);
  for (const d of poolDistractores) {
    if (mapa.size >= objetivoTam) break;
    const p = construirPasoDesdeTonalidad(tonalidad, {
      grado: d.grado,
      tipoId: d.tipoId,
      romano: d.romano,
      funcion: 'SD',
      rol: 'Opción diatónica',
    });
    if (!mapa.has(p.acorde.simbolo)) {
      mapa.set(p.acorde.simbolo, {
        simbolo: p.acorde.simbolo,
        romano: p.romano,
        acorde: p.acorde,
      });
    }
  }

  return mezclar(Array.from(mapa.values()));
}

export function actualizarHuecosCompletar(ejercicio, mostrarUltimo = true) {
  const maxIdx = mostrarUltimo ? ejercicio.pasos.length - 1 : ejercicio.pasos.length;
  const indicesHueco = [];
  for (let i = 1; i < maxIdx; i++) {
    indicesHueco.push(i);
  }
  return {
    ...ejercicio,
    mostrarUltimo,
    indicesHueco,
    bancoCandidatos: generarCandidatosBanco(ejercicio.tonalidad, ejercicio.nivel, ejercicio.pasos, indicesHueco),
  };
}

export function generarEjercicioCompletar({
  nivel = 1,
  mostrarUltimo = true,
  plantillaForzadaId = null,
  tonalidadForzadaId = null,
} = {}) {
  const pool = PLANTILLAS_PROGRESION.filter((p) => p.nivel <= nivel);
  let elegida = plantillaForzadaId ? PLANTILLAS_PROGRESION.find((p) => p.id === plantillaForzadaId) : null;
  if (!elegida) {
    const propias = pool.filter((p) => p.nivel === nivel);
    elegida = propias.length > 0 && Math.random() < 0.78 ? azar(propias) : azar(pool);
  }

  let tonalidad = tonalidadForzadaId ? TONALIDADES_ARMONIA.find((t) => t.id === tonalidadForzadaId) : null;
  if (!tonalidad) tonalidad = elegirTonalidadVariada(elegida.modo);

  const pasos = aplicarVoicingSuave(elegida.construir(tonalidad));
  const tonicaRef = construirAcorde(tonalidad.fundamental, tonalidad.modo === 'menor' ? 'min' : 'maj', 0);

  const base = {
    area: 'completar',
    nivel,
    plantilla: elegida,
    tonalidad,
    tonicaRef,
    pasos,
    cadencia: elegida.cadencia,
  };
  return actualizarHuecosCompletar(base, mostrarUltimo);
}

export function evaluarCompletarProgresion(ejercicio, seleccionesPorIdx) {
  const porSlot = {};
  let todoOk = true;
  for (const idx of ejercicio.indicesHueco) {
    const elegido = seleccionesPorIdx[idx] || null;
    const objetivo = ejercicio.pasos[idx].acorde.simbolo;
    const ok = Boolean(elegido && elegido.simbolo === objetivo);
    porSlot[idx] = { ok, elegido, objetivo };
    if (!ok) todoOk = false;
  }
  return { exacta: todoOk, porSlot };
}

// Reconstruye un ejercicio idéntico desde una instantánea guardada en Últimos ejercicios
export function reconstruirEjercicioDesdeSnapshot(snapshot) {
  if (!snapshot) return null;
  if (snapshot.tipo === 'acorde') {
    const ac = construirAcorde(
      snapshot.fundamental,
      snapshot.tipoId,
      snapshot.inversion || 0,
      snapshot.bajoOverride || null,
    );
    return generarEjercicioAcorde({
      nivel: snapshot.nivel || 1,
      submodo: snapshot.submodo || 'reconocer',
      permitirInversiones: Boolean(snapshot.permitirInversiones || snapshot.inversion > 0 || snapshot.bajoOverride),
      acordeForzado: ac,
    });
  }
  if (snapshot.tipo === 'progresion') {
    return generarEjercicioProgresion({
      nivel: snapshot.nivel || 1,
      submodo: snapshot.submodo || 'reconocer',
      plantillaForzadaId: snapshot.plantillaId,
      tonalidadForzadaId: snapshot.tonalidadId,
      indiceObjetivoForzado: snapshot.indiceObjetivo ?? null,
    });
  }
  if (snapshot.tipo === 'completar') {
    return generarEjercicioCompletar({
      nivel: snapshot.nivel || 1,
      mostrarUltimo: snapshot.mostrarUltimo !== undefined ? snapshot.mostrarUltimo : true,
      plantillaForzadaId: snapshot.plantillaId,
      tonalidadForzadaId: snapshot.tonalidadId,
    });
  }
  return null;
}
