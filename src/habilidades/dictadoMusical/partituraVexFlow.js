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

// Renderizador editorial de partituras con VexFlow (vía CDN) + tuplets + cursor + realce de voces + borrado ágil
import { asegurarVexFlow } from './cargadorCdn.js';
import { FIGURAS_VEX, resolverNotaDesdePasoVex } from './teoriaMusical.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

const COLOR_VOZ1_SOLO = '#1d4ed8'; // Azul real (distinto del verde/rojo de corrección)
const COLOR_VOZ2_SOLO = '#b45309'; // Ámbar conservatorio

function construirRellenoGhost(VF, negrasRestantes) {
  const ghosts = [];
  let rem = Math.round(negrasRestantes * 4) / 4;
  if (rem < 0.24) return ghosts;
  const pasos = [
    { negras: 4, dur: 'w' },
    { negras: 2, dur: 'h' },
    { negras: 1, dur: 'q' },
    { negras: 0.5, dur: '8' },
    { negras: 0.25, dur: '16' },
  ];
  for (const p of pasos) {
    while (rem >= p.negras - 0.005) {
      ghosts.push(new VF.GhostNote({ duration: p.dur }));
      rem -= p.negras;
    }
  }
  return ghosts;
}

function crearBeamSiProcede(VF, slice, gruposBeam, colorEstilo = null) {
  if (slice.length < 2) return [];
  const soloCorcheasOMenos = slice.every((n) => n.duration === '8' || n.duration === '16');
  try {
    if (soloCorcheasOMenos) {
      const b = new VF.Beam(slice, true);
      if (colorEstilo) {
        b.setStyle({ fillStyle: colorEstilo, strokeStyle: colorEstilo });
      }
      return [b];
    }
    const beams = VF.Beam.generateBeams(slice, { groups: gruposBeam });
    if (colorEstilo) {
      beams.forEach((b) => b.setStyle({ fillStyle: colorEstilo, strokeStyle: colorEstilo }));
    }
    return beams;
  } catch {
    return [];
  }
}

function construirVexNotes(VF, notas, clef, compasInfo, estadosEval = null, colorVozActiva = null) {
  const vfNotes = notas.map((n, idx) => {
    const durStr = n.duracionVex || 'q';
    const sn = new VF.StaveNote({
      clef,
      keys: [n.nombreVex],
      duration: durStr,
      auto_stem: true,
    });
    if (n.puntillo) {
      VF.Dot.buildAndAttach([sn], { all: true });
    }
    if (n.alteracionVisible) {
      sn.addModifier(new VF.Accidental(n.alteracionVisible), 0);
    }

    let colorFinal = colorVozActiva;
    if (estadosEval && estadosEval[idx]) {
      colorFinal = estadosEval[idx].exacta ? '#047857' : '#dc2626';
    }
    if (colorFinal) {
      sn.setStyle({ fillStyle: colorFinal, strokeStyle: colorFinal });
      if (typeof sn.setStemStyle === 'function') {
        sn.setStemStyle({ strokeStyle: colorFinal });
      }
      if (typeof sn.setFlagStyle === 'function') {
        sn.setFlagStyle({ fillStyle: colorFinal, strokeStyle: colorFinal });
      }
    }
    return sn;
  });

  // Relleno fantasma para alinear el ritmo en el compás
  const sumaNegras = notas.reduce((acc, n) => acc + (n.negras || 1), 0);
  const faltante = Math.max(0, compasInfo.negrasPorCompas - sumaNegras);
  const ghosts = construirRellenoGhost(VF, faltante);

  // Agrupación de barras y tuplets (tresillo, cinquillo, seisillo)
  const gruposBeam = compasInfo.ternario
    ? [new VF.Fraction(3, 8)]
    : [new VF.Fraction(1, 4)];

  const beams = [];
  const tuplets = [];
  let i = 0;

  while (i < notas.length) {
    const tup = notas[i].tuplet;
    if (tup && tup.id) {
      let j = i + 1;
      while (j < notas.length && notas[j].tuplet?.id === tup.id) {
        j += 1;
      }
      const sliceNotas = vfNotes.slice(i, j);
      const colorGrupo =
        estadosEval && estadosEval.slice(i, j).length > 0 ? null : colorVozActiva;

      beams.push(...crearBeamSiProcede(VF, sliceNotas, gruposBeam, colorGrupo));

      if (sliceNotas.length >= 2) {
        try {
          const tupletObj = new VF.Tuplet(sliceNotas, {
            num_notes: tup.numNotes || sliceNotas.length,
            notes_occupied: tup.notesOccupied || 2,
            ratioed: false,
            bracketed: true,
          });
          tuplets.push({ tuplet: tupletObj, color: colorGrupo });
        } catch {
          // Si VexFlow no acepta un grupo parcial incompleto durante la edición, ignorar el corchete
        }
      }
      i = j;
    } else {
      let j = i + 1;
      while (j < notas.length && !notas[j].tuplet?.id) {
        j += 1;
      }
      const sliceNotas = vfNotes.slice(i, j);
      const colorGrupo =
        estadosEval && estadosEval.slice(i, j).length > 0 ? null : colorVozActiva;

      if (sliceNotas.length >= 2) {
        try {
          const bs = VF.Beam.generateBeams(sliceNotas, { groups: gruposBeam });
          if (colorGrupo) {
            bs.forEach((b) => b.setStyle({ fillStyle: colorGrupo, strokeStyle: colorGrupo }));
          }
          beams.push(...bs);
        } catch {
          // ignorar
        }
      }
      i = j;
    }
  }

  return {
    vfNotes,
    allTickables: [...vfNotes, ...ghosts],
    beams,
    tuplets,
  };
}

function elegirCompasesPorFila(numCompases, compasInfo, anchoContenedor) {
  if (numCompases <= 2) return numCompases;
  const esMuyDenso = compasInfo.texto === '12/8';
  const esDenso = compasInfo.texto === '9/8';

  if (anchoContenedor < 640) {
    return 2;
  }
  if (esMuyDenso) {
    return 2;
  }
  if (esDenso) {
    return anchoContenedor >= 1060 ? 2 : 2;
  }
  if (anchoContenedor < 820) {
    return 2;
  }
  return 4;
}

export function renderizarPartituraVexFlow(
  contenedor,
  {
    dictado,
    modoVista = 'ficha', // 'ficha' | 'solucion'
    fichaAlumno = null,
    evaluacion = null,
    editorActivo = false,
    modoBorrar = false,
    modoAlteracion = 'auto',
    figuraEditor = 'q',
    voz1Activa = true,
    voz2Activa = true,
    alClickEnCompas = null,
    alClickEnNota = null,
    alBorrarNota = null,
  },
) {
  contenedor.innerHTML = '';

  const VF = window.Vex?.Flow;
  if (!VF) {
    const aviso = document.createElement('p');
    aviso.className = 'text-sm-muted';
    aviso.textContent = 'Cargando partitura musical (VexFlow)...';
    contenedor.appendChild(aviso);
    asegurarVexFlow().then((vf) => {
      if (!vf) {
        aviso.textContent = 'No se pudo cargar VexFlow desde el CDN. Comprueba la conexión a internet.';
      }
    });
    return { actualizarCursor: () => {} };
  }

  const numCompases = dictado.numCompases;
  const dosVoces = dictado.dosVoces;
  const anchoMedido = Math.round(contenedor.clientWidth || 1040);
  const compasesPorFila = elegirCompasesPorFila(numCompases, dictado.compas, anchoMedido);
  const numFilas = Math.ceil(numCompases / compasesPorFila);

  // Dimensionar el lienzo SVG al ancho real disponible para que quepa entero sin desplazamiento horizontal
  const anchoTotal = Math.max(660, Math.min(1260, anchoMedido > 320 ? anchoMedido - 12 : 1040));
  const margenIzq = dosVoces ? 26 : 14;
  const margenDer = 14;
  const anchoUtil = anchoTotal - margenIzq - margenDer;

  // Estados de realce cuando solo una voz está activa en modo 2 voces
  const soloVoz1 = dosVoces && voz1Activa && !voz2Activa;
  const soloVoz2 = dosVoces && !voz1Activa && voz2Activa;
  const colorV1 = soloVoz1 ? COLOR_VOZ1_SOLO : null;
  const colorV2 = soloVoz2 ? COLOR_VOZ2_SOLO : null;
  const opacidadV1 = soloVoz2 ? 0.28 : 1;
  const opacidadV2 = soloVoz1 ? 0.28 : 1;

  const distanciaVoces = 96;
  const altoFila = dosVoces ? 236 : 138;
  const altoTotal = numFilas * altoFila + 26;

  const renderer = new VF.Renderer(contenedor, VF.Renderer.Backends.SVG);
  renderer.resize(anchoTotal, altoTotal);
  const ctx = renderer.getContext();

  const svg = contenedor.querySelector('svg');
  if (svg) {
    svg.setAttribute('viewBox', `0 0 ${anchoTotal} ${altoTotal}`);
    svg.removeAttribute('width');
    svg.removeAttribute('height');
    svg.classList.add('vex-score-svg');
    svg.setAttribute(
      'aria-label',
      modoVista === 'solucion'
        ? 'Partitura solución del dictado musical'
        : 'Ficha de alumno en blanco con armadura y compás',
    );
    svg.addEventListener('contextmenu', (ev) => {
      if (modoVista === 'ficha' && alBorrarNota) {
        ev.preventDefault();
      }
    });
  }

  const medidasGeom = [];
  const notasFuente = modoVista === 'solucion' ? dictado.compases : fichaAlumno || [];

  const contarAlt = Math.abs(dictado.tonalidad.altCount || 0);
  const extraArmadura = contarAlt * 11;

  for (let c = 0; c < numCompases; c++) {
    const fila = Math.floor(c / compasesPorFila);
    const col = c % compasesPorFila;
    const inicioFila = fila * compasesPorFila;
    const enEstaFila = Math.min(compasesPorFila, numCompases - inicioFila);
    const esPrimeroFila = col === 0;
    const esUltimo = c === numCompases - 1;

    // Primer compás de la fila algo más ancho para clave, armadura y cifra de compás
    const anchoExtraCabecera = enEstaFila === 1 ? 0 : 72 + extraArmadura;
    const anchoRestoFila =
      enEstaFila === 1 ? 0 : (anchoUtil - anchoExtraCabecera) / enEstaFila;
    const anchoPrimeroFila =
      enEstaFila === 1 ? anchoUtil : anchoRestoFila + anchoExtraCabecera;

    const x = esPrimeroFila
      ? margenIzq
      : margenIzq + anchoPrimeroFila + (col - 1) * anchoRestoFila;
    const ancho = esPrimeroFila ? anchoPrimeroFila : anchoRestoFila;

    const yTreble = 26 + fila * altoFila;
    const yBass = yTreble + distanciaVoces;

    // Fondo sutil detrás del pentagrama de la voz aislada
    if (svg && dosVoces && (soloVoz1 || soloVoz2)) {
      const yFondo = soloVoz1 ? yTreble + 28 : yBass + 28;
      const bg = document.createElementNS(SVG_NS, 'rect');
      bg.setAttribute('x', String(x + 1));
      bg.setAttribute('y', String(yFondo));
      bg.setAttribute('width', String(Math.max(10, ancho - 2)));
      bg.setAttribute('height', '58');
      bg.setAttribute('rx', '3');
      bg.setAttribute(
        'fill',
        soloVoz1 ? 'rgba(29, 78, 216, 0.06)' : 'rgba(180, 83, 9, 0.07)',
      );
      bg.style.pointerEvents = 'none';
      svg.appendChild(bg);
    }

    const staveTreble = new VF.Stave(x, yTreble, ancho);
    if (esPrimeroFila) {
      staveTreble.addClef('treble').addKeySignature(dictado.tonalidad.vexKey);
      if (c === 0) {
        staveTreble.addTimeSignature(dictado.compas.texto);
      }
    }
    if (esUltimo) {
      staveTreble.setEndBarType(VF.Barline.type.END);
    }
    if (soloVoz1) {
      staveTreble.setStyle({ strokeStyle: COLOR_VOZ1_SOLO, fillStyle: COLOR_VOZ1_SOLO });
    } else if (soloVoz2) {
      staveTreble.setStyle({ strokeStyle: '#c7c2bc', fillStyle: '#c7c2bc' });
    }
    staveTreble.setContext(ctx).draw();

    let staveBass = null;
    if (dosVoces) {
      staveBass = new VF.Stave(x, yBass, ancho);
      if (esPrimeroFila) {
        staveBass.addClef('bass').addKeySignature(dictado.tonalidad.vexKey);
        if (c === 0) {
          staveBass.addTimeSignature(dictado.compas.texto);
        }
      }
      if (esUltimo) {
        staveBass.setEndBarType(VF.Barline.type.END);
      }
      if (soloVoz2) {
        staveBass.setStyle({ strokeStyle: COLOR_VOZ2_SOLO, fillStyle: COLOR_VOZ2_SOLO });
      } else if (soloVoz1) {
        staveBass.setStyle({ strokeStyle: '#c7c2bc', fillStyle: '#c7c2bc' });
      }
      staveBass.setContext(ctx).draw();

      if (esPrimeroFila) {
        new VF.StaveConnector(staveTreble, staveBass)
          .setType(VF.StaveConnector.type.BRACE)
          .setContext(ctx)
          .draw();
        new VF.StaveConnector(staveTreble, staveBass)
          .setType(VF.StaveConnector.type.SINGLE_LEFT)
          .setContext(ctx)
          .draw();

        // Etiquetas laterales claras para cada voz (resaltando la voz aislada)
        if (svg) {
          const crearTagVoz = (texto, yCenter, color, opacidad, activo) => {
            const t = document.createElementNS(SVG_NS, 'text');
            t.setAttribute('x', '10');
            t.setAttribute('y', String(yCenter));
            t.setAttribute('text-anchor', 'middle');
            t.setAttribute('font-size', activo ? '10' : '9');
            t.setAttribute('font-weight', activo ? '800' : '600');
            t.setAttribute('font-family', 'var(--font-sans)');
            t.setAttribute('fill', color);
            t.setAttribute('opacity', String(opacidad));
            t.textContent = texto;
            svg.appendChild(t);
          };
          crearTagVoz(
            'V1',
            staveTreble.getYForLine(2) + 3,
            soloVoz1 ? COLOR_VOZ1_SOLO : '#78716c',
            opacidadV1,
            soloVoz1,
          );
          crearTagVoz(
            'V2',
            staveBass.getYForLine(2) + 3,
            soloVoz2 ? COLOR_VOZ2_SOLO : '#78716c',
            opacidadV2,
            soloVoz2,
          );
        }
      }
      new VF.StaveConnector(staveTreble, staveBass)
        .setType(
          esUltimo
            ? VF.StaveConnector.type.BOLD_DOUBLE_RIGHT
            : VF.StaveConnector.type.SINGLE_RIGHT,
        )
        .setContext(ctx)
        .draw();
    }

    // Número de compás estilo cuaderno de conservatorio
    if (svg) {
      const numEl = document.createElementNS(SVG_NS, 'text');
      numEl.setAttribute('x', String(x + 6));
      numEl.setAttribute('y', String(yTreble + 16));
      numEl.setAttribute('font-size', '10');
      numEl.setAttribute('font-weight', '700');
      numEl.setAttribute('font-family', 'var(--font-tabular)');
      numEl.setAttribute('fill', '#a8a29e');
      numEl.textContent = String(c + 1);
      svg.appendChild(numEl);
    }

    const datosComp = notasFuente[c] || { notasVoz1: [], notasVoz2: [] };
    const evalComp = evaluacion?.detalleCompases?.[c] || null;
    const notasV1 = datosComp.notasVoz1 || [];
    const notasV2 = dosVoces ? datosComp.notasVoz2 || [] : [];

    const voicesParaFormatear = [];
    let resV1 = null;
    let resV2 = null;

    if (notasV1.length > 0) {
      resV1 = construirVexNotes(
        VF,
        notasV1,
        'treble',
        dictado.compas,
        modoVista === 'ficha' ? evalComp?.estadosVoz1 : null,
        colorV1,
      );
      const voice1 = new VF.Voice({
        num_beats: dictado.compas.num,
        beat_value: dictado.compas.den,
      }).setStrict(false);
      voice1.addTickables(resV1.allTickables);
      voicesParaFormatear.push({
        voice: voice1,
        stave: staveTreble,
        res: resV1,
        voz: 1,
        notas: notasV1,
        opacidad: opacidadV1,
        color: colorV1,
      });
    }

    if (dosVoces && notasV2.length > 0 && staveBass) {
      resV2 = construirVexNotes(
        VF,
        notasV2,
        'bass',
        dictado.compas,
        modoVista === 'ficha' ? evalComp?.estadosVoz2 : null,
        colorV2,
      );
      const voice2 = new VF.Voice({
        num_beats: dictado.compas.num,
        beat_value: dictado.compas.den,
      }).setStrict(false);
      voice2.addTickables(resV2.allTickables);
      voicesParaFormatear.push({
        voice: voice2,
        stave: staveBass,
        res: resV2,
        voz: 2,
        notas: notasV2,
        opacidad: opacidadV2,
        color: colorV2,
      });
    }

    const xInicioNotas = staveTreble.getNoteStartX();
    const anchoFormat = Math.max(60, x + ancho - xInicioNotas - 14);

    if (voicesParaFormatear.length > 0) {
      const formatter = new VF.Formatter();
      const voces = voicesParaFormatear.map((v) => v.voice);
      formatter.joinVoices(voces).format(voces, anchoFormat);

      for (const item of voicesParaFormatear) {
        const gVoz = typeof ctx.openGroup === 'function' ? ctx.openGroup(`dm-voz-${item.voz}`, `dm-c${c}-v${item.voz}`) : null;
        if (gVoz && item.opacidad < 1) {
          gVoz.setAttribute('opacity', String(item.opacidad));
        }

        item.voice.draw(ctx, item.stave);
        item.res.beams.forEach((b) => b.setContext(ctx).draw());
        item.res.tuplets.forEach(({ tuplet, color }) => {
          try {
            if (color && typeof tuplet.setContext === 'function') {
              ctx.save?.();
              ctx.setFillStyle?.(color);
              ctx.setStrokeStyle?.(color);
              tuplet.setContext(ctx).draw();
              ctx.restore?.();
            } else {
              tuplet.setContext(ctx).draw();
            }
          } catch {
            // ignorar
          }
        });

        if (gVoz && typeof ctx.closeGroup === 'function') {
          ctx.closeGroup();
        }

        // Hacer interactivas las notas: clic izquierdo escucha/borra (en modo goma), clic derecho borra siempre
        if (alClickEnNota || alBorrarNota) {
          item.res.vfNotes.forEach((vfNote, nIdx) => {
            const elemSvg = vfNote.getSVGElement?.();
            if (!elemSvg) return;

            elemSvg.classList.add('vex-note-interactive');
            if (modoVista === 'ficha' && modoBorrar && !evaluacion) {
              elemSvg.classList.add('is-delete-mode');
            }
            elemSvg.style.cursor = modoBorrar && modoVista === 'ficha' && !evaluacion ? 'pointer' : 'pointer';

            if (alClickEnNota) {
              elemSvg.addEventListener('click', (ev) => {
                ev.stopPropagation();
                alClickEnNota({
                  compasIdx: c,
                  voz: item.voz,
                  notaIdx: nIdx,
                  nota: item.notas[nIdx],
                });
              });
            }

            if (alBorrarNota && modoVista === 'ficha' && !evaluacion) {
              elemSvg.addEventListener('contextmenu', (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                alBorrarNota({
                  compasIdx: c,
                  voz: item.voz,
                  notaIdx: nIdx,
                  nota: item.notas[nIdx],
                });
              });
            }
          });
        }
      }
    }

    // Anotaciones pedagógicas discretas en Modo Solución
    if (modoVista === 'solucion' && svg && resV1) {
      let ultimaXTag = -999;
      notasV1.forEach((n, nIdx) => {
        if (n.etiquetaPedagogica && resV1.vfNotes[nIdx]) {
          const nx = resV1.vfNotes[nIdx].getAbsoluteX();
          if (nx - ultimaXTag < 42) return;
          ultimaXTag = nx;
          const tagEl = document.createElementNS(SVG_NS, 'text');
          tagEl.setAttribute('x', String(nx));
          tagEl.setAttribute('y', String(yTreble + 14));
          tagEl.setAttribute('font-size', '9.5');
          tagEl.setAttribute('font-weight', '600');
          tagEl.setAttribute('font-family', 'var(--font-sans)');
          tagEl.setAttribute('fill', soloVoz1 ? COLOR_VOZ1_SOLO : '#b45309');
          tagEl.setAttribute('opacity', String(opacidadV1));
          tagEl.textContent = n.etiquetaPedagogica;
          svg.appendChild(tagEl);
        }
      });
    }

    medidasGeom.push({
      compasIdx: c,
      x,
      xInicioNotas,
      xFin: x + ancho,
      yTopCursor: staveTreble.getYForLine(0) - 14,
      yBottomCursor: (staveBass || staveTreble).getYForLine(4) + 14,
      staveTreble,
      staveBass,
      xsV1: resV1 ? resV1.vfNotes.map((vn, idx) => ({ x: vn.getAbsoluteX(), inicio: notasV1[idx].inicioEnCompas })) : [],
      xsV2: resV2 ? resV2.vfNotes.map((vn, idx) => ({ x: vn.getAbsoluteX(), inicio: notasV2[idx].inicioEnCompas })) : [],
    });
  }

  // Capa de cursor de reproducción en tiempo real
  let cursorBox = null;
  let cursorLine = null;
  if (svg) {
    cursorBox = document.createElementNS(SVG_NS, 'rect');
    cursorBox.setAttribute('rx', '4');
    cursorBox.setAttribute('fill', 'rgba(217, 119, 6, 0.12)');
    cursorBox.setAttribute('stroke', 'rgba(217, 119, 6, 0.45)');
    cursorBox.setAttribute('stroke-width', '1.25');
    cursorBox.style.display = 'none';
    cursorBox.style.pointerEvents = 'none';

    cursorLine = document.createElementNS(SVG_NS, 'line');
    cursorLine.setAttribute('stroke', '#b45309');
    cursorLine.setAttribute('stroke-width', '2.5');
    cursorLine.setAttribute('stroke-linecap', 'round');
    cursorLine.style.display = 'none';
    cursorLine.style.pointerEvents = 'none';

    svg.appendChild(cursorBox);
    svg.appendChild(cursorLine);
  }

  const actualizarCursor = (pos) => {
    if (!cursorBox || !cursorLine) return;
    if (!pos || pos.compasIdx === undefined || pos.compasIdx < 0) {
      cursorBox.style.display = 'none';
      cursorLine.style.display = 'none';
      return;
    }
    const g = medidasGeom[pos.compasIdx];
    if (!g) return;

    cursorBox.setAttribute('x', String(g.x + 2));
    cursorBox.setAttribute('y', String(g.yTopCursor));
    cursorBox.setAttribute('width', String(g.xFin - g.x - 4));
    cursorBox.setAttribute('height', String(g.yBottomCursor - g.yTopCursor));
    cursorBox.style.display = 'block';

    const inicioCompas = pos.inicioEnCompas ?? 0;
    let xCursor =
      g.xInicioNotas +
      (inicioCompas / dictado.compas.negrasPorCompas) * (g.xFin - g.xInicioNotas - 14);
    const listaXs = g.xsV1.length > 0 ? g.xsV1 : g.xsV2;
    if (listaXs.length > 0) {
      const exacta = listaXs.find((item) => Math.abs(item.inicio - inicioCompas) < 0.04);
      if (exacta) xCursor = exacta.x + 5;
    }

    cursorLine.setAttribute('x1', String(xCursor));
    cursorLine.setAttribute('y1', String(g.yTopCursor + 2));
    cursorLine.setAttribute('x2', String(xCursor));
    cursorLine.setAttribute('y2', String(g.yBottomCursor - 2));
    cursorLine.style.display = 'block';
  };

  // Interacción directa sobre el pentagrama VexFlow (Editor Interactivo)
  if (svg && editorActivo && modoVista === 'ficha' && alClickEnCompas) {
    const ghostGroup = document.createElementNS(SVG_NS, 'g');
    ghostGroup.style.display = 'none';
    ghostGroup.style.pointerEvents = 'none';

    const ghostHead = document.createElementNS(SVG_NS, 'ellipse');
    ghostHead.setAttribute('rx', '6.5');
    ghostHead.setAttribute('ry', '4.5');
    ghostHead.setAttribute('fill', 'rgba(180, 83, 9, 0.35)');
    ghostHead.setAttribute('stroke', '#b45309');
    ghostHead.setAttribute('stroke-width', '1.5');

    const ghostLabel = document.createElementNS(SVG_NS, 'text');
    ghostLabel.setAttribute('font-size', '11');
    ghostLabel.setAttribute('font-weight', '700');
    ghostLabel.setAttribute('font-family', 'var(--font-tabular)');
    ghostLabel.setAttribute('fill', '#92400e');

    ghostGroup.appendChild(ghostHead);
    ghostGroup.appendChild(ghostLabel);
    svg.appendChild(ghostGroup);

    const detectarPunto = (ev) => {
      const ctm = svg.getScreenCTM();
      if (!ctm) return null;
      const pt = svg.createSVGPoint();
      pt.x = ev.clientX;
      pt.y = ev.clientY;
      const p = pt.matrixTransform(ctm.inverse());

      const g = medidasGeom.find(
        (m) =>
          p.x >= m.x &&
          p.x <= m.xFin &&
          p.y >= m.yTopCursor - 18 &&
          p.y <= m.yBottomCursor + 18,
      );
      if (!g) return null;

      let voz = 1;
      let stave = g.staveTreble;
      if (dosVoces && g.staveBass) {
        const midY = (g.staveTreble.getYForLine(4) + g.staveBass.getYForLine(0)) / 2;
        if (p.y > midY) {
          voz = 2;
          stave = g.staveBass;
        }
      }

      const spacing = stave.getSpacingBetweenLines() || 10;
      const yTop = stave.getYForLine(0);
      const halfStep = spacing / 2;
      const deltaPasos = Math.round((p.y - yTop) / halfStep);
      const deltaClamped = Math.max(-4, Math.min(12, deltaPasos));
      const ySnapped = yTop + deltaClamped * halfStep;

      const pasoLineaSup = voz === 2 ? 26 : 38;
      const pasoAbsoluto = pasoLineaSup - deltaClamped;
      const infoNota = resolverNotaDesdePasoVex(pasoAbsoluto, dictado.tonalidad, modoAlteracion);

      return {
        compasIdx: g.compasIdx,
        voz,
        xPreview: Math.max(g.xInicioNotas + 8, Math.min(g.xFin - 16, p.x)),
        yPreview: ySnapped,
        infoNota,
      };
    };

    svg.style.cursor = 'crosshair';
    svg.addEventListener('mousemove', (ev) => {
      const det = detectarPunto(ev);
      if (!det) {
        ghostGroup.style.display = 'none';
        return;
      }
      ghostGroup.style.display = 'block';
      ghostHead.setAttribute('cx', String(det.xPreview));
      ghostHead.setAttribute('cy', String(det.yPreview));
      ghostLabel.setAttribute('x', String(det.xPreview + 11));
      ghostLabel.setAttribute('y', String(det.yPreview + 4));
      const fig = FIGURAS_VEX[figuraEditor] || FIGURAS_VEX.q;
      ghostLabel.textContent = `${det.infoNota.nombreLegible} · ${fig.nombre}`;
    });

    svg.addEventListener('mouseleave', () => {
      ghostGroup.style.display = 'none';
    });

    svg.addEventListener('click', (ev) => {
      const det = detectarPunto(ev);
      if (!det) return;
      alClickEnCompas({
        compasIdx: det.compasIdx,
        voz: det.voz,
        infoNota: det.infoNota,
      });
    });
  } else if (svg && modoBorrar && modoVista === 'ficha' && !evaluacion) {
    svg.style.cursor = 'not-allowed';
  }

  return { actualizarCursor };
}
