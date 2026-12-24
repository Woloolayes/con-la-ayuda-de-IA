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
// No usa bancos estáticos de ejercicios: construye notas, voicings, distractores,
// análisis funcional y explicaciones pedagógicas en tiempo real.

const LETRAS_DIATONICAS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const NOMBRES_ES = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
const SEMIS_NATURALES = [0, 2, 4, 5, 7, 9, 11];

const NOMBRES_PC_SOST = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
const NOMBRES_PC_BEM = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];

// Catálogo de fundamentales con ortografía limpia
export const FUNDAMENTALES = [
  { letra: 0, alt: 0, labelEs: 'Do', labelEn: 'C' },
  { letra: 0, alt: 1, labelEs: 'Do♯', labelEn: 'C#' },
  { letra: 1, alt: -1, labelEs: 'Re♭', labelEn: 'Db' },
  { letra: 1, alt: 0, labelEs: 'Re', labelEn: 'D' },
  { letra: 2, alt: -1, labelEs: 'Mi♭', labelEn: 'Eb' },
  { letra: 2, alt: 0, labelEs: 'Mi', labelEn: 'E' },
  { letra: 3, alt: 0, labelEs: 'Fa', labelEn: 'F' },
  { letra: 3, alt: 1, labelEs: 'Fa♯', labelEn: 'F#' },
  { letra: 4, alt: -1, labelEs: 'Sol♭', labelEn: 'Gb' },
  { letra: 4, alt: 0, labelEs: 'Sol', labelEn: 'G' },
  { letra: 5, alt: -1, labelEs: 'La♭', labelEn: 'Ab' },
  { letra: 5, alt: 0, labelEs: 'La', labelEn: 'A' },
  { letra: 6, alt: -1, labelEs: 'Si♭', labelEn: 'Bb' },
  { letra: 6, alt: 0, labelEs: 'Si', labelEn: 'B' },
];

export const TONALIDADES_ARMONIA = [
  { id: 'C_maj', fundamental: FUNDAMENTALES[0], modo: 'mayor', vexKey: 'C', nombre: 'Do Mayor' },
  { id: 'G_maj', fundamental: FUNDAMENTALES[9], modo: 'mayor', vexKey: 'G', nombre: 'Sol Mayor' },
  { id: 'D_maj', fundamental: FUNDAMENTALES[3], modo: 'mayor', vexKey: 'D', nombre: 'Re Mayor' },
  { id: 'A_maj', fundamental: FUNDAMENTALES[11], modo: 'mayor', vexKey: 'A', nombre: 'La Mayor' },
  { id: 'E_maj', fundamental: FUNDAMENTALES[5], modo: 'mayor', vexKey: 'E', nombre: 'Mi Mayor' },
  { id: 'F_maj', fundamental: FUNDAMENTALES[6], modo: 'mayor', vexKey: 'F', nombre: 'Fa Mayor' },
  { id: 'Bb_maj', fundamental: FUNDAMENTALES[12], modo: 'mayor', vexKey: 'Bb', nombre: 'Si♭ Mayor' },
  { id: 'Eb_maj', fundamental: FUNDAMENTALES[4], modo: 'mayor', vexKey: 'Eb', nombre: 'Mi♭ Mayor' },
  { id: 'Ab_maj', fundamental: FUNDAMENTALES[10], modo: 'mayor', vexKey: 'Ab', nombre: 'La♭ Mayor' },
  { id: 'A_min', fundamental: FUNDAMENTALES[11], modo: 'menor', vexKey: 'Am', nombre: 'La menor' },
  { id: 'E_min', fundamental: FUNDAMENTALES[5], modo: 'menor', vexKey: 'Em', nombre: 'Mi menor' },
  { id: 'D_min', fundamental: FUNDAMENTALES[3], modo: 'menor', vexKey: 'Dm', nombre: 'Re menor' },
  { id: 'G_min', fundamental: FUNDAMENTALES[9], modo: 'menor', vexKey: 'Gm', nombre: 'Sol menor' },
  { id: 'C_min', fundamental: FUNDAMENTALES[0], modo: 'menor', vexKey: 'Cm', nombre: 'Do menor' },
  { id: 'F#_min', fundamental: FUNDAMENTALES[7], modo: 'menor', vexKey: 'F#m', nombre: 'Fa♯ menor' },
  { id: 'B_min', fundamental: FUNDAMENTALES[13], modo: 'menor', vexKey: 'Bm', nombre: 'Si menor' },
];

export const NIVELES_ARMONIA = [
  {
    nivel: 1,
    titulo: 'Nivel 1 · Tríadas básicas',
    etiquetaCorta: 'M · m · ° · +',
    resumen: 'Tríadas esenciales e inversiones; cadencias auténtica, plagal, rota y pop.',
  },
  {
    nivel: 2,
    titulo: 'Nivel 2 · Séptimas y sus.',
    etiquetaCorta: 'sus · 6 · maj7 · 7 · m7',
    resumen: 'Suspensiones, acordes de sexta y séptima; progresiones diatónicas y menores.',
  },
  {
    nivel: 3,
    titulo: 'Nivel 3 · Dominantes sec.',
    etiquetaCorta: 'ø7 · °7 · 9 · V/X',
    resumen: 'Semidisminuidos, disminuidos de paso, novenas y dominantes secundarias.',
  },
  {
    nivel: 4,
    titulo: 'Nivel 4 · Jazz y extensiones',
    etiquetaCorta: '11 · 13 · ♯11 · tritono',
    resumen: 'Acordes extendidos, II–V–I de jazz, sustitución tritonal e intercambio modal.',
  },
  {
    nivel: 5,
    titulo: 'Nivel 5 · Avanzado y mod.',
    etiquetaCorta: 'alt · híbridos · mod.',
    resumen: 'Acordes alterados, cuartales, slash y modulaciones reales con acorde pivote.',
  },
];

// Especificación de especies de acordes con intervalos reales (grado diatónico 0-based + semitonos exactos)
export const TIPOS_ACORDE = {
  maj: {
    id: 'maj',
    nivelMin: 1,
    nombre: 'Mayor',
    sufijo: '',
    familia: 'Tríada consonante',
    color: 'Luminoso, estable y resuelto',
    escala: 'Jónica (Mayor)',
    funcionTipica: 'I, IV o V en modo mayor; III, VI o V en menor armónico',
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
    funcionTipica: 'i, iv en menor; ii, iii o vi en mayor',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 3, etiqueta: '3m' },
      { grado: 4, semis: 7, etiqueta: '5J' },
    ],
  },
  dim: {
    id: 'dim',
    nivelMin: 1,
    nombre: 'Disminuida',
    sufijo: '°',
    familia: 'Tríada tensa',
    color: 'Inestable y contraído (contiene un tritono)',
    escala: 'Locria / Disminuida T-ST',
    funcionTipica: 'vii° en mayor/menor o ii° en menor',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 3, etiqueta: '3m' },
      { grado: 4, semis: 6, etiqueta: '5d' },
    ],
  },
  aug: {
    id: 'aug',
    nivelMin: 1,
    nombre: 'Aumentada',
    sufijo: '+',
    familia: 'Tríada simétrica',
    color: 'Etéreo, suspendido e inquieto',
    escala: 'Tonos enteros / Lidia aumentada',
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
    funcionTipica: 'Retardo armónico sobre V o I',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 3, semis: 5, etiqueta: '4J' },
      { grado: 4, semis: 7, etiqueta: '5J' },
    ],
  },
  '6': {
    id: '6',
    nivelMin: 2,
    nombre: 'Mayor con 6ª',
    sufijo: '6',
    familia: 'Coloración diatónica',
    color: 'Cálido y relajado, muy usado en cadencias jazz/swing',
    escala: 'Jónica / Lidia',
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
    nivelMin: 2,
    nombre: 'Menor con 6ª',
    sufijo: 'm6',
    familia: 'Coloración menor',
    color: 'Agridulce y elegante (contiene tritono entre 3m y 6M)',
    escala: 'Menor melódica / Dórica',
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
    nivelMin: 2,
    nombre: 'Mayor 7ª',
    sufijo: 'maj7',
    familia: 'Cuatríada diatónica',
    color: 'Soñador, reposado y luminoso',
    escala: 'Jónica / Lidia',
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
    nivelMin: 2,
    nombre: 'Dominante 7ª',
    sufijo: '7',
    familia: 'Cuatríada dominante',
    color: 'Fuerte empuje de resolución por tritono (3M–7m)',
    escala: 'Mixolidia',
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
    nivelMin: 2,
    nombre: 'Menor 7ª',
    sufijo: 'm7',
    familia: 'Cuatríada diatónica',
    color: 'Suave, moderno y equilibrado',
    escala: 'Dórica / Eólica',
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
    nivelMin: 3,
    nombre: 'Semidisminuido',
    sufijo: 'm7♭5',
    familia: 'Cuatríada tensa',
    color: 'Melancólico e inestable, puente clásico hacia menor',
    escala: 'Locria / Locria ♮2',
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
    nivelMin: 3,
    nombre: 'Disminuido 7ª',
    sufijo: '°7',
    familia: 'Cuatríada simétrica',
    color: 'Dramático y simétrico (terceras menores apiladas)',
    escala: 'Disminuida ST-T',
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
    nivelMin: 3,
    nombre: 'Menor-Mayor 7ª',
    sufijo: 'm(maj7)',
    familia: 'Cuatríada cromática',
    color: 'Misterioso, cinematográfico y tenso',
    escala: 'Menor melódica / Menor armónica',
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
    nivelMin: 3,
    nombre: 'Mayor 7ª aumentada',
    sufijo: 'maj7♯5',
    familia: 'Cuatríada colorida',
    color: 'Expansivo, flotante y moderno',
    escala: 'Lidia aumentada (III de menor melódica)',
    funcionTipica: 'IIImaj7♯5 en menor melódica o tónica colorista',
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
    nivelMin: 3,
    nombre: 'Mayor add9',
    sufijo: 'add9',
    familia: 'Extensión ligera',
    color: 'Brillante y abierto, sin la séptima',
    escala: 'Jónica / Lidia',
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
    nivelMin: 3,
    nombre: 'Mayor 9ª',
    sufijo: 'maj9',
    familia: 'Acorde extendido',
    color: 'Aterciopelado, sofisticado y sereno',
    escala: 'Jónica / Lidia',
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
    nivelMin: 3,
    nombre: 'Dominante 9ª',
    sufijo: '9',
    familia: 'Acorde extendido',
    color: 'Bluesy, con empuje y cuerpo rico',
    escala: 'Mixolidia',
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
    nivelMin: 3,
    nombre: 'Menor 9ª',
    sufijo: 'm9',
    familia: 'Acorde extendido',
    color: 'Profundo, cálido y expresivo',
    escala: 'Dórica',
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
    nivelMin: 4,
    nombre: 'Mayor 6/9',
    sufijo: '6/9',
    familia: 'Jazz clásico',
    color: 'Luminoso, abierto y sin tritono',
    escala: 'Pentatónica mayor / Lidia',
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
    nivelMin: 4,
    nombre: 'Mayor 7ª (♯11)',
    sufijo: 'maj7♯11',
    familia: 'Jazz / Lidio',
    color: 'Flotante, brillante y espacial',
    escala: 'Lidia',
    funcionTipica: 'IVmaj7♯11 o tónica lidia contemporánea',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 6, semis: 11, etiqueta: '7M' },
      { grado: 10, semis: 18, etiqueta: '♯11' },
    ],
  },
  m11: {
    id: 'm11',
    nivelMin: 4,
    nombre: 'Menor 11ª',
    sufijo: 'm11',
    familia: 'Acorde extendido',
    color: 'Espacioso y modal (con sabor cuartal)',
    escala: 'Dórica',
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
    nivelMin: 4,
    nombre: 'Dominante 13ª',
    sufijo: '13',
    familia: 'Acorde extendido',
    color: 'Pleno, brillante y muy idiomático en swing',
    escala: 'Mixolidia',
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
    nivelMin: 4,
    nombre: 'Dominante 7♭9',
    sufijo: '7♭9',
    familia: 'Dominante alterada',
    color: 'Alta tensión dramática (contiene un °7 desde la 3ª)',
    escala: 'Disminuida ST-T / Mixolidia ♭9♭13',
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
    nivelMin: 4,
    nombre: 'Dominante 7♯9',
    sufijo: '7♯9',
    familia: 'Dominante alterada',
    color: 'Fricción intensa entre 3M y ♯9 (muy funk/jazz)',
    escala: 'Alterada / Disminuida ST-T',
    funcionTipica: 'V7♯9 hacia menor o tónica blues-rock',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 6, semis: 10, etiqueta: '7m' },
      { grado: 8, semis: 15, etiqueta: '♯9' },
    ],
  },
  '7sharp11': {
    id: '7sharp11',
    nivelMin: 4,
    nombre: 'Dominante 7♯11',
    sufijo: '7♯11',
    familia: 'Dominante lidia',
    color: 'Brillante e intrigante (sabor a sustitución tritonal)',
    escala: 'Lidia dominante (IV de menor melódica)',
    funcionTipica: 'Sustituto tritonal (♭II7♯11) o II7 secundario',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 4, semis: 7, etiqueta: '5J' },
      { grado: 6, semis: 10, etiqueta: '7m' },
      { grado: 10, semis: 18, etiqueta: '♯11' },
    ],
  },
  '7b13': {
    id: '7b13',
    nivelMin: 4,
    nombre: 'Dominante 7♭13',
    sufijo: '7♭13',
    familia: 'Dominante alterada',
    color: 'Anhelo resolutivo muy expresivo hacia menor o mayor',
    escala: 'Mixolidia ♭13 / Alterada',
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
    nivelMin: 5,
    nombre: 'Dominante alterada (♭9 ♭13)',
    sufijo: '7alt',
    familia: 'Armonía alterada',
    color: 'Máxima tensión cromática con múltiples resoluciones de semitono',
    escala: 'Superlocria / Alterada (VII de menor melódica)',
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
    nivelMin: 5,
    nombre: 'Dominante 7♯9♭5',
    sufijo: '7♯9♭5',
    familia: 'Armonía alterada',
    color: 'Sonoridad muy moderna, incisiva y cromática',
    escala: 'Superlocria / Alterada',
    funcionTipica: 'V7alt hacia menor o sustitución tritonal',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 4, semis: 6, etiqueta: '♭5' },
      { grado: 6, semis: 10, etiqueta: '7m' },
      { grado: 8, semis: 15, etiqueta: '♯9' },
    ],
  },
  maj9sharp11: {
    id: 'maj9sharp11',
    nivelMin: 5,
    nombre: 'Mayor 9ª (♯11)',
    sufijo: 'maj9♯11',
    familia: 'Extensión avanzada',
    color: 'Orquestal, radiante y suspendido en el aire',
    escala: 'Lidia',
    funcionTipica: 'Acorde de tónica en jazz contemporáneo y cine',
    intervalos: [
      { grado: 0, semis: 0, etiqueta: '1' },
      { grado: 2, semis: 4, etiqueta: '3M' },
      { grado: 6, semis: 11, etiqueta: '7M' },
      { grado: 8, semis: 14, etiqueta: '9M' },
      { grado: 10, semis: 18, etiqueta: '♯11' },
    ],
  },
  '13b9': {
    id: '13b9',
    nivelMin: 5,
    nombre: 'Dominante 13♭9',
    sufijo: '13♭9',
    familia: 'Armonía alterada',
    color: 'Brillante arriba y tenso en el centro (muy sofisticado)',
    escala: 'Disminuida ST-T',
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
    nivelMin: 5,
    nombre: 'Acorde cuartal',
    sufijo: '4tas',
    familia: 'Armonía modal',
    color: 'Ambiguo, moderno y abierto (superposición de cuartas justas)',
    escala: 'Dórica / Pentatónica',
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
  { id: 0, nombre: 'Fundamental', bajoDesc: 'Fundamental en el bajo', cifradoBajo: '5/3 (o fundamental)' },
  { id: 1, nombre: '1ª inversión', bajoDesc: '3ª en el bajo', cifradoBajo: '6 (tríada) / 6/5 (cuatríada)' },
  { id: 2, nombre: '2ª inversión', bajoDesc: '5ª en el bajo', cifradoBajo: '6/4 (tríada) / 4/3 (cuatríada)' },
  { id: 3, nombre: '3ª inversión', bajoDesc: '7ª en el bajo', cifradoBajo: '4/2' },
];

function azar(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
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

function sufijoAltEs(alt) {
  if (alt === 1) return '♯';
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
  return {
    letra: l,
    alt,
    octava,
    midi,
    pc,
    nombreEs: `${NOMBRES_ES[l]}${sufijoAltEs(alt)}`,
    nombreEn: `${LETRAS_DIATONICAS[l]}${sufijoAltVex(alt)}`,
    vexKey: `${LETRAS_DIATONICAS[l].toLowerCase()}${sufijoAltVex(alt)}/${octava}`,
    vexAcc: alt === 0 ? null : sufijoAltVex(alt),
  };
}

// Calcula la ortografía diatónica exacta de un intervalo sobre una fundamental
export function construirNotaPorIntervalo(root, gradoCero, semis, octavaBase = 4) {
  const totalGrado = root.letra + gradoCero;
  const letraObj = ((totalGrado % 7) + 7) % 7;
  const octDelta = Math.floor(totalGrado / 7);
  const octava = octavaBase + octDelta;

  const midiRoot = (octavaBase + 1) * 12 + SEMIS_NATURALES[root.letra] + root.alt;
  const midiObjetivo = midiRoot + semis;
  const midiNaturalObj = (octava + 1) * 12 + SEMIS_NATURALES[letraObj];
  let alt = midiObjetivo - midiNaturalObj;

  // Si saliera una enarmonía extrema (> 2 alteraciones), simplificar a enarmónica legible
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

// Construye un acorde completo con sus notas deletreadas, MIDI de voicing y explicación
export function construirAcorde(fundamental, tipoId, inversion = 0, bajoOverride = null) {
  const tipo = TIPOS_ACORDE[tipoId] || TIPOS_ACORDE.maj;
  const notasTeoricas = tipo.intervalos.map((it) => ({
    ...construirNotaPorIntervalo(fundamental, it.grado, it.semis, 4),
    intervalo: it.etiqueta,
    semis: it.semis,
  }));

  const maxInv = Math.min(3, notasTeoricas.length - 1);
  const invReal = bajoOverride ? 0 : Math.max(0, Math.min(maxInv, inversion));

  // Ajustar voicing musical en tesitura cómoda de piano (bajo en octava 3, voces arriba)
  let notasVoicing;
  if (bajoOverride) {
    const notaBajo = construirNotaDesdeSpelling(bajoOverride.letra, bajoOverride.alt, 3);
    notasVoicing = [notaBajo, ...notasTeoricas.map((n) => ({ ...n }))];
  } else {
    notasVoicing = notasTeoricas.map((n) => ({ ...n }));
    // Rotar por inversión subiendo octava a las notas rotadas
    for (let i = 0; i < invReal; i++) {
      const primera = notasVoicing.shift();
      notasVoicing.push({
        ...primera,
        octava: primera.octava + 1,
        midi: primera.midi + 12,
        vexKey: `${LETRAS_DIATONICAS[primera.letra].toLowerCase()}${sufijoAltVex(primera.alt)}/${primera.octava + 1}`,
      });
    }
    // Bajar todo el acorde por octavas para que el bajo quede bien definido (octava 3) sin abrir huecos artificiales
    while (notasVoicing[0].midi >= 60) {
      notasVoicing = notasVoicing.map((n) => ({
        ...n,
        octava: n.octava - 1,
        midi: n.midi - 12,
        vexKey: `${LETRAS_DIATONICAS[n.letra].toLowerCase()}${sufijoAltVex(n.alt)}/${n.octava - 1}`,
      }));
    }
    // Mantener voces superiores estrictamente ascendentes y compactas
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
  const simboloBase = `${fundamental.labelEs}${tipo.sufijo}`;
  const simboloConBajo =
    bajoOverride || invReal > 0 ? `${simboloBase}/${bajo.nombreEs}` : simboloBase;
  const nombreCompleto = `${fundamental.labelEs} ${tipo.nombre}${
    bajoOverride ? ` sobre ${bajo.nombreEs}` : invReal > 0 ? ` (${invInfo.nombre})` : ''
  }`;

  const pitchClasses = Array.from(new Set(notasTeoricas.map((n) => n.pc)));

  return {
    fundamental,
    tipoId: tipo.id,
    tipo,
    inversion: invReal,
    inversionInfo: invInfo,
    bajoPc: bajo.pc,
    bajoNombre: bajo.nombreEs,
    bajoOverride,
    simboloBase,
    simbolo: simboloConBajo,
    nombreCompleto,
    notasTeoricas,
    notasVoicing,
    midis: notasVoicing.map((n) => n.midi),
    pitchClasses,
    explicacion: explicarAcorde({ fundamental, tipo, notasTeoricas, inversion: invReal, invInfo, bajoOverride, bajo }),
  };
}

export function explicarAcorde({ fundamental, tipo, notasTeoricas, inversion, invInfo, bajoOverride, bajo }) {
  const formula = tipo.intervalos.map((i) => i.etiqueta).join(' – ');
  const notasTxt = notasTeoricas.map((n) => `${n.nombreEs} (${n.intervalo})`).join(' · ');
  const semisTxt = tipo.intervalos.map((i) => i.semis).join(' – ');
  const lineas = [
    `Notas: ${notasTxt}.`,
    `Estructura interválica: ${formula} (semitonos desde ${fundamental.labelEs}: ${semisTxt}).`,
    `Sonoridad: ${tipo.color}.`,
    `Uso habitual: ${tipo.funcionTipica}.`,
    `Escala asociada: ${tipo.escala}.`,
  ];
  if (bajoOverride) {
    lineas.push(`Acorde híbrido/barra: el bajo real es ${bajo.nombreEs}, distinto de la fundamental.`);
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
  submodo = 'reconocer', // 'reconocer' | 'construir'
  permitirInversiones = false,
  acordeForzado = null,
}) {
  let acorde;
  if (acordeForzado) {
    acorde = acordeForzado;
  } else {
    const pool = tiposDisponiblesParaNivel(nivel);
    // Priorizar ligeramente las especies propias del nivel actual para que se note el progreso
    const propios = pool.filter((t) => t.nivelMin === nivel);
    const tipoElegido = propios.length > 0 && Math.random() < 0.68 ? azar(propios) : azar(pool);

    const fundPool =
      nivel === 1
        ? FUNDAMENTALES.filter((f) => f.alt === 0 || (Math.random() < 0.3 && f.labelEs.includes('♭')))
        : FUNDAMENTALES;
    const fundamental = azar(fundPool.length > 0 ? fundPool : FUNDAMENTALES);

    let inv = 0;
    let bajoOverride = null;
    if (nivel === 5 && permitirInversiones && Math.random() < 0.2 && tipoElegido.id === 'maj') {
      // Acorde híbrido IV/V (ej. F/G) muy típico en pop/jazz moderno
      bajoOverride = construirNotaPorIntervalo(fundamental, 1, 2, 3);
    } else if (permitirInversiones) {
      const maxInv = tipoElegido.nivelMin === 1 ? 2 : Math.min(2, tipoElegido.intervalos.length - 1);
      inv = Math.floor(Math.random() * (maxInv + 1));
    }

    acorde = construirAcorde(fundamental, tipoElegido.id, inv, bajoOverride);
  }

  // Construir 4 opciones inteligentes (especie correcta + 3 distractores plausibles del mismo nivel)
  const poolNivel = tiposDisponiblesParaNivel(Math.max(nivel, acorde.tipo.nivelMin));
  const candidatos = poolNivel.filter((t) => t.id !== acorde.tipoId);
  // Dar preferencia a distractores con el mismo número de notas
  const mismaAridad = candidatos.filter((t) => t.intervalos.length === acorde.tipo.intervalos.length);
  const otros = candidatos.filter((t) => t.intervalos.length !== acorde.tipo.intervalos.length);
  const distractores = [...mezclar(mismaAridad), ...mezclar(otros)].slice(0, 3);

  const opcionesEspecie = mezclar([acorde.tipo, ...distractores]).map((t) => ({
    id: t.id,
    etiqueta: t.nombre,
    subetiqueta: `${acorde.fundamental.labelEs}${t.sufijo}`,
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

// Evaluador de construcción de acorde sobre el teclado interactivo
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

// --------- ÁREA 2: PROGRESIONES ARMÓNICAS, ANÁLISIS Y MODULACIONES ---------

function construirPasoDesdeTonalidad(tonalidad, { grado, altGrado = 0, tipoId, romano, funcion, rol, esPivote = false, nuevaTonNombre = null, etiquetaCadencia = null }) {
  const escalaSemis = tonalidad.modo === 'menor' ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
  const gMod = ((grado % 7) + 7) % 7;
  const semisBase = escalaSemis[gMod] + altGrado;
  const fundamental = construirNotaPorIntervalo(tonalidad.fundamental, gMod, semisBase, 4);
  const acorde = construirAcorde(fundamental, tipoId, 0);

  return {
    romano,
    funcion, // 'T' | 'SD' | 'D' | 'SEC' | 'SUB' | 'INT' | 'MOD'
    rol,
    tonalidadNombre: tonalidad.nombre,
    esPivote,
    nuevaTonNombre,
    etiquetaCadencia,
    acorde,
  };
}

// Conducción de voces suave entre acordes sucesivos (mantiene bajo en C3–B3 y voces superiores cercanas)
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
  const gMap = {
    7: 4, // Dominante (+7 semis = 5ª justa)
    5: 3, // Subdominante (+5 semis = 4ª justa)
    9: 5, // Relativo menor (+9 semis = 6ª mayor)
    3: 2, // Relativo mayor (+3 semis = 3ª menor)
    2: 1, // +1 tono
    1: 0, // +1 semitono (se ajusta con alt)
  };
  const g = gMap[semitonosShift] ?? 0;
  const nuevaFund = construirNotaPorIntervalo(tonalidad.fundamental, g, semitonosShift, 4);
  // Buscar coincidencia limpia en TONALIDADES_ARMONIA si existe
  const encontrada = TONALIDADES_ARMONIA.find(
    (t) => mod12(construirNotaDesdeSpelling(t.fundamental.letra, t.fundamental.alt, 4).pc) === nuevaFund.pc && t.modo === modoDestino,
  );
  if (encontrada) return encontrada;
  return {
    id: `${nuevaFund.nombreEn}_${modoDestino}`,
    fundamental: { letra: nuevaFund.letra, alt: nuevaFund.alt, labelEs: nuevaFund.nombreEs, labelEn: nuevaFund.nombreEn },
    modo: modoDestino,
    vexKey: 'C',
    nombre: `${nuevaFund.nombreEs} ${modoDestino === 'mayor' ? 'Mayor' : 'menor'}`,
  };
}

// Plantillas funcionales paramétricas que generan progresiones ilimitadas según tonalidad
const PLANTILLAS_PROGRESION = [
  // NIVEL 1: Tríadas diatónicas y cadencias esenciales
  {
    id: 'cad_autentica',
    nivel: 1,
    modo: 'mayor',
    nombre: 'Cadencia auténtica (I – IV – V – I)',
    cadencia: 'Auténtica perfecta (V → I)',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Tónica: reposo inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'maj', romano: 'IV', funcion: 'SD', rol: 'Subdominante: aleja del centro tonal' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: 'maj', romano: 'V', funcion: 'D', rol: 'Dominante: genera tensión hacia la tónica' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Tónica: resolución final' }),
    ],
  },
  {
    id: 'cad_plagal',
    nivel: 1,
    modo: 'mayor',
    nombre: 'Cadencia plagal (I – IV – I)',
    cadencia: 'Plagal o de «Amén» (IV → I)',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Tónica inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'maj', romano: 'IV', funcion: 'SD', rol: 'Subdominante: color cálido sin sensible' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Resolución plagal suave' }),
    ],
  },
  {
    id: 'cad_rota',
    nivel: 1,
    modo: 'mayor',
    nombre: 'Cadencia rota (I – IV – V – vi)',
    cadencia: 'Rota o engañosa (V → vi)',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Tónica inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'maj', romano: 'IV', funcion: 'SD', rol: 'Subdominante preparatoria' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: 'maj', romano: 'V', funcion: 'D', rol: 'Dominante que promete resolver en I' }),
      construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: 'min', romano: 'vi', funcion: 'T', rol: 'Sustituto menor de tónica: resolución sorpresa' }),
    ],
  },
  {
    id: 'pop_4',
    nivel: 1,
    modo: 'mayor',
    nombre: 'Progresión pop (I – V – vi – IV)',
    cadencia: 'Circular abierta (IV → I al repetir)',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Tónica estable' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: 'maj', romano: 'V', funcion: 'D', rol: 'Dominante que enlaza hacia el relativo' }),
      construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: 'min', romano: 'vi', funcion: 'T', rol: 'Relativo menor: contraste emotivo' }),
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'maj', romano: 'IV', funcion: 'SD', rol: 'Subdominante de retorno suave' }),
    ],
  },
  {
    id: 'semicadencia_n1',
    nivel: 1,
    modo: 'mayor',
    nombre: 'Semicadencia (I – ii – V)',
    cadencia: 'Semicadencia en la dominante (suspensión)',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj', romano: 'I', funcion: 'T', rol: 'Tónica de partida' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'min', romano: 'ii', funcion: 'SD', rol: 'Subdominante menor que impulsa al V' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: 'maj', romano: 'V', funcion: 'D', rol: 'Dominante abierta sin resolver' }),
    ],
  },

  // NIVEL 2: Séptimas, giros diatónicos clásicos y modo menor
  {
    id: 'fifties',
    nivel: 2,
    modo: 'mayor',
    nombre: 'Clásica I – vi – IV – V7',
    cadencia: 'Auténtica hacia la repetición',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica con color de 7ª mayor' }),
      construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: 'm7', romano: 'vi7', funcion: 'T', rol: 'Relativo menor con 7ª menor' }),
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'maj7', romano: 'IVmaj7', funcion: 'SD', rol: 'Subdominante cálida' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante con tritono resolutivo' }),
    ],
  },
  {
    id: 'diatonica_ii_v_i',
    nivel: 2,
    modo: 'mayor',
    nombre: 'Cadencia II–V–I diatónica (I – ii7 – V7 – I)',
    cadencia: 'Auténtica perfecta con séptimas',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm7', romano: 'ii7', funcion: 'SD', rol: 'Subdominante por movimiento de 5ª' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante séptima con sensible' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Resolución completa en tónica' }),
    ],
  },
  {
    id: 'menor_autentica',
    nivel: 2,
    modo: 'menor',
    nombre: 'Cadencia menor armónica (i – iv – V7 – i)',
    cadencia: 'Auténtica en modo menor',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'min', romano: 'i', funcion: 'T', rol: 'Tónica menor' }),
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'min', romano: 'iv', funcion: 'SD', rol: 'Subdominante menor' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante mayorizada por la sensible artificial' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'min', romano: 'i', funcion: 'T', rol: 'Resolución en tónica menor' }),
    ],
  },
  {
    id: 'andaluza',
    nivel: 2,
    modo: 'menor',
    nombre: 'Cadencia andaluza (i – ♭VII – ♭VI – V7)',
    cadencia: 'Cadencia frigia hacia dominante',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'min', romano: 'i', funcion: 'T', rol: 'Tónica menor inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 6, tipoId: 'maj', romano: '♭VII', funcion: 'SD', rol: 'Subtónica descendente por grado conjunto' }),
      construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: 'maj', romano: '♭VI', funcion: 'SD', rol: 'Puente frigio hacia la dominante' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante frigia característica' }),
    ],
  },
  {
    id: 'menor_ii_v_i',
    nivel: 2,
    modo: 'menor',
    nombre: 'Enlace ii° – V7 – i en menor',
    cadencia: 'Auténtica menor',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'min', romano: 'i', funcion: 'T', rol: 'Tónica menor' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'dim', romano: 'ii°', funcion: 'SD', rol: 'Subdominante disminuida propia del menor' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante séptima' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'min', romano: 'i', funcion: 'T', rol: 'Reposo menor final' }),
    ],
  },

  // NIVEL 3: Dominantes secundarias y cromatismos de paso
  {
    id: 'sec_dom_v_de_v',
    nivel: 3,
    modo: 'mayor',
    nombre: 'Dominante de la dominante (I – V7/V – V7 – I)',
    cadencia: 'Auténtica reforzada con dominante secundaria',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: '7', romano: 'V7/V', funcion: 'SEC', rol: 'Dominante secundaria: altera el IV grado (+½ tono) para apuntar al V' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante principal' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Resolución en I' }),
    ],
  },
  {
    id: 'sec_dom_v_de_ii',
    nivel: 3,
    modo: 'mayor',
    nombre: 'Dominante secundaria al ii (I – V7/ii – ii7 – V7)',
    cadencia: 'Cadena de dominantes sobre ii–V',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica de partida' }),
      construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: '7', romano: 'V7/ii', funcion: 'SEC', rol: 'Dominante secundaria que resuelve por quinta al ii7' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm7', romano: 'ii7', funcion: 'SD', rol: 'Subdominante alcanzada como tónica breve' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante principal hacia I' }),
    ],
  },
  {
    id: 'sec_dom_v_de_iv',
    nivel: 3,
    modo: 'mayor',
    nombre: 'Tonicización del IV (I – V7/IV – IVmaj7 – V7)',
    cadencia: 'Tonicización hacia subdominante',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: '7', romano: 'V7/IV', funcion: 'SEC', rol: 'Añade la 7ª menor al I para transformarlo en dominante de IV' }),
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'maj7', romano: 'IVmaj7', funcion: 'SD', rol: 'Subdominante alcanzada con fuerte empuje' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante principal' }),
    ],
  },
  {
    id: 'dim_paso',
    nivel: 3,
    modo: 'mayor',
    nombre: 'Disminuido de paso (I – ♯i°7 – ii7 – V7)',
    cadencia: 'Enlace cromático ascendente en el bajo',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, altGrado: 1, tipoId: 'dim7', romano: '♯i°7', funcion: 'SEC', rol: 'Disminuido de paso: funciona como vii°7/ii con bajo cromático' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm7', romano: 'ii7', funcion: 'SD', rol: 'Subdominante' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7', romano: 'V7', funcion: 'D', rol: 'Dominante' }),
    ],
  },

  // NIVEL 4: Jazz, sustituciones y préstamo modal
  {
    id: 'jazz_turnaround',
    nivel: 4,
    modo: 'mayor',
    nombre: 'Turnaround jazz (Imaj9 – vi7 – ii9 – V13)',
    cadencia: 'Turnaround circular estándar',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj9', romano: 'Imaj9', funcion: 'T', rol: 'Tónica extendida con novena' }),
      construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: 'm7', romano: 'vi7', funcion: 'T', rol: 'Relativo menor de enlace' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm9', romano: 'ii9', funcion: 'SD', rol: 'Subdominante jazz con 9ª' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '13', romano: 'V13', funcion: 'D', rol: 'Dominante de 13ª clásica de swing' }),
    ],
  },
  {
    id: 'jazz_ii_v_i_menor',
    nivel: 4,
    modo: 'menor',
    nombre: 'II–V–I menor jazz (iiø7 – V7♭9 – im9)',
    cadencia: 'Cadencia menor jazz',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm7b5', romano: 'iiø7', funcion: 'SD', rol: 'Semidisminuido característico del modo menor' }),
      construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7b9', romano: 'V7♭9', funcion: 'D', rol: 'Dominante con ♭9 (tensión dramática hacia menor)' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'm9', romano: 'im9', funcion: 'T', rol: 'Tónica menor extendida' }),
    ],
  },
  {
    id: 'tritono',
    nivel: 4,
    modo: 'mayor',
    nombre: 'Sustitución tritonal (ii9 – ♭II7♯11 – Imaj9)',
    cadencia: 'Resolución cromática descendente (♭II7 → I)',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm9', romano: 'ii9', funcion: 'SD', rol: 'Subdominante habitual' }),
      construirPasoDesdeTonalidad(ton, { grado: 1, altGrado: -1, tipoId: '7sharp11', romano: '♭II7♯11', funcion: 'SUB', rol: 'Sustituto tritonal del V7: comparte exactamente el mismo tritono (3ª y 7ª invertidas)' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj9', romano: 'Imaj9', funcion: 'T', rol: 'Resolución suave por semitono descendente en el bajo' }),
    ],
  },
  {
    id: 'backdoor',
    nivel: 4,
    modo: 'mayor',
    nombre: 'Cadencia puerta trasera (Imaj7 – iv7 – ♭VII7 – Imaj7)',
    cadencia: 'Backdoor cadence (♭VII7 → I)',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica inicial' }),
      construirPasoDesdeTonalidad(ton, { grado: 3, tipoId: 'm7', romano: 'iv7', funcion: 'INT', rol: 'Intercambio modal: préstamo del iv grado del modo menor' }),
      construirPasoDesdeTonalidad(ton, { grado: 6, altGrado: -1, tipoId: '9', romano: '♭VII9', funcion: 'INT', rol: 'Dominante de puerta trasera tomada de la menor natural' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Regreso elegante a I desde un tono abajo' }),
    ],
  },
  {
    id: 'prestamo_menor',
    nivel: 4,
    modo: 'mayor',
    nombre: 'Intercambio modal (I – ♭VI – ♭VII – I)',
    cadencia: 'Épica por préstamo eólico',
    construir: (ton) => [
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'Imaj7', funcion: 'T', rol: 'Tónica mayor luminosa' }),
      construirPasoDesdeTonalidad(ton, { grado: 5, altGrado: -1, tipoId: 'maj7', romano: '♭VImaj7', funcion: 'INT', rol: 'Acorde prestado del modo paralelo menor (color cinematográfico)' }),
      construirPasoDesdeTonalidad(ton, { grado: 6, altGrado: -1, tipoId: '7', romano: '♭VII7', funcion: 'INT', rol: 'Subtónica prestada que empuja con amplitud hacia I' }),
      construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: '69', romano: 'I6/9', funcion: 'T', rol: 'Resolución amplia y luminosa' }),
    ],
  },

  // NIVEL 5: Modulaciones reales, acordes alterados y armonía avanzada
  {
    id: 'mod_dominante',
    nivel: 5,
    modo: 'mayor',
    nombre: 'Modulación a la dominante (I → V)',
    cadencia: 'Modulación por acorde pivote',
    construir: (ton) => {
      const destino = obtenerTonalidadRelativa(ton, 7, 'mayor');
      return [
        construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'I', funcion: 'T', rol: `Tónica original (${ton.nombre})` }),
        construirPasoDesdeTonalidad(ton, { grado: 5, tipoId: 'm7', romano: 'vi = ii (piv.)', funcion: 'MOD', esPivote: true, rol: `Acorde pivote: funciona como vi en ${ton.nombre} y se reinterpreta como ii en ${destino.nombre}` }),
        construirPasoDesdeTonalidad(destino, { grado: 4, tipoId: '7alt', romano: 'V7alt (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Dominante alterada que confirma la nueva tonalidad (${destino.nombre})` }),
        construirPasoDesdeTonalidad(destino, { grado: 0, tipoId: 'maj9', romano: 'I (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Nueva tónica establecida: ${destino.nombre}` }),
      ];
    },
  },
  {
    id: 'mod_relativo',
    nivel: 5,
    modo: 'mayor',
    nombre: 'Modulación al relativo menor (I → vi)',
    cadencia: 'Modulación diatónica hacia el relativo',
    construir: (ton) => {
      const destino = obtenerTonalidadRelativa(ton, 9, 'menor');
      return [
        construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'I', funcion: 'T', rol: `Tónica mayor original (${ton.nombre})` }),
        construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm7', romano: 'ii = iv (piv.)', funcion: 'MOD', esPivote: true, rol: `Acorde pivote: ii en ${ton.nombre} equivale a iv en ${destino.nombre}` }),
        construirPasoDesdeTonalidad(destino, { grado: 4, tipoId: '7b9', romano: 'V7♭9 (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Introduce la sensible del relativo menor (${destino.nombre})` }),
        construirPasoDesdeTonalidad(destino, { grado: 0, tipoId: 'm9', romano: 'i (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Nueva tónica menor confirmada: ${destino.nombre}` }),
      ];
    },
  },
  {
    id: 'mod_subdominante',
    nivel: 5,
    modo: 'mayor',
    nombre: 'Modulación a la subdominante (I → IV)',
    cadencia: 'Modulación preparando el IV como nueva tónica',
    construir: (ton) => {
      const destino = obtenerTonalidadRelativa(ton, 5, 'mayor');
      return [
        construirPasoDesdeTonalidad(ton, { grado: 0, tipoId: 'maj7', romano: 'I', funcion: 'T', rol: `Tónica original (${ton.nombre})` }),
        construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: 'm7', romano: 'v = ii (piv.)', funcion: 'MOD', esPivote: true, rol: `Suaviza la dominante convirtiéndola en ii de ${destino.nombre}` }),
        construirPasoDesdeTonalidad(destino, { grado: 4, tipoId: '13b9', romano: 'V13♭9 (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Dominante extendida hacia la nueva tónica (${destino.nombre})` }),
        construirPasoDesdeTonalidad(destino, { grado: 0, tipoId: 'maj9sharp11', romano: 'I (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Resolución amplia en ${destino.nombre}` }),
      ];
    },
  },
  {
    id: 'mod_cromatica',
    nivel: 5,
    modo: 'mayor',
    nombre: 'Modulación cromática (+½ tono)',
    cadencia: 'Salto cromático directo ascendente',
    construir: (ton) => {
      const destino = obtenerTonalidadRelativa(ton, 1, 'mayor');
      return [
        construirPasoDesdeTonalidad(ton, { grado: 1, tipoId: 'm9', romano: 'ii9', funcion: 'SD', rol: `Subdominante en ${ton.nombre}` }),
        construirPasoDesdeTonalidad(ton, { grado: 4, tipoId: '7alt', romano: 'V7alt', funcion: 'D', rol: `Dominante alterada en ${ton.nombre}` }),
        construirPasoDesdeTonalidad(destino, { grado: 4, tipoId: '7sharp9b5', romano: 'V7alt (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Desplazamiento cromático ascendente directo hacia ${destino.nombre}` }),
        construirPasoDesdeTonalidad(destino, { grado: 0, tipoId: 'maj9', romano: 'I (nueva)', funcion: 'MOD', nuevaTonNombre: destino.nombre, rol: `Nueva tonalidad un semitono más alta (${destino.nombre})` }),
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

export function generarEjercicioProgresion({
  nivel = 1,
  submodo = 'reconocer', // 'reconocer' | 'analizar'
}) {
  const pool = PLANTILLAS_PROGRESION.filter((p) => p.nivel <= nivel);
  const propias = pool.filter((p) => p.nivel === nivel);
  const elegida = propias.length > 0 && Math.random() < 0.72 ? azar(propias) : azar(pool);

  const tonPool = TONALIDADES_ARMONIA.filter((t) => t.modo === elegida.modo);
  const tonalidad = azar(tonPool.length > 0 ? tonPool : TONALIDADES_ARMONIA);

  const pasosRaw = elegida.construir(tonalidad);
  const pasos = aplicarVoicingSuave(pasosRaw);

  // Tónica de referencia previa para situar el oído
  const tonicaRef = construirAcorde(tonalidad.fundamental, tonalidad.modo === 'menor' ? 'min' : 'maj', 0);

  // Opciones inteligentes para reconocer progresión
  const otras = pool.filter((p) => p.id !== elegida.id);
  const mismoModo = otras.filter((p) => p.modo === elegida.modo);
  const otroModo = otras.filter((p) => p.modo !== elegida.modo);
  const distractores = [...mezclar(mismoModo), ...mezclar(otroModo)].slice(0, 3);
  const opcionesProgresion = mezclar([elegida, ...distractores]).map((p) => ({
    id: p.id,
    etiqueta: p.nombre,
  }));

  // Para modo "analizar": elegir un acorde interesante (no siempre el primero!)
  let indiceObjetivo = 0;
  if (pasos.length > 1) {
    const preferidos = pasos
      .map((p, idx) => ({ p, idx }))
      .filter((x) => x.idx > 0 && ['SEC', 'SUB', 'INT', 'MOD', 'D', 'SD'].includes(x.p.funcion));
    indiceObjetivo = preferidos.length > 0 ? azar(preferidos).idx : 1 + Math.floor(Math.random() * (pasos.length - 1));
  }

  const pasoObj = pasos[indiceObjetivo];
  const funcionesPool = ['T', 'SD', 'D', 'SEC', 'SUB', 'INT', 'MOD'].filter((f) => {
    if (nivel <= 2) return ['T', 'SD', 'D'].includes(f);
    if (nivel === 3) return ['T', 'SD', 'D', 'SEC'].includes(f);
    if (nivel === 4) return ['T', 'SD', 'D', 'SEC', 'SUB', 'INT'].includes(f);
    return true;
  });
  const funcDistractores = mezclar(funcionesPool.filter((f) => f !== pasoObj.funcion)).slice(0, 3);
  const opcionesFuncion = mezclar([pasoObj.funcion, ...funcDistractores]).map((f) => ({
    id: f,
    etiqueta: ETIQUETAS_FUNCION[f],
  }));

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
