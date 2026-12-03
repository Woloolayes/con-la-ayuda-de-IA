// Renderizador SVG limpio de pentagrama musical en Clave de Sol
import { describirMidi, obtenerTonalidad } from './teoriaMusical.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}, texto = null) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) {
      el.setAttribute(k, String(v));
    }
  }
  if (texto !== null) {
    el.textContent = texto;
  }
  return el;
}

export function crearPentagramaSvg({
  notas = [],
  tonalidadId = 'do_mayor',
  indiceActivo = -1,
  evaluacion = null,
  mostrarNombres = false,
  compas = 4,
  alClickNota = null,
}) {
  const tonalidad = obtenerTonalidad(tonalidadId);
  const separacionLineas = 12;
  const medioPaso = separacionLineas / 2;
  const yLineaInferior = 86; // E4 (paso 2)

  const yDePaso = (paso) => yLineaInferior - (paso - 2) * medioPaso;

  const tieneArmadura = Boolean(tonalidad.armadura);
  const anchoInicioNotas = tieneArmadura ? 114 : 92;
  const anchoPasoNota = 48;
  const anchoMinimo = 560;
  const anchoTotal = Math.max(anchoMinimo, anchoInicioNotas + Math.max(1, notas.length) * anchoPasoNota + 32);
  const altoTotal = 148;

  const svg = svgEl('svg', {
    viewBox: `0 0 ${anchoTotal} ${altoTotal}`,
    class: 'staff-svg',
    role: 'img',
    'aria-label': 'Pentagrama musical en clave de sol',
  });

  // 5 líneas horizontales del pentagrama (E4=2, G4=4, B4=6, D5=8, F5=10)
  for (const pasoLinea of [2, 4, 6, 8, 10]) {
    const y = yDePaso(pasoLinea);
    svg.appendChild(
      svgEl('line', {
        x1: 16,
        y1: y,
        x2: anchoTotal - 16,
        y2: y,
        stroke: '#78716c',
        'stroke-width': 1.25,
      }),
    );
  }

  // Barra inicial
  svg.appendChild(
    svgEl('line', {
      x1: 16,
      y1: yDePaso(10),
      x2: 16,
      y2: yDePaso(2),
      stroke: '#44403c',
      'stroke-width': 2,
    }),
  );

  // Clave de Sol
  svg.appendChild(
    svgEl(
      'text',
      {
        x: 22,
        y: yDePaso(2) + 8,
        'font-size': '64',
        'font-family': 'Georgia, "Times New Roman", serif',
        fill: '#1c1917',
      },
      '𝄞',
    ),
  );

  // Armadura de clave (Sol Mayor: Fa#, Fa Mayor: Sib)
  let xCompas = 64;
  if (tonalidad.armadura) {
    const simbolo = tonalidad.armadura.tipo === '#' ? '♯' : '♭';
    tonalidad.armadura.pasos.forEach((pasoArm, idx) => {
      svg.appendChild(
        svgEl(
          'text',
          {
            x: xCompas + idx * 12,
            y: yDePaso(pasoArm) + 6,
            'font-size': '19',
            'font-weight': '700',
            fill: '#1c1917',
          },
          simbolo,
        ),
      );
    });
    xCompas += tonalidad.armadura.pasos.length * 14 + 4;
  }

  // Indicación de compás (4/4)
  svg.appendChild(
    svgEl(
      'text',
      {
        x: xCompas,
        y: yDePaso(8) + 5,
        'font-size': '17',
        'font-weight': '800',
        'font-family': 'var(--font-display)',
        fill: '#44403c',
      },
      String(compas),
    ),
  );
  svg.appendChild(
    svgEl(
      'text',
      {
        x: xCompas,
        y: yDePaso(4) + 5,
        'font-size': '17',
        'font-weight': '800',
        'font-family': 'var(--font-display)',
        fill: '#44403c',
      },
      '4',
    ),
  );

  // Mensaje sutil cuando todavía está vacío
  if (notas.length === 0) {
    svg.appendChild(
      svgEl(
        'text',
        {
          x: Math.round((anchoInicioNotas + anchoTotal - 20) / 2),
          y: yDePaso(6) + 5,
          'text-anchor': 'middle',
          'font-size': '13',
          'font-family': 'var(--font-sans)',
          fill: '#a8a29e',
        },
        'Pulsa las teclas del piano para escribir las notas aquí',
      ),
    );
    return svg;
  }

  let acumuladoCompas = 0;

  notas.forEach((nota, idx) => {
    const x = anchoInicioNotas + idx * anchoPasoNota;
    const desc = describirMidi(nota.midi, tonalidadId);
    const y = yDePaso(desc.paso);
    const tiempos = nota.tiempos || 1;

    // Color semántico según reproducción o evaluación
    let colorNota = '#1c1917';
    const evalNota = evaluacion?.[idx] || null;
    if (indiceActivo === idx) {
      colorNota = '#b45309';
    } else if (evalNota) {
      colorNota = evalNota.exacta ? '#047857' : '#b91c1c';
    }

    const grupo = svgEl('g', {
      style: alClickNota ? 'cursor: pointer' : undefined,
    });
    if (alClickNota) {
      grupo.addEventListener('click', () => alClickNota(idx, nota));
    }

    // Resaltado de reproducción activa
    if (indiceActivo === idx) {
      grupo.appendChild(
        svgEl('circle', {
          cx: x,
          cy: y,
          r: 14,
          fill: 'rgba(217, 119, 6, 0.16)',
          stroke: '#d97706',
          'stroke-width': 1.25,
        }),
      );
    }

    // Líneas adicionales (Do4 = paso 0, La5 = paso 12)
    if (desc.paso <= 0) {
      for (let p = 0; p >= desc.paso; p -= 2) {
        const yAd = yDePaso(p);
        grupo.appendChild(
          svgEl('line', {
            x1: x - 12,
            y1: yAd,
            x2: x + 12,
            y2: yAd,
            stroke: '#57534e',
            'stroke-width': 1.4,
          }),
        );
      }
    }
    if (desc.paso >= 12) {
      for (let p = 12; p <= desc.paso; p += 2) {
        const yAd = yDePaso(p);
        grupo.appendChild(
          svgEl('line', {
            x1: x - 12,
            y1: yAd,
            x2: x + 12,
            y2: yAd,
            stroke: '#57534e',
            'stroke-width': 1.4,
          }),
        );
      }
    }

    // Alteración accidental si no está cubierta por la armadura
    const cubiertaPorArmadura =
      tonalidad.armadura && tonalidad.armadura.pitchClasses.includes(desc.pc);
    if (desc.alteracion && !cubiertaPorArmadura) {
      grupo.appendChild(
        svgEl(
          'text',
          {
            x: x - 17,
            y: y + 5,
            'font-size': '16',
            'font-weight': '700',
            fill: colorNota,
          },
          desc.alteracion === '#' ? '♯' : '♭',
        ),
      );
    }

    // Cabeza de la nota (hueca si blanca, rellena si negra/corchea)
    const esBlanca = nota.figura === 'blanca';
    grupo.appendChild(
      svgEl('ellipse', {
        cx: x,
        cy: y,
        rx: 7,
        ry: 5.1,
        transform: `rotate(-18 ${x} ${y})`,
        fill: esBlanca ? '#ffffff' : colorNota,
        stroke: colorNota,
        'stroke-width': esBlanca ? 2.2 : 1.4,
      }),
    );

    // Plica (hacia arriba si paso < 6 [B4], hacia abajo si paso >= 6)
    const plicaAbajo = desc.paso >= 6;
    const xPlica = plicaAbajo ? x - 6.3 : x + 6.3;
    const yFinPlica = plicaAbajo ? y + 32 : y - 32;
    grupo.appendChild(
      svgEl('line', {
        x1: xPlica,
        y1: y,
        x2: xPlica,
        y2: yFinPlica,
        stroke: colorNota,
        'stroke-width': 1.7,
      }),
    );

    // Corchete si es corchea
    if (nota.figura === 'corchea') {
      const rutaCorchete = plicaAbajo
        ? `M ${xPlica} ${yFinPlica} Q ${xPlica + 9} ${yFinPlica - 8} ${xPlica + 6} ${yFinPlica - 19}`
        : `M ${xPlica} ${yFinPlica} Q ${xPlica + 10} ${yFinPlica + 9} ${xPlica + 6} ${yFinPlica + 19}`;
      grupo.appendChild(
        svgEl('path', {
          d: rutaCorchete,
          fill: 'none',
          stroke: colorNota,
          'stroke-width': 2.2,
          'stroke-linecap': 'round',
        }),
      );
    }

    // Etiqueta textual debajo del pentagrama (nombre o estado tras comprobar)
    if (evalNota) {
      const textoEstado = evalNota.exacta
        ? `✓ ${desc.nombreCorto}`
        : `✗ ${desc.nombreCorto}`;
      grupo.appendChild(
        svgEl(
          'text',
          {
            x,
            y: 132,
            'text-anchor': 'middle',
            'font-size': '10.5',
            'font-weight': '700',
            'font-family': 'var(--font-tabular)',
            fill: colorNota,
          },
          textoEstado,
        ),
      );
    } else if (mostrarNombres) {
      grupo.appendChild(
        svgEl(
          'text',
          {
            x,
            y: 132,
            'text-anchor': 'middle',
            'font-size': '10.5',
            'font-weight': '600',
            'font-family': 'var(--font-tabular)',
            fill: '#78716c',
          },
          desc.nombreCorto,
        ),
      );
    }

    svg.appendChild(grupo);

    // Línea divisoria de compás cada `compas` tiempos
    acumuladoCompas += tiempos;
    if (acumuladoCompas >= compas - 0.001 && idx < notas.length - 1) {
      acumuladoCompas = 0;
      const xBarra = x + anchoPasoNota / 2;
      svg.appendChild(
        svgEl('line', {
          x1: xBarra,
          y1: yDePaso(10),
          x2: xBarra,
          y2: yDePaso(2),
          stroke: '#78716c',
          'stroke-width': 1.3,
        }),
      );
    }
  });

  // Doble barra final si está evaluado
  if (evaluacion) {
    const xFin = anchoTotal - 18;
    svg.appendChild(
      svgEl('line', {
        x1: xFin - 4,
        y1: yDePaso(10),
        x2: xFin - 4,
        y2: yDePaso(2),
        stroke: '#44403c',
        'stroke-width': 1.25,
      }),
    );
    svg.appendChild(
      svgEl('line', {
        x1: xFin,
        y1: yDePaso(10),
        x2: xFin,
        y2: yDePaso(2),
        stroke: '#1c1917',
        'stroke-width': 3,
      }),
    );
  }

  return svg;
}
