// Teoría musical, escalas, generación de dictados y evaluación para el Simulador de Dictado Musical

export const FIGURAS = {
  blanca: { id: 'blanca', nombre: 'Blanca', tiempos: 2, simbolo: '𝅗𝅥' },
  negra: { id: 'negra', nombre: 'Negra', tiempos: 1, simbolo: '𝅘𝅥' },
  corchea: { id: 'corchea', nombre: 'Corchea', tiempos: 0.5, simbolo: '𝅘𝅥𝅮' },
};

export const LISTA_FIGURAS = [FIGURAS.blanca, FIGURAS.negra, FIGURAS.corchea];

export const TONALIDADES = [
  {
    id: 'do_mayor',
    nombre: 'Do Mayor (Do4–Do5)',
    descripcion: 'Escala natural básica sin alteraciones',
    armadura: null,
    tonicaMidi: 60,
    acordeTonica: [60, 64, 67, 72],
    midis: [60, 62, 64, 65, 67, 69, 71, 72],
  },
  {
    id: 'do_mayor_ext',
    nombre: 'Do Mayor extendida (Do4–Sol5)',
    descripcion: 'Registro amplio sobre todo el pentagrama',
    armadura: null,
    tonicaMidi: 60,
    acordeTonica: [60, 64, 67, 72],
    midis: [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79],
  },
  {
    id: 'sol_mayor',
    nombre: 'Sol Mayor (1 sostenido: Fa♯)',
    descripcion: 'Armadura con Fa♯ en quinta línea',
    armadura: { tipo: '#', pasos: [10], pitchClasses: [6] },
    tonicaMidi: 67,
    acordeTonica: [67, 71, 74, 79],
    midis: [62, 64, 66, 67, 69, 71, 72, 74, 76, 78, 79],
  },
  {
    id: 'fa_mayor',
    nombre: 'Fa Mayor (1 bemol: Si♭)',
    descripcion: 'Armadura con Si♭ en tercera línea',
    armadura: { tipo: 'b', pasos: [6], pitchClasses: [10] },
    tonicaMidi: 65,
    acordeTonica: [65, 69, 72, 77],
    midis: [60, 62, 64, 65, 67, 69, 70, 72, 74, 76, 77],
  },
  {
    id: 'pentatonica',
    nombre: 'Pentatónica de Do Mayor',
    descripcion: 'Do, Re, Mi, Sol, La — ideal para oído inicial',
    armadura: null,
    tonicaMidi: 60,
    acordeTonica: [60, 64, 67, 72],
    midis: [60, 62, 64, 67, 69, 72, 74, 76],
  },
  {
    id: 'cromatica',
    nombre: 'Cromática (con sostenidos)',
    descripcion: 'Incluye las 12 notas y alteraciones accidentales',
    armadura: null,
    tonicaMidi: 60,
    acordeTonica: [60, 64, 67, 72],
    midis: [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76],
  },
];

export const MODOS_DICTADO = [
  { id: 'melodico', nombre: 'Solo melódico', descripcion: 'Todas negras: enfocado en afinación e intervalos' },
  { id: 'melodico_ritmico', nombre: 'Melódico + rítmico', descripcion: 'Combina blancas, negras y corcheas' },
  { id: 'intervalos', nombre: 'Intervalos', descripcion: 'Dictado de 2 notas con análisis del intervalo' },
];

// Mapa de clase tonal (0..11) -> { pasoDiatonicoBase (0=Do..6=Si), alteracion }
const SPELLINGS_SHARP = [
  { nom: 'Do', pasoBase: 0, alt: null },
  { nom: 'Do♯', pasoBase: 0, alt: '#' },
  { nom: 'Re', pasoBase: 1, alt: null },
  { nom: 'Re♯', pasoBase: 1, alt: '#' },
  { nom: 'Mi', pasoBase: 2, alt: null },
  { nom: 'Fa', pasoBase: 3, alt: null },
  { nom: 'Fa♯', pasoBase: 3, alt: '#' },
  { nom: 'Sol', pasoBase: 4, alt: null },
  { nom: 'Sol♯', pasoBase: 4, alt: '#' },
  { nom: 'La', pasoBase: 5, alt: null },
  { nom: 'La♯', pasoBase: 5, alt: '#' },
  { nom: 'Si', pasoBase: 6, alt: null },
];

const SPELLINGS_FLAT = [
  { nom: 'Do', pasoBase: 0, alt: null },
  { nom: 'Re♭', pasoBase: 1, alt: 'b' },
  { nom: 'Re', pasoBase: 1, alt: null },
  { nom: 'Mi♭', pasoBase: 2, alt: 'b' },
  { nom: 'Mi', pasoBase: 2, alt: null },
  { nom: 'Fa', pasoBase: 3, alt: null },
  { nom: 'Sol♭', pasoBase: 4, alt: 'b' },
  { nom: 'Sol', pasoBase: 4, alt: null },
  { nom: 'La♭', pasoBase: 5, alt: 'b' },
  { nom: 'La', pasoBase: 5, alt: null },
  { nom: 'Si♭', pasoBase: 6, alt: 'b' },
  { nom: 'Si', pasoBase: 6, alt: null },
];

export function obtenerTonalidad(tonalidadId) {
  return TONALIDADES.find((t) => t.id === tonalidadId) || TONALIDADES[0];
}

export function describirMidi(midi, tonalidadId = 'do_mayor') {
  const octava = Math.floor(midi / 12) - 1;
  const pc = ((midi % 12) + 12) % 12;
  const usarBemoles = tonalidadId === 'fa_mayor';
  const info = (usarBemoles ? SPELLINGS_FLAT : SPELLINGS_SHARP)[pc];
  // Paso diatónico relativo a Do4 (paso 0 = Do4, 2 = Mi4, 4 = Sol4, 6 = Si4, 10 = Fa5)
  const paso = (octava - 4) * 7 + info.pasoBase;
  return {
    midi,
    octava,
    pc,
    nombreCorto: info.nom,
    nombre: `${info.nom}${octava}`,
    paso,
    alteracion: info.alt,
  };
}

export function frecuenciaDesdeMidi(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Genera las teclas del piano desde Do4 (60) hasta Sol5 (79)
export function construirTecladoPiano(tonalidadId = 'do_mayor') {
  const teclas = [];
  const pcsNegras = new Set([1, 3, 6, 8, 10]);
  for (let midi = 60; midi <= 79; midi++) {
    const pc = midi % 12;
    const desc = describirMidi(midi, tonalidadId);
    teclas.push({
      ...desc,
      esNegra: pcsNegras.has(pc),
    });
  }
  return teclas;
}

const NOMBRES_INTERVALO = {
  0: 'Unísono justo',
  1: '2ª menor',
  2: '2ª mayor',
  3: '3ª menor',
  4: '3ª mayor',
  5: '4ª justa',
  6: 'Tritono (4ª aum. / 5ª dism.)',
  7: '5ª justa',
  8: '6ª menor',
  9: '6ª mayor',
  10: '7ª menor',
  11: '7ª mayor',
  12: '8ª justa',
};

export function describirIntervalo(midiA, midiB) {
  const diff = midiB - midiA;
  const abs = Math.abs(diff);
  const base = NOMBRES_INTERVALO[abs] || `${abs} semitonos`;
  if (diff === 0) return base;
  return `${base} ${diff > 0 ? 'ascendente' : 'descendente'}`;
}

function elegirAleatorio(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

export function generarDictado({
  tonalidadId = 'do_mayor',
  modo = 'melodico',
  longitud = 6,
}) {
  const tonalidad = obtenerTonalidad(tonalidadId);
  const escala = tonalidad.midis;

  if (modo === 'intervalos') {
    const idx1 = Math.floor(Math.random() * escala.length);
    const candidatos = escala.filter((m, idx) => idx !== idx1 && Math.abs(m - escala[idx1]) <= 12);
    const m1 = escala[idx1];
    const m2 = elegirAleatorio(candidatos.length > 0 ? candidatos : escala);
    return [
      { midi: m1, figura: 'blanca', tiempos: FIGURAS.blanca.tiempos },
      { midi: m2, figura: 'blanca', tiempos: FIGURAS.blanca.tiempos },
    ];
  }

  // Generar figuras rítmicas musicales si el modo incluye ritmo
  const figuras = [];
  if (modo === 'melodico_ritmico') {
    let i = 0;
    while (i < longitud) {
      const restantes = longitud - i;
      const r = Math.random();
      if (restantes >= 2 && r < 0.28) {
        figuras.push('corchea', 'corchea');
        i += 2;
      } else if (i === longitud - 1 && r < 0.55) {
        figuras.push('blanca');
        i += 1;
      } else if (r < 0.2) {
        figuras.push('blanca');
        i += 1;
      } else {
        figuras.push('negra');
        i += 1;
      }
    }
  } else {
    for (let i = 0; i < longitud; i++) {
      figuras.push('negra');
    }
  }

  // Generar contorno melódico natural
  const inicioCandidatos = escala.filter((m) =>
    tonalidad.acordeTonica.some((t) => t % 12 === m % 12),
  );
  let idxActual = escala.indexOf(
    elegirAleatorio(inicioCandidatos.length > 0 ? inicioCandidatos : escala),
  );
  if (idxActual < 0) idxActual = 0;

  const notas = [];
  for (let i = 0; i < longitud; i++) {
    const esUltima = i === longitud - 1;
    if (i > 0) {
      if (esUltima) {
        // Tender a resolver cerca de la tónica o grado estable
        const cercanasTonica = escala
          .map((m, idx) => ({ m, idx }))
          .filter(
            (item) =>
              item.m % 12 === tonalidad.tonicaMidi % 12 && Math.abs(item.idx - idxActual) <= 4,
          );
        if (cercanasTonica.length > 0 && Math.random() < 0.75) {
          idxActual = elegirAleatorio(cercanasTonica).idx;
        } else {
          const paso = Math.random() < 0.5 ? -1 : 1;
          idxActual = Math.max(0, Math.min(escala.length - 1, idxActual + paso));
        }
      } else {
        const tirada = Math.random();
        let salto = 0;
        if (tirada < 0.7) {
          salto = Math.random() < 0.5 ? -1 : 1;
        } else if (tirada < 0.92) {
          salto = Math.random() < 0.5 ? -2 : 2;
        } else {
          salto = elegirAleatorio([-3, 3, -4, 4]);
        }
        let siguiente = idxActual + salto;
        if (siguiente < 0 || siguiente >= escala.length) {
          siguiente = idxActual - salto;
        }
        idxActual = Math.max(0, Math.min(escala.length - 1, siguiente));
      }
    }

    const fig = figuras[i];
    notas.push({
      midi: escala[idxActual],
      figura: fig,
      tiempos: FIGURAS[fig].tiempos,
    });
  }

  return notas;
}

export function evaluarDictado(objetivo, respuesta, modo = 'melodico') {
  const total = Math.max(objetivo.length, respuesta.length);
  const incluyeRitmo = modo === 'melodico_ritmico';

  let aciertosAltura = 0;
  let aciertosRitmo = 0;
  let aciertosExactos = 0;
  let sumaPuntos = 0;

  const detalle = Array.from({ length: total }, (_, idx) => {
    const esp = objetivo[idx] || null;
    const resp = respuesta[idx] || null;
    const alturaOk = Boolean(esp && resp && esp.midi === resp.midi);
    const ritmoOk = !incluyeRitmo || Boolean(esp && resp && esp.figura === resp.figura);
    const exacta = alturaOk && ritmoOk;

    if (alturaOk) aciertosAltura += 1;
    if (ritmoOk && esp && resp) aciertosRitmo += 1;
    if (exacta) aciertosExactos += 1;

    if (incluyeRitmo) {
      sumaPuntos += (alturaOk ? 0.7 : 0) + (ritmoOk && esp && resp ? 0.3 : 0);
    } else {
      sumaPuntos += alturaOk ? 1 : 0;
    }

    return {
      indice: idx,
      esperada: esp,
      respuesta: resp,
      alturaOk,
      ritmoOk,
      exacta,
    };
  });

  const scorePercent = total > 0 ? Math.round((100 * sumaPuntos) / total) : 0;
  return {
    total: objetivo.length,
    aciertosAltura,
    aciertosRitmo,
    aciertosExactos,
    scorePercent,
    detalle,
  };
}
