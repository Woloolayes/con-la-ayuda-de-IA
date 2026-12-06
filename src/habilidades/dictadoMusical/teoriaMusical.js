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

// Teoría musical, progresión pedagógica Robles Ojeda (5 niveles), contrapunto a 2 voces y evaluación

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
    titulo: 'Nivel 2 · Elemental',
    etiquetaCorta: '1 voz · Elemental',
    resumen: 'Hasta 2 alteraciones · Síncopas, puntillos y 6/8 · 8 compases',
    dosVoces: false,
    compasesPorDefecto: 8,
    compasesPermitidos: ['2/4', '3/4', '4/4', '6/8'],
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
    titulo: 'Nivel 3 · Intermedio',
    etiquetaCorta: '1 voz · Intermedio',
    resumen: 'Hasta 3–4 alteraciones · Sensibles secundarias, cromatismos y flexiones',
    dosVoces: false,
    compasesPorDefecto: 8,
    compasesPermitidos: ['2/4', '3/4', '4/4', '6/8'],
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
    ],
    figurasPermitidas: ['h', 'hd', 'q', 'qd', '8'],
  },
  {
    nivel: 4,
    titulo: 'Nivel 4 · 2 Voces Inicial',
    etiquetaCorta: '2 voces · Inicial',
    resumen: 'Doble pentagrama (Sol y Fa) · 3.ªs y 6.ªs paralelas y mov. contrario',
    dosVoces: true,
    compasesPorDefecto: 8,
    compasesPermitidos: ['2/4', '3/4', '4/4'],
    tonalidadIds: ['do_mayor', 'la_menor', 'sol_mayor', 'fa_mayor', 're_mayor', 'sib_mayor'],
    figurasPermitidas: ['h', 'hd', 'q', '8'],
  },
  {
    nivel: 5,
    titulo: 'Nivel 5 · 80 Dictados (2 Voces)',
    etiquetaCorta: '2 voces · Avanzado',
    resumen: 'Contrapunto independiente · Imitaciones, floreos, retardos y flexiones',
    dosVoces: true,
    compasesPorDefecto: 8,
    compasesPermitidos: ['2/4', '3/4', '4/4', '6/8'],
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
    figurasPermitidas: ['h', 'hd', 'q', 'qd', '8'],
  },
];

export const COMPASES_INFO = {
  '2/4': { texto: '2/4', num: 2, den: 4, negrasPorCompas: 2, pulsosPorCompas: 2, negrasPorPulso: 1 },
  '3/4': { texto: '3/4', num: 3, den: 4, negrasPorCompas: 3, pulsosPorCompas: 3, negrasPorPulso: 1 },
  '4/4': { texto: '4/4', num: 4, den: 4, negrasPorCompas: 4, pulsosPorCompas: 4, negrasPorPulso: 1 },
  '6/8': { texto: '6/8', num: 6, den: 8, negrasPorCompas: 3, pulsosPorCompas: 2, negrasPorPulso: 1.5 },
};

export const FIGURAS_VEX = {
  w: { id: 'w', baseDur: 'w', puntillo: false, negras: 4, nombre: 'Redonda', simbolo: '𝅝' },
  hd: { id: 'hd', baseDur: 'h', puntillo: true, negras: 3, nombre: 'Blanca con puntillo', simbolo: '𝅗𝅥.' },
  h: { id: 'h', baseDur: 'h', puntillo: false, negras: 2, nombre: 'Blanca', simbolo: '𝅗𝅥' },
  qd: { id: 'qd', baseDur: 'q', puntillo: true, negras: 1.5, nombre: 'Negra con puntillo', simbolo: '𝅘𝅥.' },
  q: { id: 'q', baseDur: 'q', puntillo: false, negras: 1, nombre: 'Negra', simbolo: '𝅘𝅥' },
  '8': { id: '8', baseDur: '8', puntillo: false, negras: 0.5, nombre: 'Corchea', simbolo: '𝅘𝅥𝅮' },
};

export const LISTA_FIGURAS_EDITOR = [
  FIGURAS_VEX.w,
  FIGURAS_VEX.hd,
  FIGURAS_VEX.h,
  FIGURAS_VEX.qd,
  FIGURAS_VEX.q,
  FIGURAS_VEX['8'],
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

// Dado un grado diatónico (puede ser negativo o >= 7) y una octava base relativa a la tónica,
// devuelve { midi, letter, alt, octava, nombreVex, nombreLegible }
export function construirNotaDesdeGrado(
  tonalidad,
  gradoAbsoluto,
  octavaTonica = 4,
  alteracionCromatica = 0, // +1 ascendente, -1 descendente
) {
  const grados = obtenerGradosEscala(tonalidad);
  const tonicaBaseMidi = midiDesdeLetraYAlt(tonalidad.tonicaLetter, octavaTonica, obtenerMapaArmadura(tonalidad)[tonalidad.tonicaLetter]);

  const octRel = Math.floor(gradoAbsoluto / 7);
  const gradoMod = ((gradoAbsoluto % 7) + 7) % 7;
  const infoGrado = grados[gradoMod];

  // Semitonos diatónicos desde la tónica
  const intervalosMayor = [0, 2, 4, 5, 7, 9, 11];
  const intervalosMenor = [0, 2, 3, 5, 7, 8, 10];
  const listaInt = tonalidad.modo === 'menor' ? intervalosMenor : intervalosMayor;

  const midiDiatonico = tonicaBaseMidi + octRel * 12 + listaInt[gradoMod];
  const midi = midiDiatonico + alteracionCromatica;

  // Determinar octava exacta de la letra respecto a MIDI
  const naturalBase = PCS_NATURALES[infoGrado.letter];
  // Calcular alteración real de la nota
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

// Convierte un paso diatónico absoluto (C4 = 28 -> c/4, pasos = octava * 7 + idxLetra) a nota en la tonalidad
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

// Recalcula qué alteraciones deben imprimirse explícitamente en cada compás según la armadura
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

// Patrones rítmicos válidos para cada compás y nivel (suman exactamente negrasPorCompas)
function obtenerPatronesRitmicos(compasTexto, nivel, esFinal = false, permitirAvanzado = true) {
  if (compasTexto === '2/4') {
    if (esFinal) {
      return [['h'], ['q', 'q']];
    }
    if (nivel === 1) {
      return [
        ['q', 'q'],
        ['8', '8', 'q'],
        ['q', '8', '8'],
        ['h'],
      ];
    }
    const base = [
      ['q', 'q'],
      ['8', '8', 'q'],
      ['q', '8', '8'],
      ['8', '8', '8', '8'],
      ['h'],
    ];
    if (permitirAvanzado) {
      base.push(['qd', '8']); // Puntillo
      base.push(['8', 'q', '8']); // Síncopa
    }
    return base;
  }

  if (compasTexto === '3/4') {
    if (esFinal) {
      return [['hd'], ['h', 'q']];
    }
    if (nivel === 1) {
      return [
        ['q', 'q', 'q'],
        ['h', 'q'],
        ['q', 'h'],
        ['8', '8', 'q', 'q'],
        ['q', '8', '8', 'q'],
      ];
    }
    const base = [
      ['q', 'q', 'q'],
      ['h', 'q'],
      ['q', 'h'],
      ['8', '8', 'q', 'q'],
      ['q', '8', '8', 'q'],
      ['q', 'q', '8', '8'],
    ];
    if (permitirAvanzado) {
      base.push(['qd', '8', 'q']); // Puntillo
      base.push(['q', 'qd', '8']);
      base.push(['8', 'q', '8', 'q']); // Síncopa
    }
    return base;
  }

  if (compasTexto === '4/4') {
    if (esFinal) {
      return [['w'], ['h', 'h'], ['hd', 'q']];
    }
    if (nivel === 1) {
      return [
        ['q', 'q', 'q', 'q'],
        ['h', 'q', 'q'],
        ['q', 'q', 'h'],
        ['h', 'h'],
        ['8', '8', 'q', '8', '8', 'q'],
        ['q', '8', '8', 'h'],
      ];
    }
    const base = [
      ['q', 'q', 'q', 'q'],
      ['h', 'q', 'q'],
      ['q', 'q', 'h'],
      ['8', '8', 'q', 'h'],
      ['h', '8', '8', 'q'],
    ];
    if (permitirAvanzado) {
      base.push(['qd', '8', 'q', 'q']);
      base.push(['q', 'qd', '8', 'q']);
      base.push(['8', 'q', '8', 'q', 'q']); // Síncopa
      base.push(['q', '8', 'q', '8', 'q']); // Síncopa interna
    }
    return base;
  }

  // 6/8 (suma 3.0 negras = 6 corcheas)
  if (esFinal) {
    return [['hd'], ['qd', 'qd']];
  }
  return [
    ['8', '8', '8', '8', '8', '8'],
    ['qd', '8', '8', '8'],
    ['8', '8', '8', 'qd'],
    ['q', '8', 'q', '8'],
    ['qd', 'q', '8'],
    ['q', '8', 'qd'],
  ];
}

// Grados armónicos permitidos por función tonal
const ACORDES_FUNCION = {
  I: [0, 2, 4],
  IV: [3, 5, 0],
  ii: [1, 3, 5],
  V: [4, 6, 1],
  vi: [5, 0, 2],
  III: [2, 4, 6],
  'V/V': [1, 3, 5], // II# (3# = sensible secundaria hacia V)
  'V/III': [6, 1, 3], // En menor: VII -> III
};

function construirPlanArmonico(numCompases, nivel, modo) {
  if (numCompases === 4) {
    return ['I', elegir(['IV', 'ii']), 'V', 'I'];
  }
  // 8 compases: Semifrase A (c4 = semicadencia V), Semifrase B (c8 = cadencia perfecta I)
  if (nivel === 3 || nivel === 5) {
    const flexion = modo === 'menor' ? ['V/III', 'III'] : ['V/V', 'V'];
    return [
      'I',
      elegir(['IV', 'ii', 'vi']),
      elegir(['I', 'ii']),
      'V', // Semicadencia
      flexion[0],
      flexion[1],
      elegir(['IV', 'ii', 'V']),
      'I', // Cadencia perfecta
    ];
  }
  return [
    'I',
    elegir(['IV', 'ii']),
    elegir(['I', 'vi', 'IV']),
    'V', // Semicadencia
    elegir(['I', 'vi']),
    elegir(['IV', 'ii']),
    'V',
    'I', // Cadencia perfecta
  ];
}

// Selecciona nota en 1 voz respetando ámbito, conducción melódica, sensibles y cromatismos
function generarMonodiaRobles(nivel, tonalidad, compasInfo, numCompases) {
  const plan = construirPlanArmonico(numCompases, nivel, tonalidad.modo);
  // Nivel 1: ámbito de 5ª (grados 0..4 en octava 4, o -3..4 ajustado al registro cómodo)
  const gradoMin = nivel === 1 ? 0 : -2;
  const gradoMax = nivel === 1 ? 4 : 9;
  const octBase = tonalidad.tonicaLetter === 'a' || tonalidad.tonicaLetter === 'b' ? 3 : 4;
  // Para La menor / Si menor en clave de sol, octava 4 (La4..Mi5) o 3? Si es octava 4 para La menor: La4..Mi5 está perfecto en clave de sol!
  const octRef = tonalidad.id === 'la_menor' && nivel === 1 ? 4 : octBase === 3 ? 4 : 4;

  let gradoActual = elegir(nivel === 1 ? [0, 2, 4] : [0, 2, 4]);
  const compases = [];

  for (let c = 0; c < numCompases; c++) {
    const func = plan[c];
    const esSemicadencia = numCompases === 8 && c === 3;
    const esCadenciaFinal = c === numCompases - 1;
    const patron = elegir(
      obtenerPatronesRitmicos(
        compasInfo.texto,
        nivel,
        esCadenciaFinal || esSemicadencia,
        nivel >= 2,
      ),
    );

    const notasBrutas = [];
    let offset = 0;

    for (let i = 0; i < patron.length; i++) {
      const figId = patron[i];
      const fig = FIGURAS_VEX[figId];
      const esPrimeraNotaDictado = c === 0 && i === 0;
      const esUltimaNotaCompas = i === patron.length - 1;
      const esUltimaNotaDictado = esCadenciaFinal && esUltimaNotaCompas;

      let altCrom = 0;
      let etiqueta = null;

      if (esPrimeraNotaDictado) {
        gradoActual = elegir([0, 2, 4]);
      } else if (esUltimaNotaDictado) {
        // Resolver a tónica cercana (0 o 7)
        gradoActual = Math.abs(gradoActual - 7) < Math.abs(gradoActual - 0) && gradoMax >= 7 ? 7 : 0;
        etiqueta = 'Cadencia final';
      } else if (esSemicadencia && esUltimaNotaCompas) {
        // Reposar en V (grado 4 o 1 o 6)
        const metas = [1, 4].filter((g) => g >= gradoMin && g <= gradoMax);
        gradoActual = metas.length > 0 ? metas.reduce((a, b) => (Math.abs(b - gradoActual) < Math.abs(a - gradoActual) ? b : a)) : 4;
        etiqueta = 'Semicadencia';
      } else {
        // Paso melódico natural: mayoría grados conjuntos (+1/-1), saltos consonantes ocasionales
        const esTiempoFuerte = i === 0 || offset === 0 || offset === 2;
        const tonosAcorde = ACORDES_FUNCION[func] || [0, 2, 4];

        if (esTiempoFuerte) {
          // Buscar nota del acorde cercana en el ámbito permitido
          const candidatos = [];
          for (let g = gradoMin; g <= gradoMax; g++) {
            const gm = ((g % 7) + 7) % 7;
            if (tonosAcorde.includes(gm) && Math.abs(g - gradoActual) <= (nivel === 1 ? 3 : 4)) {
              candidatos.push(g);
            }
          }
          if (candidatos.length > 0) {
            // Evitar quedarse demasiado estático
            const distintos = candidatos.filter((g) => g !== gradoActual);
            gradoActual = distintos.length > 0 && Math.random() < 0.8 ? elegir(distintos) : elegir(candidatos);
          }
        } else {
          // Nota débil: grado conjunto o nota de paso
          const paso = Math.random() < 0.5 ? 1 : -1;
          let sig = gradoActual + paso;
          if (sig > gradoMax || sig < gradoMin) {
            sig = gradoActual - paso;
          }
          gradoActual = Math.max(gradoMin, Math.min(gradoMax, sig));

          // En Nivel 3: sensibles secundarias y cromatismos de paso
          if (nivel === 3 && tonalidad.modo === 'mayor' && func === 'V/V' && ((gradoActual % 7) + 7) % 7 === 3) {
            altCrom = 1; // #IV hacia V
            etiqueta = 'Sensible sec.';
          } else if (nivel === 3 && Math.random() < 0.22 && i < patron.length - 1) {
            // Cromatismo de paso si el siguiente grado continúa en esa dirección
            altCrom = paso > 0 ? 1 : -1;
            etiqueta = 'Cromatismo';
          }
        }

        // En modo menor sobre función V, elevar el grado VII (sensible)
        const gradoMod = ((gradoActual % 7) + 7) % 7;
        if (tonalidad.modo === 'menor' && (func === 'V' || (esCadenciaFinal && i === 0)) && gradoMod === 6) {
          altCrom = 1;
          etiqueta = etiqueta || 'Sensible';
        }
      }

      if (!etiqueta && (figId === 'qd' || (i > 0 && patron[i - 1] === '8' && figId === 'q'))) {
        etiqueta = figId === 'qd' ? 'Puntillo' : 'Síncopa';
      }

      const info = construirNotaDesdeGrado(tonalidad, gradoActual, octRef, altCrom);
      notasBrutas.push({
        id: `c${c}-v1-${i}`,
        ...info,
        duracionVex: fig.baseDur,
        puntillo: fig.puntillo,
        figuraId: fig.id,
        negras: fig.negras,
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

// Verifica que dos intervalos consecutivos no formen 5ªs ni 8ªs paralelas
function hayParalelasProhibidas(v1Prev, v2Prev, v1Curr, v2Curr) {
  if (!v1Prev || !v2Prev) return false;
  const intPrev = mod12(v1Prev.midi - v2Prev.midi);
  const intCurr = mod12(v1Curr.midi - v2Curr.midi);
  const dir1 = Math.sign(v1Curr.midi - v1Prev.midi);
  const dir2 = Math.sign(v2Curr.midi - v2Prev.midi);

  if (v1Curr.midi <= v2Curr.midi + 2) return true; // Cruce o unísono muy cerrado
  if (dir1 !== 0 && dir1 === dir2) {
    if (intPrev === 7 && intCurr === 7) return true; // 5as paralelas
    if (intPrev === 0 && intCurr === 0) return true; // 8as paralelas
  }
  return false;
}

function esConsonanciaArmonica(midiSup, midiInf) {
  const intMod = mod12(midiSup - midiInf);
  return intMod === 0 || intMod === 3 || intMod === 4 || intMod === 7 || intMod === 8 || intMod === 9;
}

// Generador a 2 voces (Niveles 4 y 5) con reglas reales de conducción de voces y contrapunto
function generarDosVocesRobles(nivel, tonalidad, compasInfo, numCompases) {
  const plan = construirPlanArmonico(numCompases, nivel, tonalidad.modo);
  const octSoprano = 4;
  const octBajo = 3;

  // Inicializar tónica en soprano y bajo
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

    // Elegir patrones para Voz 1 y Voz 2
    let patron1;
    let patron2;

    if (nivel === 4) {
      // Homofónico o muy simple
      patron1 = elegir(obtenerPatronesRitmicos(compasInfo.texto, 1, esCadenciaFinal || esSemicadencia, false));
      if (esCadenciaFinal || esSemicadencia || Math.random() < 0.72) {
        patron2 = [...patron1];
      } else {
        // Bajo en figura más larga (blancas/negras)
        patron2 = compasInfo.texto === '2/4' ? ['h'] : compasInfo.texto === '3/4' ? ['hd'] : ['h', 'h'];
      }
    } else {
      // Nivel 5: Estilo 80 Dictados a dos voces (contrapunto independiente, imitaciones, floreos, retardos)
      const p1Opciones = obtenerPatronesRitmicos(compasInfo.texto, 3, esCadenciaFinal || esSemicadencia, true);
      patron1 = elegir(p1Opciones);

      if (esCadenciaFinal) {
        patron2 = compasInfo.texto === '2/4' ? ['h'] : compasInfo.texto === '3/4' ? ['hd'] : compasInfo.texto === '6/8' ? ['hd'] : ['w'];
      } else if (c === 1 && compases[0]) {
        // Imitación rítmica en Voz 2 del compás 1 de Voz 1
        patron2 = compases[0].notasVoz1.map((n) => n.figuraId);
      } else if (patron1.length >= 4) {
        // Voz 1 más movida -> Voz 2 más reposada
        patron2 =
          compasInfo.texto === '2/4'
            ? ['q', 'q']
            : compasInfo.texto === '3/4'
            ? elegir([['h', 'q'], ['q', 'q', 'q']])
            : compasInfo.texto === '6/8'
            ? ['qd', 'qd']
            : elegir([['h', 'h'], ['h', 'q', 'q']]);
      } else {
        // Voz 1 más lenta -> Voz 2 hace contrapunto en corcheas/negras (notas de paso/floreo)
        const p2Opciones = obtenerPatronesRitmicos(compasInfo.texto, 2, false, true).filter((p) => p.length >= patron1.length);
        patron2 = elegir(p2Opciones.length > 0 ? p2Opciones : [['q', 'q']]);
      }
    }

    // Construir notas del Bajo (Voz 2) primero en base a la armonía y rango C2..D4 (grados -7..2 respecto a octBajo=3)
    const notas2Brutas = [];
    let off2 = 0;
    for (let i = 0; i < patron2.length; i++) {
      const fig = FIGURAS_VEX[patron2[i]];
      let alt2 = 0;
      let etiq2 = null;

      if (c === 0 && i === 0) {
        g2 = 0; // Tónica en bajo al empezar
      } else if (esCadenciaFinal && i === patron2.length - 1) {
        g2 = 0;
      } else if (esSemicadencia && i === patron2.length - 1) {
        g2 = 4 - 7; // Dominante en registro grave cómodo
        if (construirNotaDesdeGrado(tonalidad, g2, octBajo).midi < 43) g2 = 4;
      } else if (i === 0) {
        // Fundamental o 1ª inversión del acorde de la función
        const raiz = tonosAcorde[0];
        const tercera = tonosAcorde[1];
        const candidatos = [raiz, raiz - 7, tercera, tercera - 7].filter((g) => {
          const m = construirNotaDesdeGrado(tonalidad, g, octBajo).midi;
          return m >= 45 && m <= 60;
        });
        g2 = candidatos.length > 0 ? elegir(candidatos) : 0;
      } else {
        // Movimiento de paso o salto de 4ª/5ª/3ª dentro del acorde
        const cand = [-1, 1, -2, 2].map((d) => g2 + d).filter((g) => {
          const m = construirNotaDesdeGrado(tonalidad, g, octBajo).midi;
          return m >= 45 && m <= 60;
        });
        g2 = cand.length > 0 ? elegir(cand) : g2;
      }

      const gm2 = ((g2 % 7) + 7) % 7;
      if (tonalidad.modo === 'menor' && func === 'V' && gm2 === 6) {
        alt2 = 1;
      }
      if (c === 1 && nivel === 5 && i === 0) etiq2 = 'Imitación';

      const info2 = construirNotaDesdeGrado(tonalidad, g2, octBajo, alt2);
      notas2Brutas.push({
        id: `c${c}-v2-${i}`,
        ...info2,
        duracionVex: fig.baseDur,
        puntillo: fig.puntillo,
        figuraId: fig.id,
        negras: fig.negras,
        inicioEnCompas: off2,
        etiquetaPedagogica: etiq2,
      });
      off2 += fig.negras;
    }

    // Construir Voz 1 (Soprano) alineada armónica y contrapuntísticamente contra notas2Brutas
    const notas1Brutas = [];
    let off1 = 0;

    for (let i = 0; i < patron1.length; i++) {
      const fig = FIGURAS_VEX[patron1[i]];
      // Encontrar la nota de Voz 2 sonando en `off1`
      const notaBajoActiva =
        notas2Brutas.find((n2) => off1 >= n2.inicioEnCompas - 0.001 && off1 < n2.inicioEnCompas + n2.negras - 0.001) ||
        notas2Brutas[0];

      let mejorG1 = g1;
      let mejorAlt = 0;
      let etiq1 = null;

      if (c === 0 && i === 0) {
        // Arranque consonante (3ª o 5ª o 8ª por encima del bajo)
        const candInicio = [2, 4, 7].filter((g) => {
          const info = construirNotaDesdeGrado(tonalidad, g, octSoprano);
          return info.midi >= 60 && info.midi <= 77 && esConsonanciaArmonica(info.midi, notaBajoActiva.midi);
        });
        mejorG1 = candInicio.length > 0 ? elegir(candInicio) : 2;
      } else if (esCadenciaFinal && i === patron1.length - 1) {
        mejorG1 = 0;
        if (construirNotaDesdeGrado(tonalidad, 7, octSoprano).midi - notaBajoActiva.midi <= 16) {
          mejorG1 = Math.abs(g1 - 7) < Math.abs(g1 - 0) ? 7 : 0;
        }
        etiq1 = 'Cadencia final';
      } else {
        // Evaluar candidatos cercanos a g1 en rango C4..G5 (grados 0..10)
        const candidatos = [];
        for (let g = -1; g <= 10; g++) {
          let alt = 0;
          const gm = ((g % 7) + 7) % 7;
          if (tonalidad.modo === 'menor' && (func === 'V' || esCadenciaFinal) && gm === 6) {
            alt = 1;
          }
          if (nivel === 5 && func === 'V/V' && tonalidad.modo === 'mayor' && gm === 3) {
            alt = 1;
          }

          const infoCand = construirNotaDesdeGrado(tonalidad, g, octSoprano, alt);
          if (infoCand.midi < 60 || infoCand.midi > 79) continue;
          if (infoCand.midi <= notaBajoActiva.midi + 2) continue;

          // En parte fuerte exigir consonancia armónica (o retardo 4-3/7-6 en Nivel 5 si luego hay paso descendente)
          const esFuerte = i === 0 || off1 === 0 || off1 === 2;
          const consonante = esConsonanciaArmonica(infoCand.midi, notaBajoActiva.midi);
          const intMod = mod12(infoCand.midi - notaBajoActiva.midi);

          // Nivel 4: preferir 3as y 6as
          const es3ao6a = intMod === 3 || intMod === 4 || intMod === 8 || intMod === 9;

          if (esFuerte && !consonante) {
            // Permitir retardo 4-3 o 7-6 solo en Nivel 5 si mantiene la nota anterior (preparación)
            const esRetardoPosible =
              nivel === 5 &&
              prevV1 &&
              infoCand.midi === prevV1.midi &&
              (intMod === 5 || intMod === 10 || intMod === 11) &&
              i < patron1.length - 1;
            if (!esRetardoPosible) continue;
          }

          if (hayParalelasProhibidas(prevV1, prevV2, infoCand, notaBajoActiva)) continue;

          // Puntuación musical del candidato
          const distMel = Math.abs(g - g1);
          if (distMel > 4) continue;

          let score = 10 - distMel * 1.6;
          if (es3ao6a) score += 4.5;
          if (consonante) score += 2.5;
          // Preferir movimiento contrario respecto al bajo
          if (prevV1 && prevV2) {
            const d1 = Math.sign(infoCand.midi - prevV1.midi);
            const d2 = Math.sign(notaBajoActiva.midi - prevV2.midi);
            if (d1 !== 0 && d2 !== 0 && d1 === -d2) score += 3.5;
          }
          // Si venimos de una disonancia de retardo (4ª o 7ª), forzar resolución descendente por grado conjunto!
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
          // Respaldo seguro: 3ª o 6ª encima del bajo
          mejorG1 = Math.max(0, Math.min(9, g1 + (g1 <= 4 ? 1 : -1)));
        }
      }

      if (esSemicadencia && i === patron1.length - 1) etiq1 = 'Semicadencia';

      g1 = mejorG1;
      const info1 = construirNotaDesdeGrado(tonalidad, g1, octSoprano, mejorAlt);
      const notaObj1 = {
        id: `c${c}-v1-${i}`,
        ...info1,
        duracionVex: fig.baseDur,
        puntillo: fig.puntillo,
        figuraId: fig.id,
        negras: fig.negras,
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

export function generarDictadoRobles({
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
    ? generarDosVocesRobles(nivelInfo.nivel, tonalidad, compasInfo, compasesTotales)
    : generarMonodiaRobles(nivelInfo.nivel, tonalidad, compasInfo, compasesTotales);

  return {
    id: `robles-${Date.now()}`,
    nivel: nivelInfo.nivel,
    nivelInfo,
    tonalidad,
    compas: compasInfo,
    numCompases: compasesTotales,
    dosVoces: nivelInfo.dosVoces,
    compases,
  };
}

// Construye los eventos de reproducción para Todo, Fragmento A/B/C/D o Comprobación final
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

  // Añadir la primera nota/díada del compás siguiente como enlace (metodología Robles Ojeda)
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

// Crea la ficha vacía del alumno con SOLO la primera nota (o acorde inicial a 2 voces) de referencia
export function crearFichaVaciaAlumno(dictado) {
  return dictado.compases.map((comp, idx) => {
    if (idx === 0) {
      return {
        indice: 0,
        notasVoz1: comp.notasVoz1[0] ? [{ ...comp.notasVoz1[0], bloqueada: true }] : [],
        notasVoz2:
          dictado.dosVoces && comp.notasVoz2[0]
            ? [{ ...comp.notasVoz2[0], bloqueada: true }]
            : [],
      };
    }
    return {
      indice: idx,
      notasVoz1: [],
      notasVoz2: [],
    };
  });
}

// Evalúa la ficha interactiva del alumno compás a compás y voz a voz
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
        // Buscar coincidencia exacta o por índice en el compás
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

      // Contar sobre el máximo entre objetivo y respuesta (excluyendo la 1.ª nota dada si se desea, o contando todas)
      for (let i = 0; i < objNotas.length; i++) {
        const obj = objNotas[i];
        const resp = respNotas[i] || null;
        totalNotas += 1;
        if (resp && obj.midi === resp.midi) aciertosAltura += 1;
        if (resp && obj.figuraId === resp.figuraId) aciertosRitmo += 1;
        if (resp && obj.midi === resp.midi && obj.figuraId === resp.figuraId) aciertosExactos += 1;
      }
      // Penalizar notas extra sobrantes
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
