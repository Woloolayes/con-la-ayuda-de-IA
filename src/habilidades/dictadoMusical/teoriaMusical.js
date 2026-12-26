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

// Teoría musical, progresión pedagógica de dictado (7 niveles), valoración especial, compases ternarios y contrapunto a 2 voces

const EPS = 0.002;

export const NIVELES_DICTADO = [
  {
    nivel: 1,
    titulo: 'Nivel 1 · Básico',
    etiquetaCorta: '1 voz · Básico',
    resumen: 'Do M y La m · Ámbito de 5.ª · Blancas, negras, corcheas · 2/4, 3/4, 4/4',
    dosVoces: false,
    compasesPorDefecto: 4,
    compasesPermitidos: ['2/4', '3/4', '4/4'],
    tonalidadIds: ['do_mayor', 'la_menor'],
    figurasPermitidas: ['h', 'q', '8'],
  },
  {
    nivel: 2,
    titulo: 'Nivel 2 · Elemental y 6/8',
    etiquetaCorta: '1 voz · Subdiv. ternaria',
    resumen: 'Hasta 2 alt. · Puntillos, síncopas y subdivisión ternaria · 6/8',
    dosVoces: false,
    compasesPorDefecto: 8,
    compasesPermitidos: ['6/8', '2/4', '3/4', '4/4'],
    tonalidadIds: [
      'do_mayor',
      'la_menor',
      'sol_mayor',
      'mi_menor',
      'fa_mayor',
      're_menor',
      're_mayor',
      'si_menor',
      'sib_mayor',
      'sol_menor',
    ],
    figurasPermitidas: ['h', 'hd', 'q', 'qd', '8'],
  },
  {
    nivel: 3,
    titulo: 'Nivel 3 · Semicorcheas y Tresillos',
    etiquetaCorta: '1 voz · 16 y tresillo',
    resumen: 'Semicorchea, corchea con puntillo, tresillo de corcheas y 6/8 · 9/8',
    dosVoces: false,
    compasesPorDefecto: 8,
    compasesPermitidos: ['2/4', '3/4', '4/4', '6/8', '9/8'],
    tonalidadIds: [
      'do_mayor',
      'la_menor',
      'sol_mayor',
      'mi_menor',
      'fa_mayor',
      're_menor',
      're_mayor',
      'sib_mayor',
      'la_mayor',
      'mib_mayor',
    ],
    figurasPermitidas: ['h', 'hd', 'q', 'qd', '8d', '8', '16', 't3_8'],
  },
  {
    nivel: 4,
    titulo: 'Nivel 4 · Valoración Especial',
    etiquetaCorta: '1 voz · 3, 5 y 6',
    resumen: 'Tresillo, cinquillo, seisillo, cromatismos, sensibles sec. y 6/8 · 9/8 · 12/8',
    dosVoces: false,
    compasesPorDefecto: 8,
    compasesPermitidos: ['2/4', '3/4', '4/4', '6/8', '9/8', '12/8'],
    tonalidadIds: [
      'la_mayor',
      'fas_menor',
      'mib_mayor',
      'do_menor',
      'mi_mayor',
      'lab_mayor',
      're_mayor',
      'sib_mayor',
      'sol_menor',
      'do_mayor',
    ],
    figurasPermitidas: ['h', 'hd', 'q', 'qd', '8d', '8', '16', 't3_8', 't5_16', 't6_16'],
  },
  {
    nivel: 5,
    titulo: 'Nivel 5 · 2 Voces Inicial',
    etiquetaCorta: '2 voces · Inicial',
    resumen: 'Doble pentagrama (Sol y Fa) · 3.ªs y 6.ªs paralelas y mov. contrario',
    dosVoces: true,
    compasesPorDefecto: 8,
    compasesPermitidos: ['2/4', '3/4', '4/4'],
    tonalidadIds: ['do_mayor', 'la_menor', 'sol_mayor', 'fa_mayor', 're_mayor', 'sib_mayor'],
    figurasPermitidas: ['h', 'hd', 'q', '8'],
  },
  {
    nivel: 6,
    titulo: 'Nivel 6 · 2 Voces Ternario',
    etiquetaCorta: '2 voces · 6/8, 9/8 y 16',
    resumen: 'Subdivisión ternaria (6/8, 9/8), semicorcheas, puntillos y tresillos',
    dosVoces: true,
    compasesPorDefecto: 8,
    compasesPermitidos: ['6/8', '9/8', '2/4', '3/4', '4/4'],
    tonalidadIds: [
      'do_mayor',
      'la_menor',
      'sol_mayor',
      'mi_menor',
      'fa_mayor',
      're_menor',
      're_mayor',
      'sib_mayor',
    ],
    figurasPermitidas: ['h', 'hd', 'q', 'qd', '8d', '8', '16', 't3_8'],
  },
  {
    nivel: 7,
    titulo: 'Nivel 7 · Avanzado (2 Voces)',
    etiquetaCorta: '2 voces · Avanzado',
    resumen: 'Contrapunto independiente · Cinquillos, seisillos, retardos y 6/8 · 9/8 · 12/8',
    dosVoces: true,
    compasesPorDefecto: 8,
    compasesPermitidos: ['2/4', '3/4', '4/4', '6/8', '9/8', '12/8'],
    tonalidadIds: [
      'do_mayor',
      'la_menor',
      'sol_mayor',
      'mi_menor',
      'fa_mayor',
      're_menor',
      're_mayor',
      'sib_mayor',
      'la_mayor',
      'mib_mayor',
    ],
    figurasPermitidas: ['h', 'hd', 'q', 'qd', '8d', '8', '16', 't3_8', 't5_16', 't6_16'],
  },
];

export const COMPASES_INFO = {
  '2/4': { texto: '2/4', num: 2, den: 4, negrasPorCompas: 2, pulsosPorCompas: 2, negrasPorPulso: 1, ternario: false },
  '3/4': { texto: '3/4', num: 3, den: 4, negrasPorCompas: 3, pulsosPorCompas: 3, negrasPorPulso: 1, ternario: false },
  '4/4': { texto: '4/4', num: 4, den: 4, negrasPorCompas: 4, pulsosPorCompas: 4, negrasPorPulso: 1, ternario: false },
  '6/8': { texto: '6/8', num: 6, den: 8, negrasPorCompas: 3, pulsosPorCompas: 2, negrasPorPulso: 1.5, ternario: true },
  '9/8': { texto: '9/8', num: 9, den: 8, negrasPorCompas: 4.5, pulsosPorCompas: 3, negrasPorPulso: 1.5, ternario: true },
  '12/8': { texto: '12/8', num: 12, den: 8, negrasPorCompas: 6, pulsosPorCompas: 4, negrasPorPulso: 1.5, ternario: true },
};

export const FIGURAS_VEX = {
  w: { id: 'w', baseDur: 'w', puntillo: false, negras: 4, nombre: 'Redonda', nombreCorto: 'Red.', simbolo: '𝅝', tuplet: null },
  hd: { id: 'hd', baseDur: 'h', puntillo: true, negras: 3, nombre: 'Blanca punt.', nombreCorto: 'Bl.·', simbolo: '𝅗𝅥.', tuplet: null },
  h: { id: 'h', baseDur: 'h', puntillo: false, negras: 2, nombre: 'Blanca', nombreCorto: 'Bl.', simbolo: '𝅗𝅥', tuplet: null },
  qd: { id: 'qd', baseDur: 'q', puntillo: true, negras: 1.5, nombre: 'Negra punt.', nombreCorto: 'Neg.·', simbolo: '𝅘𝅥.', tuplet: null },
  q: { id: 'q', baseDur: 'q', puntillo: false, negras: 1, nombre: 'Negra', nombreCorto: 'Neg.', simbolo: '𝅘𝅥', tuplet: null },
  '8d': { id: '8d', baseDur: '8', puntillo: true, negras: 0.75, nombre: 'Corchea punt.', nombreCorto: 'Cor.·', simbolo: '𝅘𝅥𝅮.', tuplet: null },
  '8': { id: '8', baseDur: '8', puntillo: false, negras: 0.5, nombre: 'Corchea', nombreCorto: 'Cor.', simbolo: '𝅘𝅥𝅮', tuplet: null },
  '16': { id: '16', baseDur: '16', puntillo: false, negras: 0.25, nombre: 'Semicorchea', nombreCorto: 'Semi.', simbolo: '𝅘𝅥𝅯', tuplet: null },
  t3_8: {
    id: 't3_8',
    baseDur: '8',
    puntillo: false,
    negras: 1 / 3,
    nombre: 'Tresillo (3)',
    nombreCorto: 'Tres.',
    simbolo: '³𝅘𝅥𝅮',
    tuplet: { numNotes: 3, notesOccupied: 2, label: '3' },
  },
  t5_16: {
    id: 't5_16',
    baseDur: '16',
    puntillo: false,
    negras: 1 / 5,
    nombre: 'Cinquillo (5)',
    nombreCorto: 'Cinq.',
    simbolo: '⁵𝅘𝅥𝅯',
    tuplet: { numNotes: 5, notesOccupied: 4, label: '5' },
  },
  t6_16: {
    id: 't6_16',
    baseDur: '16',
    puntillo: false,
    negras: 1 / 6,
    nombre: 'Seisillo (6)',
    nombreCorto: 'Seis.',
    simbolo: '⁶𝅘𝅥𝅯',
    tuplet: { numNotes: 6, notesOccupied: 4, label: '6' },
  },
};

export const LISTA_FIGURAS_EDITOR = [
  FIGURAS_VEX.w,
  FIGURAS_VEX.hd,
  FIGURAS_VEX.h,
  FIGURAS_VEX.qd,
  FIGURAS_VEX.q,
  FIGURAS_VEX['8d'],
  FIGURAS_VEX['8'],
  FIGURAS_VEX['16'],
  FIGURAS_VEX.t3_8,
  FIGURAS_VEX.t5_16,
  FIGURAS_VEX.t6_16,
];

const LETRAS_DIATONICAS = ['c', 'd', 'e', 'f', 'g', 'a', 'b'];
const NOMBRES_ESP = { c: 'Do', d: 'Re', e: 'Mi', f: 'Fa', g: 'Sol', a: 'La', b: 'Si' };
const PCS_NATURALES = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const ORDEN_SOSTENIDOS = ['f', 'c', 'g', 'd', 'a', 'e', 'b'];
const ORDEN_BEMOLES = ['b', 'e', 'a', 'd', 'g', 'c', 'f'];

export const TONALIDADES = [
  { id: 'do_mayor', nombre: 'Do Mayor', vexKey: 'C', modo: 'mayor', altCount: 0, tonicaLetter: 'c', tonicaPc: 0, refOctava: 4 },
  { id: 'la_menor', nombre: 'La menor', vexKey: 'Am', modo: 'menor', altCount: 0, tonicaLetter: 'a', tonicaPc: 9, refOctava: 4 },
  { id: 'sol_mayor', nombre: 'Sol Mayor (1♯)', vexKey: 'G', modo: 'mayor', altCount: 1, tonicaLetter: 'g', tonicaPc: 7, refOctava: 4 },
  { id: 'mi_menor', nombre: 'Mi menor (1♯)', vexKey: 'Em', modo: 'menor', altCount: 1, tonicaLetter: 'e', tonicaPc: 4, refOctava: 4 },
  { id: 'fa_mayor', nombre: 'Fa Mayor (1♭)', vexKey: 'F', modo: 'mayor', altCount: -1, tonicaLetter: 'f', tonicaPc: 5, refOctava: 4 },
  { id: 're_menor', nombre: 'Re menor (1♭)', vexKey: 'Dm', modo: 'menor', altCount: -1, tonicaLetter: 'd', tonicaPc: 2, refOctava: 4 },
  { id: 're_mayor', nombre: 'Re Mayor (2♯)', vexKey: 'D', modo: 'mayor', altCount: 2, tonicaLetter: 'd', tonicaPc: 2, refOctava: 4 },
  { id: 'si_menor', nombre: 'Si menor (2♯)', vexKey: 'Bm', modo: 'menor', altCount: 2, tonicaLetter: 'b', tonicaPc: 11, refOctava: 4 },
  { id: 'sib_mayor', nombre: 'Si♭ Mayor (2♭)', vexKey: 'Bb', modo: 'mayor', altCount: -2, tonicaLetter: 'b', tonicaPc: 10, refOctava: 4 },
  { id: 'sol_menor', nombre: 'Sol menor (2♭)', vexKey: 'Gm', modo: 'menor', altCount: -2, tonicaLetter: 'g', tonicaPc: 7, refOctava: 4 },
  { id: 'la_mayor', nombre: 'La Mayor (3♯)', vexKey: 'A', modo: 'mayor', altCount: 3, tonicaLetter: 'a', tonicaPc: 9, refOctava: 4 },
  { id: 'fas_menor', nombre: 'Fa♯ menor (3♯)', vexKey: 'F#m', modo: 'menor', altCount: 3, tonicaLetter: 'f', tonicaPc: 6, refOctava: 4 },
  { id: 'mib_mayor', nombre: 'Mi♭ Mayor (3♭)', vexKey: 'Eb', modo: 'mayor', altCount: -3, tonicaLetter: 'e', tonicaPc: 3, refOctava: 4 },
  { id: 'do_menor', nombre: 'Do menor (3♭)', vexKey: 'Cm', modo: 'menor', altCount: -3, tonicaLetter: 'c', tonicaPc: 0, refOctava: 4 },
  { id: 'mi_mayor', nombre: 'Mi Mayor (4♯)', vexKey: 'E', modo: 'mayor', altCount: 4, tonicaLetter: 'e', tonicaPc: 4, refOctava: 4 },
  { id: 'lab_mayor', nombre: 'La♭ Mayor (4♭)', vexKey: 'Ab', modo: 'mayor', altCount: -4, tonicaLetter: 'a', tonicaPc: 8, refOctava: 4 },
];

export function obtenerNivelInfo(nivel) {
  return NIVELES_DICTADO.find((n) => n.nivel === Number(nivel)) || NIVELES_DICTADO[0];
}

export function obtenerTonalidad(tonalidadId) {
  return TONALIDADES.find((t) => t.id === tonalidadId) || TONALIDADES[0];
}

export function obtenerMapaArmadura(tonalidad) {
  const mapa = { c: null, d: null, e: null, f: null, g: null, a: null, b: null };
  if (tonalidad.altCount > 0) {
    for (let i = 0; i < tonalidad.altCount; i++) {
      mapa[ORDEN_SOSTENIDOS[i]] = '#';
    }
  } else if (tonalidad.altCount < 0) {
    for (let i = 0; i < Math.abs(tonalidad.altCount); i++) {
      mapa[ORDEN_BEMOLES[i]] = 'b';
    }
  }
  return mapa;
}

function mod12(n) {
  return ((n % 12) + 12) % 12;
}

export function midiDesdeLetraYAlt(letter, octava, alt = null) {
  const base = PCS_NATURALES[letter];
  const offset = alt === '#' ? 1 : alt === '##' ? 2 : alt === 'b' ? -1 : alt === 'bb' ? -2 : 0;
  return (octava + 1) * 12 + base + offset;
}

export function nombreLegibleNota(letter, alt, octava) {
  const simbolo = alt === '#' ? '♯' : alt === 'b' ? '♭' : alt === 'n' ? '♮' : '';
  return `${NOMBRES_ESP[letter] || letter.toUpperCase()}${simbolo}${octava}`;
}

export function obtenerGradosEscala(tonalidad) {
  const mapaArm = obtenerMapaArmadura(tonalidad);
  const idxInicio = LETRAS_DIATONICAS.indexOf(tonalidad.tonicaLetter);
  const grados = [];
  for (let g = 0; g < 7; g++) {
    const letter = LETRAS_DIATONICAS[(idxInicio + g) % 7];
    const alt = mapaArm[letter];
    const pc = mod12(PCS_NATURALES[letter] + (alt === '#' ? 1 : alt === 'b' ? -1 : 0));
    grados.push({ grado: g, letter, alt, pc });
  }
  return grados;
}

export function construirNotaDesdeGrado(
  tonalidad,
  gradoAbsoluto,
  octavaTonica = 4,
  alteracionCromatica = 0,
) {
  const grados = obtenerGradosEscala(tonalidad);
  const tonicaBaseMidi = midiDesdeLetraYAlt(
    tonalidad.tonicaLetter,
    octavaTonica,
    obtenerMapaArmadura(tonalidad)[tonalidad.tonicaLetter],
  );

  const octRel = Math.floor(gradoAbsoluto / 7);
  const gradoMod = ((gradoAbsoluto % 7) + 7) % 7;
  const infoGrado = grados[gradoMod];

  const intervalosMayor = [0, 2, 4, 5, 7, 9, 11];
  const intervalosMenor = [0, 2, 3, 5, 7, 8, 10];
  const listaInt = tonalidad.modo === 'menor' ? intervalosMenor : intervalosMayor;

  const midiDiatonico = tonicaBaseMidi + octRel * 12 + listaInt[gradoMod];
  const midi = midiDiatonico + alteracionCromatica;

  const naturalBase = PCS_NATURALES[infoGrado.letter];
  const accNumDiat = infoGrado.alt === '#' ? 1 : infoGrado.alt === 'b' ? -1 : 0;
  const accNumTotal = accNumDiat + alteracionCromatica;
  const altReal =
    accNumTotal === 1 ? '#' : accNumTotal === -1 ? 'b' : accNumTotal === 2 ? '##' : accNumTotal === -2 ? 'bb' : null;
  const octavaReal = Math.round((midi - accNumTotal - naturalBase) / 12) - 1;

  return {
    midi,
    letter: infoGrado.letter,
    altReal,
    octava: octavaReal,
    nombreVex: `${infoGrado.letter}${altReal || ''}/${octavaReal}`,
    nombreLegible: nombreLegibleNota(infoGrado.letter, altReal, octavaReal),
  };
}

export function resolverNotaDesdePasoVex(pasoAbsoluto, tonalidad, modoAlt = 'auto') {
  const octava = Math.floor(pasoAbsoluto / 7);
  const idxLetra = ((pasoAbsoluto % 7) + 7) % 7;
  const letter = LETRAS_DIATONICAS[idxLetra];
  const mapaArm = obtenerMapaArmadura(tonalidad);

  let altReal = null;
  if (modoAlt === 'auto') {
    altReal = mapaArm[letter];
  } else if (modoAlt === '#') {
    altReal = '#';
  } else if (modoAlt === 'b') {
    altReal = 'b';
  } else if (modoAlt === 'n') {
    altReal = null;
  }

  const midi = midiDesdeLetraYAlt(letter, octava, altReal);
  return {
    midi,
    letter,
    altReal,
    octava,
    nombreVex: `${letter}${altReal || ''}/${octava}`,
    nombreLegible: nombreLegibleNota(letter, altReal, octava),
  };
}

export function recalcularAlteracionesCompas(notas, tonalidad) {
  const mapaArm = obtenerMapaArmadura(tonalidad);
  const estadoCompas = new Map();

  return notas.map((n) => {
    const clave = `${n.letter}/${n.octava}`;
    const vigente = estadoCompas.has(clave) ? estadoCompas.get(clave) : mapaArm[n.letter];
    const deseada = n.altReal || null;

    let alteracionVisible = null;
    if (deseada !== vigente) {
      alteracionVisible = deseada === null ? 'n' : deseada;
      estadoCompas.set(clave, deseada);
    }
    return {
      ...n,
      alteracionVisible,
    };
  });
}

function elegir(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function repetir(figId, n) {
  return Array.from({ length: n }, () => figId);
}

// Convierte un patrón de figuras (donde un grupo como 't3_8' aparece una vez como macro o varias veces seguidas)
// en entradas individuales con metadatos de grupo de valoración especial (tuplet.id único)
function expandirPatronConTuplets(patron, compasIdx, voz) {
  const tokens = [];
  let seqGrupo = 0;
  let i = 0;
  while (i < patron.length) {
    const figId = patron[i];
    const fig = FIGURAS_VEX[figId];
    if (fig?.tuplet) {
      seqGrupo += 1;
      const gId = `t-c${compasIdx}-v${voz}-${seqGrupo}`;
      const num = fig.tuplet.numNotes;
      for (let k = 0; k < num; k++) {
        tokens.push({
          figId,
          tuplet: {
            id: gId,
            numNotes: fig.tuplet.numNotes,
            notesOccupied: fig.tuplet.notesOccupied,
            label: fig.tuplet.label,
          },
          indiceEnTuplet: k,
        });
      }
      // Si el patrón ya contenía los `num` tokens repetidos, saltar el resto
      let repetidos = 1;
      while (i + repetidos < patron.length && patron[i + repetidos] === figId && repetidos < num) {
        repetidos += 1;
      }
      i += repetidos;
    } else {
      tokens.push({ figId, tuplet: null, indiceEnTuplet: -1 });
      i += 1;
    }
  }
  return tokens;
}

// Bloques de 1 pulso simple (1 negra) según nivel
function obtenerPulsosSimples(nivel, soloBasico = false) {
  const basico = [['q'], ['8', '8']];
  if (soloBasico || nivel === 1 || nivel === 5) return basico;

  const conSemi = [
    ['16', '16', '16', '16'],
    ['8', '16', '16'],
    ['16', '16', '8'],
    ['8d', '16'],
  ];

  const tresillo = [repetir('t3_8', 3)];
  const avanzada = [repetir('t5_16', 5), repetir('t6_16', 6)];

  if (nivel === 2) return basico;
  if (nivel === 3 || nivel === 6) return [...basico, ...conSemi, ...tresillo];
  return [...basico, ...conSemi, ...tresillo, ...avanzada];
}

// Bloques de 1 pulso compuesto/ternario (1.5 negras = 3 corcheas) según nivel
function obtenerPulsosTernarios(nivel, soloBasico = false) {
  const basico = [
    ['8', '8', '8'],
    ['q', '8'],
    ['qd'],
    ['8', 'q'],
  ];
  if (soloBasico || nivel <= 2 || nivel === 5) return basico;

  const conSemi = [
    ['8', '16', '16', '8'],
    ['8d', '16', '8'],
    ['8', '8d', '16'],
    ['16', '16', '8', '8'],
    ['16', '16', '16', '16', '16', '16'],
  ];
  return [...basico, ...conSemi];
}

// Patrones rítmicos válidos para cada compás y nivel (suman exactamente negrasPorCompas)
function obtenerPatronesRitmicos(compasTexto, nivel, esFinal = false, soloBasico = false) {
  const info = COMPASES_INFO[compasTexto] || COMPASES_INFO['4/4'];

  // Compases finales y semicadencias claros y conclusivos
  if (esFinal) {
    if (compasTexto === '2/4') return [['h'], ['q', 'q']];
    if (compasTexto === '3/4') return [['hd'], ['h', 'q']];
    if (compasTexto === '4/4') return [['w'], ['h', 'h'], ['hd', 'q']];
    if (compasTexto === '6/8') return [['hd'], ['qd', 'qd']];
    if (compasTexto === '9/8') return [['hd', 'qd'], ['qd', 'qd', 'qd']];
    return [['hd', 'hd'], ['qd', 'qd', 'hd']]; // 12/8
  }

  const esNivelEspecial = nivel === 3 || nivel === 4 || nivel === 6 || nivel === 7;
  const esNivelMuyAvanzado = nivel === 4 || nivel === 7;

  if (info.ternario) {
    const pulsos = obtenerPulsosTernarios(nivel, soloBasico);
    const patrones = [];
    // Añadir combinaciones equilibradas por pulsos
    const nPulsos = info.pulsosPorCompas;
    const totalVariantes = nPulsos === 2 ? 12 : 10;
    for (let k = 0; k < totalVariantes; k++) {
      const p = [];
      for (let b = 0; b < nPulsos; b++) {
        // En el último pulso evitar siempre semicorcheas muy densas
        const pool = b === nPulsos - 1 && Math.random() < 0.35 ? obtenerPulsosTernarios(2, true) : pulsos;
        p.push(...elegir(pool));
      }
      patrones.push(p);
    }
    if (esNivelEspecial && !soloBasico) {
      // Garantizar presencia real de semicorcheas / corchea con puntillo en compases ternarios
      if (compasTexto === '6/8') {
        patrones.push(['8d', '16', '8', '8', '8', '8']);
        patrones.push(['8', '16', '16', '8', 'qd']);
        patrones.push(['16', '16', '16', '16', '16', '16', 'q', '8']);
      } else if (compasTexto === '9/8') {
        patrones.push(['qd', '8d', '16', '8', '8', '8', '8']);
        patrones.push(['8', '16', '16', '8', 'qd', 'q', '8']);
      } else {
        patrones.push(['qd', '8d', '16', '8', '8', '8', '8', 'qd']);
        patrones.push(['8', '16', '16', '8', 'q', '8', '8d', '16', '8', 'qd']);
      }
    }
    return patrones;
  }

  // Compases simples: 2/4, 3/4, 4/4
  if (compasTexto === '2/4') {
    const base =
      nivel === 1 || soloBasico
        ? [['q', 'q'], ['8', '8', 'q'], ['q', '8', '8'], ['h']]
        : [['q', 'q'], ['8', '8', 'q'], ['q', '8', '8'], ['8', '8', '8', '8'], ['h'], ['qd', '8'], ['8', 'q', '8']];
    if (!soloBasico && esNivelEspecial) {
      base.push(['16', '16', '16', '16', 'q']);
      base.push(['8d', '16', 'q']);
      base.push(['q', '8', '16', '16']);
      base.push(['16', '16', '8', '8', '8']);
      base.push([...repetir('t3_8', 3), 'q']);
      base.push(['q', ...repetir('t3_8', 3)]);
    }
    if (!soloBasico && esNivelMuyAvanzado) {
      base.push([...repetir('t5_16', 5), 'q']);
      base.push(['q', ...repetir('t6_16', 6)]);
      base.push([...repetir('t6_16', 6), '8', '8']);
      base.push([...repetir('t3_8', 3), '16', '16', '16', '16']);
    }
    return base;
  }

  if (compasTexto === '3/4') {
    const base =
      nivel === 1 || soloBasico
        ? [
            ['q', 'q', 'q'],
            ['h', 'q'],
            ['q', 'h'],
            ['8', '8', 'q', 'q'],
            ['q', '8', '8', 'q'],
          ]
        : [
            ['q', 'q', 'q'],
            ['h', 'q'],
            ['q', 'h'],
            ['8', '8', 'q', 'q'],
            ['q', '8', '8', 'q'],
            ['q', 'q', '8', '8'],
            ['qd', '8', 'q'],
            ['q', 'qd', '8'],
            ['8', 'q', '8', 'q'],
          ];
    if (!soloBasico && esNivelEspecial) {
      base.push(['q', '16', '16', '16', '16', 'q']);
      base.push(['8d', '16', 'q', '8', '8']);
      base.push(['h', ...repetir('t3_8', 3)]);
      base.push(['q', ...repetir('t3_8', 3), 'q']);
      base.push([...repetir('t3_8', 3), '8', '16', '16', 'q']);
    }
    if (!soloBasico && esNivelMuyAvanzado) {
      base.push(['q', ...repetir('t5_16', 5), 'q']);
      base.push([...repetir('t6_16', 6), 'h']);
      base.push(['8d', '16', ...repetir('t3_8', 3), 'q']);
      base.push(['q', ...repetir('t6_16', 6), '8', '8']);
    }
    return base;
  }

  // 4/4
  const base =
    nivel === 1 || soloBasico
      ? [
          ['q', 'q', 'q', 'q'],
          ['h', 'q', 'q'],
          ['q', 'q', 'h'],
          ['h', 'h'],
          ['8', '8', 'q', '8', '8', 'q'],
          ['q', '8', '8', 'h'],
        ]
      : [
          ['q', 'q', 'q', 'q'],
          ['h', 'q', 'q'],
          ['q', 'q', 'h'],
          ['8', '8', 'q', 'h'],
          ['h', '8', '8', 'q'],
          ['qd', '8', 'q', 'q'],
          ['q', 'qd', '8', 'q'],
          ['8', 'q', '8', 'q', 'q'],
          ['q', '8', 'q', '8', 'q'],
        ];
  if (!soloBasico && esNivelEspecial) {
    base.push(['q', '16', '16', '16', '16', 'h']);
    base.push(['8d', '16', 'q', '8', '8', 'q']);
    base.push(['q', ...repetir('t3_8', 3), 'q', '8', '8']);
    base.push(['h', '8', '16', '16', 'q']);
    base.push([...repetir('t3_8', 3), 'q', ...repetir('t3_8', 3), 'q']);
  }
  if (!soloBasico && esNivelMuyAvanzado) {
    base.push(['q', ...repetir('t5_16', 5), 'h']);
    base.push(['8d', '16', ...repetir('t6_16', 6), 'h']);
    base.push(['h', ...repetir('t3_8', 3), '16', '16', '16', '16']);
    base.push(['q', ...repetir('t6_16', 6), 'q', '8', '8']);
    const pulsos = obtenerPulsosSimples(nivel, false);
    base.push([...elegir(pulsos), ...elegir(pulsos), 'h']);
  }
  return base;
}

const ACORDES_FUNCION = {
  I: [0, 2, 4],
  IV: [3, 5, 0],
  ii: [1, 3, 5],
  V: [4, 6, 1],
  vi: [5, 0, 2],
  III: [2, 4, 6],
  'V/V': [1, 3, 5],
  'V/III': [6, 1, 3],
};

function construirPlanArmonico(numCompases, nivel, modo) {
  if (numCompases === 4) {
    return ['I', elegir(['IV', 'ii']), 'V', 'I'];
  }
  if (nivel === 4 || nivel === 7) {
    const flexion = modo === 'menor' ? ['V/III', 'III'] : ['V/V', 'V'];
    return [
      'I',
      elegir(['IV', 'ii', 'vi']),
      elegir(['I', 'ii']),
      'V',
      flexion[0],
      flexion[1],
      elegir(['IV', 'ii', 'V']),
      'I',
    ];
  }
  return [
    'I',
    elegir(['IV', 'ii']),
    elegir(['I', 'vi', 'IV']),
    'V',
    elegir(['I', 'vi']),
    elegir(['IV', 'ii']),
    'V',
    'I',
  ];
}

function etiquetaRitmicaNota(fig, prevFigId) {
  if (fig.id === 'qd') return 'Puntillo';
  if (fig.id === '8d') return 'Cor. punt.';
  if (fig.id === 't3_8') return 'Tresillo';
  if (fig.id === 't5_16') return 'Cinquillo';
  if (fig.id === 't6_16') return 'Seisillo';
  if (prevFigId === '8' && fig.id === 'q') return 'Síncopa';
  return null;
}

function generarMonodiaProgresiva(nivel, tonalidad, compasInfo, numCompases) {
  const plan = construirPlanArmonico(numCompases, nivel, tonalidad.modo);
  const gradoMin = nivel === 1 ? 0 : -2;
  const gradoMax = nivel === 1 ? 4 : 9;
  const octRef = 4;

  let gradoActual = elegir([0, 2, 4]);
  const compases = [];

  for (let c = 0; c < numCompases; c++) {
    const func = plan[c];
    const esSemicadencia = numCompases === 8 && c === 3;
    const esCadenciaFinal = c === numCompases - 1;
    const patronRaw = elegir(
      obtenerPatronesRitmicos(
        compasInfo.texto,
        nivel,
        esCadenciaFinal || esSemicadencia,
        nivel === 1,
      ),
    );
    const tokens = expandirPatronConTuplets(patronRaw, c, 1);

    const notasBrutas = [];
    let offset = 0;

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      const fig = FIGURAS_VEX[tok.figId];
      const esPrimeraNotaDictado = c === 0 && i === 0;
      const esUltimaNotaCompas = i === tokens.length - 1;
      const esUltimaNotaDictado = esCadenciaFinal && esUltimaNotaCompas;

      let altCrom = 0;
      let etiqueta = null;

      if (esPrimeraNotaDictado) {
        gradoActual = elegir([0, 2, 4]);
      } else if (esUltimaNotaDictado) {
        gradoActual = Math.abs(gradoActual - 7) < Math.abs(gradoActual - 0) && gradoMax >= 7 ? 7 : 0;
        etiqueta = 'Cadencia final';
      } else if (esSemicadencia && esUltimaNotaCompas) {
        const metas = [1, 4].filter((g) => g >= gradoMin && g <= gradoMax);
        gradoActual =
          metas.length > 0
            ? metas.reduce((a, b) => (Math.abs(b - gradoActual) < Math.abs(a - gradoActual) ? b : a))
            : 4;
        etiqueta = 'Semicadencia';
      } else if (tok.tuplet && tok.indiceEnTuplet > 0) {
        // Dentro de un grupo de valoración especial: conducción fluida por grados conjuntos
        const prevDir = Math.random() < 0.5 ? 1 : -1;
        let sig = gradoActual + prevDir;
        if (sig > gradoMax || sig < gradoMin) sig = gradoActual - prevDir;
        gradoActual = Math.max(gradoMin, Math.min(gradoMax, sig));
      } else {
        const esTiempoFuerte = i === 0 || Math.abs(offset % compasInfo.negrasPorPulso) < EPS;
        const tonosAcorde = ACORDES_FUNCION[func] || [0, 2, 4];

        if (esTiempoFuerte) {
          const candidatos = [];
          for (let g = gradoMin; g <= gradoMax; g++) {
            const gm = ((g % 7) + 7) % 7;
            if (tonosAcorde.includes(gm) && Math.abs(g - gradoActual) <= (nivel === 1 ? 3 : 4)) {
              candidatos.push(g);
            }
          }
          if (candidatos.length > 0) {
            const distintos = candidatos.filter((g) => g !== gradoActual);
            gradoActual = distintos.length > 0 && Math.random() < 0.8 ? elegir(distintos) : elegir(candidatos);
          }
        } else {
          const paso = Math.random() < 0.5 ? 1 : -1;
          let sig = gradoActual + paso;
          if (sig > gradoMax || sig < gradoMin) sig = gradoActual - paso;
          gradoActual = Math.max(gradoMin, Math.min(gradoMax, sig));

          if (nivel === 4 && tonalidad.modo === 'mayor' && func === 'V/V' && ((gradoActual % 7) + 7) % 7 === 3) {
            altCrom = 1;
            etiqueta = 'Sensible sec.';
          } else if (nivel === 4 && !tok.tuplet && Math.random() < 0.22 && i < tokens.length - 1) {
            altCrom = paso > 0 ? 1 : -1;
            etiqueta = 'Cromatismo';
          }
        }

        const gradoMod = ((gradoActual % 7) + 7) % 7;
        if (tonalidad.modo === 'menor' && (func === 'V' || (esCadenciaFinal && i === 0)) && gradoMod === 6) {
          altCrom = 1;
          etiqueta = etiqueta || 'Sensible';
        }
      }

      if (!etiqueta && (!tok.tuplet || tok.indiceEnTuplet === 0)) {
        etiqueta = etiquetaRitmicaNota(fig, i > 0 ? tokens[i - 1].figId : null);
      }

      const info = construirNotaDesdeGrado(tonalidad, gradoActual, octRef, altCrom);
      notasBrutas.push({
        id: `c${c}-v1-${i}`,
        ...info,
        duracionVex: fig.baseDur,
        puntillo: fig.puntillo,
        figuraId: fig.id,
        negras: fig.negras,
        tuplet: tok.tuplet,
        inicioEnCompas: offset,
        etiquetaPedagogica: etiqueta,
      });

      offset += fig.negras;
    }

    compases.push({
      indice: c,
      funcionArmonica: func,
      notasVoz1: recalcularAlteracionesCompas(notasBrutas, tonalidad),
      notasVoz2: [],
    });
  }

  return compases;
}

function hayParalelasProhibidas(v1Prev, v2Prev, v1Curr, v2Curr) {
  if (!v1Prev || !v2Prev) return false;
  const intPrev = mod12(v1Prev.midi - v2Prev.midi);
  const intCurr = mod12(v1Curr.midi - v2Curr.midi);
  const dir1 = Math.sign(v1Curr.midi - v1Prev.midi);
  const dir2 = Math.sign(v2Curr.midi - v2Prev.midi);

  if (v1Curr.midi <= v2Curr.midi + 2) return true;
  if (dir1 !== 0 && dir1 === dir2) {
    if (intPrev === 7 && intCurr === 7) return true;
    if (intPrev === 0 && intCurr === 0) return true;
  }
  return false;
}

function esConsonanciaArmonica(midiSup, midiInf) {
  const intMod = mod12(midiSup - midiInf);
  return intMod === 0 || intMod === 3 || intMod === 4 || intMod === 7 || intMod === 8 || intMod === 9;
}

function patronReposoBajo(compasInfo) {
  if (compasInfo.texto === '2/4') return ['h'];
  if (compasInfo.texto === '3/4') return ['hd'];
  if (compasInfo.texto === '4/4') return ['h', 'h'];
  if (compasInfo.texto === '6/8') return ['qd', 'qd'];
  if (compasInfo.texto === '9/8') return ['qd', 'qd', 'qd'];
  return ['hd', 'hd'];
}

function generarDosVocesProgresivo(nivel, tonalidad, compasInfo, numCompases) {
  const plan = construirPlanArmonico(numCompases, nivel, tonalidad.modo);
  const octSoprano = 4;
  const octBajo = 3;

  let g1 = elegir([2, 4, 0]);
  let g2 = 0;

  let prevV1 = null;
  let prevV2 = null;

  const compases = [];

  for (let c = 0; c < numCompases; c++) {
    const func = plan[c];
    const esSemicadencia = c === 3;
    const esCadenciaFinal = c === numCompases - 1;
    const tonosAcorde = ACORDES_FUNCION[func] || [0, 2, 4];

    let patron1Raw;
    let patron2Raw;

    if (nivel === 5) {
      patron1Raw = elegir(obtenerPatronesRitmicos(compasInfo.texto, 1, esCadenciaFinal || esSemicadencia, true));
      if (esCadenciaFinal || esSemicadencia || Math.random() < 0.72) {
        patron2Raw = [...patron1Raw];
      } else {
        patron2Raw = patronReposoBajo(compasInfo);
      }
    } else {
      const p1Opciones = obtenerPatronesRitmicos(compasInfo.texto, nivel, esCadenciaFinal || esSemicadencia, false);
      patron1Raw = elegir(p1Opciones);

      if (esCadenciaFinal) {
        patron2Raw =
          compasInfo.texto === '2/4'
            ? ['h']
            : compasInfo.texto === '3/4'
            ? ['hd']
            : compasInfo.texto === '6/8'
            ? ['hd']
            : compasInfo.texto === '9/8'
            ? ['hd', 'qd']
            : compasInfo.texto === '12/8'
            ? ['hd', 'hd']
            : ['w'];
      } else if (c === 1 && compases[0] && compases[0].notasVoz1.length <= 6) {
        patron2Raw = compases[0].notasVoz1.map((n) => n.figuraId);
      } else if (patron1Raw.length >= 4) {
        patron2Raw =
          compasInfo.texto === '2/4'
            ? ['q', 'q']
            : compasInfo.texto === '3/4'
            ? elegir([['h', 'q'], ['q', 'q', 'q']])
            : compasInfo.texto === '6/8'
            ? ['qd', 'qd']
            : compasInfo.texto === '9/8'
            ? ['qd', 'qd', 'qd']
            : compasInfo.texto === '12/8'
            ? ['hd', 'hd']
            : elegir([['h', 'h'], ['h', 'q', 'q']]);
      } else {
        const p2Opciones = obtenerPatronesRitmicos(compasInfo.texto, 2, false, false).filter(
          (p) => p.length >= patron1Raw.length,
        );
        patron2Raw = elegir(p2Opciones.length > 0 ? p2Opciones : patronReposoBajo(compasInfo));
      }
    }

    const tokens2 = expandirPatronConTuplets(patron2Raw, c, 2);
    const notas2Brutas = [];
    let off2 = 0;

    for (let i = 0; i < tokens2.length; i++) {
      const tok = tokens2[i];
      const fig = FIGURAS_VEX[tok.figId];
      let alt2 = 0;
      let etiq2 = null;

      if (c === 0 && i === 0) {
        g2 = 0;
      } else if (esCadenciaFinal && i === tokens2.length - 1) {
        g2 = 0;
      } else if (esSemicadencia && i === tokens2.length - 1) {
        g2 = 4 - 7;
        if (construirNotaDesdeGrado(tonalidad, g2, octBajo).midi < 43) g2 = 4;
      } else if (i === 0) {
        const raiz = tonosAcorde[0];
        const tercera = tonosAcorde[1];
        const candidatos = [raiz, raiz - 7, tercera, tercera - 7].filter((g) => {
          const m = construirNotaDesdeGrado(tonalidad, g, octBajo).midi;
          return m >= 45 && m <= 60;
        });
        g2 = candidatos.length > 0 ? elegir(candidatos) : 0;
      } else {
        const cand = [-1, 1, -2, 2]
          .map((d) => g2 + d)
          .filter((g) => {
            const m = construirNotaDesdeGrado(tonalidad, g, octBajo).midi;
            return m >= 45 && m <= 60;
          });
        g2 = cand.length > 0 ? elegir(cand) : g2;
      }

      const gm2 = ((g2 % 7) + 7) % 7;
      if (tonalidad.modo === 'menor' && func === 'V' && gm2 === 6) {
        alt2 = 1;
      }
      if (c === 1 && nivel >= 6 && i === 0) etiq2 = 'Imitación';

      const info2 = construirNotaDesdeGrado(tonalidad, g2, octBajo, alt2);
      notas2Brutas.push({
        id: `c${c}-v2-${i}`,
        ...info2,
        duracionVex: fig.baseDur,
        puntillo: fig.puntillo,
        figuraId: fig.id,
        negras: fig.negras,
        tuplet: tok.tuplet,
        inicioEnCompas: off2,
        etiquetaPedagogica: etiq2,
      });
      off2 += fig.negras;
    }

    const tokens1 = expandirPatronConTuplets(patron1Raw, c, 1);
    const notas1Brutas = [];
    let off1 = 0;

    for (let i = 0; i < tokens1.length; i++) {
      const tok = tokens1[i];
      const fig = FIGURAS_VEX[tok.figId];
      const notaBajoActiva =
        notas2Brutas.find((n2) => off1 >= n2.inicioEnCompas - EPS && off1 < n2.inicioEnCompas + n2.negras - EPS) ||
        notas2Brutas[0];

      let mejorG1 = g1;
      let mejorAlt = 0;
      let etiq1 = null;

      if (c === 0 && i === 0) {
        const candInicio = [2, 4, 7].filter((g) => {
          const info = construirNotaDesdeGrado(tonalidad, g, octSoprano);
          return info.midi >= 60 && info.midi <= 77 && esConsonanciaArmonica(info.midi, notaBajoActiva.midi);
        });
        mejorG1 = candInicio.length > 0 ? elegir(candInicio) : 2;
      } else if (esCadenciaFinal && i === tokens1.length - 1) {
        mejorG1 = 0;
        if (construirNotaDesdeGrado(tonalidad, 7, octSoprano).midi - notaBajoActiva.midi <= 16) {
          mejorG1 = Math.abs(g1 - 7) < Math.abs(g1 - 0) ? 7 : 0;
        }
        etiq1 = 'Cadencia final';
      } else if (tok.tuplet && tok.indiceEnTuplet > 0) {
        // Notas internas de valoración especial: paso melódico conjunto evitando cruce
        const opcionesPaso = [g1 + 1, g1 - 1, g1 + 2, g1 - 2].filter((g) => {
          const infoCand = construirNotaDesdeGrado(tonalidad, g, octSoprano);
          return infoCand.midi >= 60 && infoCand.midi <= 79 && infoCand.midi > notaBajoActiva.midi + 2;
        });
        mejorG1 = opcionesPaso.length > 0 ? elegir(opcionesPaso.slice(0, 2)) : g1;
      } else {
        const candidatos = [];
        for (let g = -1; g <= 10; g++) {
          let alt = 0;
          const gm = ((g % 7) + 7) % 7;
          if (tonalidad.modo === 'menor' && (func === 'V' || esCadenciaFinal) && gm === 6) {
            alt = 1;
          }
          if (nivel === 7 && func === 'V/V' && tonalidad.modo === 'mayor' && gm === 3) {
            alt = 1;
          }

          const infoCand = construirNotaDesdeGrado(tonalidad, g, octSoprano, alt);
          if (infoCand.midi < 60 || infoCand.midi > 79) continue;
          if (infoCand.midi <= notaBajoActiva.midi + 2) continue;

          const esFuerte = i === 0 || Math.abs(off1 % compasInfo.negrasPorPulso) < EPS;
          const consonante = esConsonanciaArmonica(infoCand.midi, notaBajoActiva.midi);
          const intMod = mod12(infoCand.midi - notaBajoActiva.midi);
          const es3ao6a = intMod === 3 || intMod === 4 || intMod === 8 || intMod === 9;

          if (esFuerte && !consonante) {
            const esRetardoPosible =
              nivel === 7 &&
              prevV1 &&
              infoCand.midi === prevV1.midi &&
              (intMod === 5 || intMod === 10 || intMod === 11) &&
              i < tokens1.length - 1;
            if (!esRetardoPosible) continue;
          }

          if (hayParalelasProhibidas(prevV1, prevV2, infoCand, notaBajoActiva)) continue;

          const distMel = Math.abs(g - g1);
          if (distMel > 4) continue;

          let score = 10 - distMel * 1.6;
          if (es3ao6a) score += 4.5;
          if (consonante) score += 2.5;
          if (prevV1 && prevV2) {
            const d1 = Math.sign(infoCand.midi - prevV1.midi);
            const d2 = Math.sign(notaBajoActiva.midi - prevV2.midi);
            if (d1 !== 0 && d2 !== 0 && d1 === -d2) score += 3.5;
          }
          if (prevV1 && prevV2 && !esConsonanciaArmonica(prevV1.midi, prevV2.midi)) {
            if (g === g1 - 1) score += 25;
            else score -= 30;
          }
          if (distMel === 0 && !esFuerte) score -= 2;

          candidatos.push({ g, alt, infoCand, score, esRetardo: esFuerte && !consonante });
        }

        if (candidatos.length > 0) {
          candidatos.sort((a, b) => b.score - a.score);
          const top = candidatos.slice(0, Math.min(2, candidatos.length));
          const elegido = top[0].score - (top[1]?.score ?? -99) > 6 ? top[0] : elegir(top);
          mejorG1 = elegido.g;
          mejorAlt = elegido.alt;
          if (elegido.esRetardo) {
            etiq1 = 'Retardo';
          } else if (elegido.alt === 1 && func === 'V/V') {
            etiq1 = 'Flexión a V';
          } else if (!esConsonanciaArmonica(elegido.infoCand.midi, notaBajoActiva.midi)) {
            etiq1 = Math.abs(elegido.g - g1) === 1 ? 'Nota de paso' : 'Floreo';
          }
        } else {
          mejorG1 = Math.max(0, Math.min(9, g1 + (g1 <= 4 ? 1 : -1)));
        }
      }

      if (esSemicadencia && i === tokens1.length - 1) etiq1 = 'Semicadencia';
      if (!etiq1 && tok.tuplet && tok.indiceEnTuplet === 0) {
        etiq1 = etiquetaRitmicaNota(fig, null);
      }

      g1 = mejorG1;
      const info1 = construirNotaDesdeGrado(tonalidad, g1, octSoprano, mejorAlt);
      const notaObj1 = {
        id: `c${c}-v1-${i}`,
        ...info1,
        duracionVex: fig.baseDur,
        puntillo: fig.puntillo,
        figuraId: fig.id,
        negras: fig.negras,
        tuplet: tok.tuplet,
        inicioEnCompas: off1,
        etiquetaPedagogica: etiq1,
      };
      notas1Brutas.push(notaObj1);

      prevV1 = notaObj1;
      prevV2 = notaBajoActiva;
      off1 += fig.negras;
    }

    compases.push({
      indice: c,
      funcionArmonica: func,
      notasVoz1: recalcularAlteracionesCompas(notas1Brutas, tonalidad),
      notasVoz2: recalcularAlteracionesCompas(notas2Brutas, tonalidad),
    });
  }

  return compases;
}

export function generarDictadoProgresivo({
  nivel = 1,
  tonalidadId = null,
  compasTexto = null,
  numCompases = null,
} = {}) {
  const nivelInfo = obtenerNivelInfo(nivel);
  const tonIdElegida =
    tonalidadId && nivelInfo.tonalidadIds.includes(tonalidadId)
      ? tonalidadId
      : elegir(nivelInfo.tonalidadIds);
  const tonalidad = obtenerTonalidad(tonIdElegida);

  const compasElegido =
    compasTexto && nivelInfo.compasesPermitidos.includes(compasTexto)
      ? compasTexto
      : nivelInfo.compasesPermitidos[0];
  const compasInfo = COMPASES_INFO[compasElegido] || COMPASES_INFO['4/4'];

  const compasesTotales = numCompases || nivelInfo.compasesPorDefecto;

  const compases = nivelInfo.dosVoces
    ? generarDosVocesProgresivo(nivelInfo.nivel, tonalidad, compasInfo, compasesTotales)
    : generarMonodiaProgresiva(nivelInfo.nivel, tonalidad, compasInfo, compasesTotales);

  return {
    id: `dictado-${Date.now()}`,
    nivel: nivelInfo.nivel,
    nivelInfo,
    tonalidad,
    compas: compasInfo,
    numCompases: compasesTotales,
    dosVoces: nivelInfo.dosVoces,
    compases,
  };
}

export function construirSegmentoReproduccion(dictado, tipoSegmento = 'completo') {
  const { compases, compas, dosVoces } = dictado;
  const n = compases.length;

  let indices = [];
  let enlaceSiguiente = false;
  let conClaquetaPrevio = false;
  let etiqueta = 'Dictado completo';

  if (tipoSegmento === 'completo') {
    indices = compases.map((_, i) => i);
    conClaquetaPrevio = true;
    etiqueta = `Dictado completo (con claqueta previa de ${compas.pulsosPorCompas} pulsos)`;
  } else if (tipoSegmento === 'final') {
    indices = compases.map((_, i) => i);
    conClaquetaPrevio = false;
    etiqueta = 'Comprobación final (a tempo)';
  } else if (tipoSegmento === 'fragA') {
    indices = [0, 1].filter((i) => i < n);
    enlaceSiguiente = n > 2;
    etiqueta = n > 2 ? 'Fragmento A (cc. 1–2 + enlace c. 3)' : 'Fragmento A (cc. 1–2)';
  } else if (tipoSegmento === 'fragB') {
    indices = [2, 3].filter((i) => i < n);
    enlaceSiguiente = n > 4;
    etiqueta = n > 4 ? 'Fragmento B (cc. 3–4 + enlace c. 5)' : 'Fragmento B (cc. 3–4)';
  } else if (tipoSegmento === 'fragC') {
    indices = [4, 5].filter((i) => i < n);
    enlaceSiguiente = n > 6;
    etiqueta = 'Fragmento C (cc. 5–6 + enlace c. 7)';
  } else if (tipoSegmento === 'fragD') {
    indices = [6, 7].filter((i) => i < n);
    enlaceSiguiente = false;
    etiqueta = 'Fragmento D (cc. 7–8)';
  }

  const eventos = [];
  let cursorNegras = 0;

  for (const idxCompas of indices) {
    const comp = compases[idxCompas];
    comp.notasVoz1.forEach((nota, idxNota) => {
      eventos.push({
        voz: 1,
        compasIdx: idxCompas,
        notaIdx: idxNota,
        inicioEnCompas: nota.inicioEnCompas,
        inicioEnNegras: cursorNegras + nota.inicioEnCompas,
        duracionEnNegras: nota.negras,
        midi: nota.midi,
      });
    });

    if (dosVoces) {
      comp.notasVoz2.forEach((nota, idxNota) => {
        eventos.push({
          voz: 2,
          compasIdx: idxCompas,
          notaIdx: idxNota,
          inicioEnCompas: nota.inicioEnCompas,
          inicioEnNegras: cursorNegras + nota.inicioEnCompas,
          duracionEnNegras: nota.negras,
          midi: nota.midi,
        });
      });
    }

    cursorNegras += compas.negrasPorCompas;
  }

  if (enlaceSiguiente && indices.length > 0) {
    const idxEnlace = indices[indices.length - 1] + 1;
    const compEnlace = compases[idxEnlace];
    if (compEnlace) {
      const n1 = compEnlace.notasVoz1[0];
      if (n1) {
        eventos.push({
          voz: 1,
          compasIdx: idxEnlace,
          notaIdx: 0,
          inicioEnCompas: 0,
          inicioEnNegras: cursorNegras,
          duracionEnNegras: Math.max(1, n1.negras),
          midi: n1.midi,
          esEnlace: true,
        });
      }
      if (dosVoces && compEnlace.notasVoz2[0]) {
        const n2 = compEnlace.notasVoz2[0];
        eventos.push({
          voz: 2,
          compasIdx: idxEnlace,
          notaIdx: 0,
          inicioEnCompas: 0,
          inicioEnNegras: cursorNegras,
          duracionEnNegras: Math.max(1, n2.negras),
          midi: n2.midi,
          esEnlace: true,
        });
      }
      cursorNegras += 1;
    }
  }

  return {
    tipo: tipoSegmento,
    etiqueta,
    conClaquetaPrevio,
    duracionTotalNegras: cursorNegras,
    compasInicio: indices[0] ?? 0,
    compasFin: enlaceSiguiente ? (indices[indices.length - 1] ?? 0) + 1 : indices[indices.length - 1] ?? 0,
    compasInfo: compas,
    eventos,
  };
}

export function crearFichaVaciaAlumno(dictado) {
  return dictado.compases.map((_comp, idx) => ({
    indice: idx,
    notasVoz1: [],
    notasVoz2: [],
  }));
}

export function evaluarFichaAlumno(dictado, fichaAlumno) {
  let totalNotas = 0;
  let aciertosExactos = 0;
  let aciertosAltura = 0;
  let aciertosRitmo = 0;

  const detalleCompases = dictado.compases.map((compObj, cIdx) => {
    const compResp = fichaAlumno[cIdx] || { notasVoz1: [], notasVoz2: [] };

    const evaluarVoz = (objNotas, respNotas) => {
      const estados = [];
      for (let i = 0; i < respNotas.length; i++) {
        const resp = respNotas[i];
        const obj = objNotas[i] || null;
        const alturaOk = Boolean(obj && obj.midi === resp.midi);
        const ritmoOk = Boolean(obj && obj.figuraId === resp.figuraId);
        const exacta = alturaOk && ritmoOk;
        estados.push({
          indice: i,
          alturaOk,
          ritmoOk,
          exacta,
          esperada: obj,
          respuesta: resp,
        });
      }

      for (let i = 0; i < objNotas.length; i++) {
        const obj = objNotas[i];
        const resp = respNotas[i] || null;
        totalNotas += 1;
        if (resp && obj.midi === resp.midi) aciertosAltura += 1;
        if (resp && obj.figuraId === resp.figuraId) aciertosRitmo += 1;
        if (resp && obj.midi === resp.midi && obj.figuraId === resp.figuraId) aciertosExactos += 1;
      }
      if (respNotas.length > objNotas.length) {
        totalNotas += respNotas.length - objNotas.length;
      }

      return estados;
    };

    const estadosVoz1 = evaluarVoz(compObj.notasVoz1, compResp.notasVoz1 || []);
    const estadosVoz2 = dictado.dosVoces
      ? evaluarVoz(compObj.notasVoz2, compResp.notasVoz2 || [])
      : [];

    const todasOk =
      estadosVoz1.length === compObj.notasVoz1.length &&
      estadosVoz1.every((e) => e.exacta) &&
      (!dictado.dosVoces ||
        (estadosVoz2.length === compObj.notasVoz2.length && estadosVoz2.every((e) => e.exacta)));

    return {
      compasIdx: cIdx,
      estadosVoz1,
      estadosVoz2,
      compasPerfecto: todasOk,
    };
  });

  const scorePercent =
    totalNotas > 0
      ? Math.round(((aciertosAltura * 0.65 + aciertosRitmo * 0.35) / totalNotas) * 100)
      : 0;

  return {
    totalNotas,
    aciertosExactos,
    aciertosAltura,
    aciertosRitmo,
    scorePercent: Math.max(0, Math.min(100, scorePercent)),
    detalleCompases,
  };
}
