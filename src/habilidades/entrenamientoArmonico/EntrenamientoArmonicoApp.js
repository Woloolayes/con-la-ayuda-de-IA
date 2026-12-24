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

import { obtenerEstadisticasHabilidad } from '../../utils/almacenamiento.js';
import { h, reemplazarContenido } from '../../utils/dom.js';
import { icono } from '../../utils/iconos.js';
import { estaSilenciado, sonarAcierto, sonarFallo } from '../../utils/sonido.js';
import {
  asegurarAudioListo,
  detenerReproduccionPiano,
  reproducirAcordePiano,
  reproducirProgresionPiano,
  sonarNotaPiano,
  suscribirEstadoAudio,
} from '../dictadoMusical/audioPiano.js';
import { asegurarToneJs, asegurarVexFlow } from '../dictadoMusical/cargadorCdn.js';
import {
  ETIQUETAS_FUNCION,
  NIVELES_ARMONIA,
  evaluarConstruccionAcorde,
  generarEjercicioAcorde,
  generarEjercicioProgresion,
} from './motorArmonico.js';

// Teclado interactivo de 2 octavas (Do3 / MIDI 48 hasta Do5 / MIDI 72)
const TECLAS_BLANCAS = [
  { midi: 48, nombre: 'Do3', nombreCorto: 'Do', pc: 0 },
  { midi: 50, nombre: 'Re3', nombreCorto: 'Re', pc: 2 },
  { midi: 52, nombre: 'Mi3', nombreCorto: 'Mi', pc: 4 },
  { midi: 53, nombre: 'Fa3', nombreCorto: 'Fa', pc: 5 },
  { midi: 55, nombre: 'Sol3', nombreCorto: 'Sol', pc: 7 },
  { midi: 57, nombre: 'La3', nombreCorto: 'La', pc: 9 },
  { midi: 59, nombre: 'Si3', nombreCorto: 'Si', pc: 11 },
  { midi: 60, nombre: 'Do4', nombreCorto: 'Do', pc: 0 },
  { midi: 62, nombre: 'Re4', nombreCorto: 'Re', pc: 2 },
  { midi: 64, nombre: 'Mi4', nombreCorto: 'Mi', pc: 4 },
  { midi: 65, nombre: 'Fa4', nombreCorto: 'Fa', pc: 5 },
  { midi: 67, nombre: 'Sol4', nombreCorto: 'Sol', pc: 7 },
  { midi: 69, nombre: 'La4', nombreCorto: 'La', pc: 9 },
  { midi: 71, nombre: 'Si4', nombreCorto: 'Si', pc: 11 },
  { midi: 72, nombre: 'Do5', nombreCorto: 'Do', pc: 0 },
];

// Posición porcentual exacta sobre el borde entre teclas blancas (15 blancas en total)
const TECLAS_NEGRAS = [
  { midi: 49, nombre: 'Do♯3', etiqueta: '♯', pc: 1, borde: 1 },
  { midi: 51, nombre: 'Re♯3', etiqueta: '♯', pc: 3, borde: 2 },
  { midi: 54, nombre: 'Fa♯3', etiqueta: '♯', pc: 6, borde: 4 },
  { midi: 56, nombre: 'Sol♯3', etiqueta: '♯', pc: 8, borde: 5 },
  { midi: 58, nombre: 'La♯3', etiqueta: '♯', pc: 10, borde: 6 },
  { midi: 61, nombre: 'Do♯4', etiqueta: '♯', pc: 1, borde: 8 },
  { midi: 63, nombre: 'Re♯4', etiqueta: '♯', pc: 3, borde: 9 },
  { midi: 66, nombre: 'Fa♯4', etiqueta: '♯', pc: 6, borde: 11 },
  { midi: 68, nombre: 'Sol♯4', etiqueta: '♯', pc: 8, borde: 12 },
  { midi: 70, nombre: 'La♯4', etiqueta: '♯', pc: 10, borde: 13 },
];

const INFO_TECLA_POR_MIDI = new Map();
for (const t of [...TECLAS_BLANCAS, ...TECLAS_NEGRAS]) {
  INFO_TECLA_POR_MIDI.set(t.midi, t);
}

function mod12(n) {
  return ((n % 12) + 12) % 12;
}

function construirStaveNote(VF, notas, clave, midiRest) {
  if (!notas || notas.length === 0) {
    return new VF.StaveNote({
      clef: clave,
      keys: [midiRest],
      duration: 'wr',
    });
  }
  const ordenadas = [...notas].sort((a, b) => a.midi - b.midi);
  const staveNote = new VF.StaveNote({
    clef: clave,
    keys: ordenadas.map((n) => n.vexKey),
    duration: 'w',
  });
  ordenadas.forEach((n, idx) => {
    if (n.vexAcc) {
      staveNote.addModifier(new VF.Accidental(n.vexAcc), idx);
    }
  });
  return staveNote;
}

async function dibujarPartituraGranPentagrama(contenedor, acordesLista, { etiquetaSuperior = null } = {}) {
  if (!contenedor) return;
  reemplazarContenido(
    contenedor,
    h('p', { className: 'text-xs-muted', style: { textAlign: 'center', margin: '0.4rem 0' } }, 'Cargando partitura...'),
  );
  const VF = await asegurarVexFlow();
  if (!contenedor.isConnected) return;
  if (!VF) {
    reemplazarContenido(
      contenedor,
      h('p', { className: 'text-xs-muted', style: { textAlign: 'center', margin: '0.4rem 0' } }, 'No se pudo cargar la partitura sin conexión.'),
    );
    return;
  }

  try {
    const nAcordes = Math.max(1, acordesLista.length);
    const ancho = Math.max(360, Math.min(720, 150 + nAcordes * 135));
    const alto = 215;

    const divRender = h('div', { style: { width: '100%', textAlign: 'center' } });
    reemplazarContenido(contenedor, divRender);

    const renderer = new VF.Renderer(divRender, VF.Renderer.Backends.SVG);
    renderer.resize(ancho, alto);
    const ctx = renderer.getContext();

    const staveX = 18;
    const staveW = ancho - 36;
    const treble = new VF.Stave(staveX, 24, staveW);
    treble.addClef('treble').setContext(ctx).draw();

    const bass = new VF.Stave(staveX, 108, staveW);
    bass.addClef('bass').setContext(ctx).draw();

    new VF.StaveConnector(treble, bass).setType(VF.StaveConnector.type.BRACE).setContext(ctx).draw();
    new VF.StaveConnector(treble, bass).setType(VF.StaveConnector.type.SINGLE_LEFT).setContext(ctx).draw();
    new VF.StaveConnector(treble, bass).setType(VF.StaveConnector.type.SINGLE_RIGHT).setContext(ctx).draw();

    const notasAgudas = [];
    const notasGraves = [];

    for (const ac of acordesLista) {
      const voicing = ac?.notasVoicing || [];
      const agudas = voicing.filter((n) => n.midi >= 60);
      const graves = voicing.filter((n) => n.midi < 60);
      notasAgudas.push(construirStaveNote(VF, agudas, 'treble', 'b/4'));
      notasGraves.push(construirStaveNote(VF, graves, 'bass', 'd/3'));
    }

    const totalBeats = nAcordes * 4;
    const voiceTreble = new VF.Voice({ num_beats: totalBeats, beat_value: 4 }).setStrict(false);
    voiceTreble.addTickables(notasAgudas);

    const voiceBass = new VF.Voice({ num_beats: totalBeats, beat_value: 4 }).setStrict(false);
    voiceBass.addTickables(notasGraves);

    new VF.Formatter()
      .joinVoices([voiceTreble])
      .joinVoices([voiceBass])
      .format([voiceTreble, voiceBass], Math.max(180, staveW - 72));

    voiceTreble.draw(ctx, treble);
    voiceBass.draw(ctx, bass);

    const svg = divRender.querySelector('svg');
    if (svg) {
      svg.classList.add('harmony-score-svg');
      svg.setAttribute('viewBox', `0 0 ${ancho} ${alto}`);
      svg.removeAttribute('width');
      svg.removeAttribute('height');
    }

    if (etiquetaSuperior) {
      contenedor.insertBefore(
        h(
          'p',
          {
            className: 'text-xs-muted',
            style: { textAlign: 'center', marginBottom: '0.25rem', fontWeight: '600', color: 'var(--stone-700)' },
          },
          etiquetaSuperior,
        ),
        divRender,
      );
    }
  } catch {
    reemplazarContenido(
      contenedor,
      h('p', { className: 'text-xs-muted', style: { textAlign: 'center', margin: '0.4rem 0' } }, 'No se pudo dibujar la partitura de este voicing.'),
    );
  }
}

export function EntrenamientoArmonicoApp({
  usuarioActivo,
  historialHabilidades = [],
  alGuardarResultado,
  alActivarSonidoGlobal,
  alVolver,
}) {
  let historialLocal = [...historialHabilidades];
  let destruido = false;
  let timerBucle = null;

  // Estado general
  let area = 'acordes'; // 'acordes' | 'progresiones'
  let nivel = 1;
  let instrumento = 'orquesta'; // 'piano' | 'cuerdas' | 'orquesta'
  let mostrarPartitura = false;
  let aciertosSesion = 0;
  let intentosSesion = 0;

  // Estado Área 1 (Acordes)
  let submodoAcordes = 'reconocer'; // 'reconocer' | 'construir'
  let permitirInversiones = false;
  let modoReproAcorde = 'bloque'; // 'bloque' | 'arp_asc' | 'arp_desc'
  let ejercicioAcorde = null;
  let origenProgresion = null; // { tonalidadNombre, romano, funcion, rol }
  let seleccionEspecie = null;
  let seleccionInversion = null;
  let resultadoAcorde = null;
  let midisUsuario = [];
  let evalConstruccion = null;

  // Estado Área 2 (Progresiones)
  let submodoProgresion = 'reconocer'; // 'reconocer' | 'analizar'
  let tonicaPrevia = true;
  let arpegiarProg = false;
  let tempoBpm = 72;
  let bucleProg = false;
  let ejercicioProg = null;
  let seleccionProg = null;
  let resultadoProg = null;
  let indiceAcordeSonando = -1; // -2 = tónica previa, -1 = ninguno, 0..n-1 = slot

  // Estado del piano acústico Salamander (emitido como cadena: 'pendiente' | 'cargando' | 'listo' | 'respaldo')
  let estadoPiano = 'pendiente';
  const estadoPianoEl = h('span', { className: 'piano-status-pill' });
  const metaHeaderEl = h('span', { className: 'text-xs-muted tabular-nums' });

  const avisoSilencioWrap = h('div', null);
  const zonaAreasNiveles = h('div', { className: 'stack-md' });
  const zonaEjercicio = h('div', { className: 'stack-md' });
  const historialWrap = h('div', { className: 'stack-xs' });

  const renderEstadoPiano = () => {
    const sufijo =
      instrumento === 'orquesta'
        ? ' · Piano + cuerdas'
        : instrumento === 'cuerdas'
          ? ' · Sección de cuerdas'
          : ' · Piano solo';
    if (estadoPiano === 'listo') {
      estadoPianoEl.textContent = `Audio orquestal listo${sufijo}`;
      estadoPianoEl.className = 'piano-status-pill is-ready';
    } else if (estadoPiano === 'cargando') {
      estadoPianoEl.textContent =
        instrumento === 'cuerdas'
          ? 'Cuerdas listas (cargando piano...)'
          : `Cargando piano...${sufijo}`;
      estadoPianoEl.className = 'piano-status-pill is-loading';
    } else if (estadoPiano === 'respaldo') {
      estadoPianoEl.textContent = `Síntesis Tone.js${sufijo}`;
      estadoPianoEl.className = 'piano-status-pill';
    } else {
      estadoPianoEl.textContent = `Tone.js + Salamander${sufijo}`;
      estadoPianoEl.className = 'piano-status-pill';
    }
  };

  // Declarada ANTES de suscribirEstadoAudio para evitar errores TDZ
  const desuscribirAudio = suscribirEstadoAudio((est) => {
    estadoPiano = est;
    renderEstadoPiano();
  });

  function cancelarBucle() {
    if (timerBucle !== null) {
      window.clearTimeout(timerBucle);
      timerBucle = null;
    }
  }

  function actualizarClasesSlotsSonando() {
    const slots = zonaEjercicio.querySelectorAll('.prog-slot[data-slot-idx]');
    slots.forEach((slotEl) => {
      const idx = Number(slotEl.getAttribute('data-slot-idx'));
      slotEl.classList.toggle('is-playing', idx === indiceAcordeSonando);
    });
    const avisoTon = zonaEjercicio.querySelector('#prog-tonica-indicator');
    if (avisoTon) {
      avisoTon.textContent =
        indiceAcordeSonando === -2
          ? 'Sonando tónica de referencia...'
          : 'Pulsa cualquier recuadro para escuchar ese acorde suelto.';
    }
  }

  function detenerTodoAudio() {
    cancelarBucle();
    detenerReproduccionPiano();
    if (indiceAcordeSonando !== -1) {
      indiceAcordeSonando = -1;
      actualizarClasesSlotsSonando();
    }
  }

  function renderStats() {
    const stats = obtenerEstadisticasHabilidad(historialLocal, usuarioActivo?.id, 'entrenamiento_armonico');
    const sesionTxt =
      intentosSesion > 0
        ? ` · Sesión: ${aciertosSesion}/${intentosSesion} (${Math.round((aciertosSesion / intentosSesion) * 100)}%)`
        : '';
    metaHeaderEl.textContent = `Mejor: ${stats.mejor}% · Ejercicios: ${stats.total}${sesionTxt}`;
  }

  function renderAvisoSilencio() {
    if (!estaSilenciado()) {
      reemplazarContenido(avisoSilencioWrap);
      return;
    }
    reemplazarContenido(
      avisoSilencioWrap,
      h(
        'div',
        {
          className: 'harmony-explain-card is-warn',
          style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' },
        },
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: '0.5rem' } },
          icono('VolumeX', 18, '#92400e'),
          h(
            'span',
            { style: { fontSize: '0.86rem', color: '#78350f', fontWeight: '600' } },
            'El sonido global está silenciado. Actívalo para escuchar acordes y progresiones.',
          ),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'btn btn-amber btn-sm',
            onClick: () => {
              if (alActivarSonidoGlobal) alActivarSonidoGlobal();
              renderAvisoSilencio();
            },
          },
          icono('Volume2', 14),
          h('span', null, 'Activar sonido'),
        ),
      ),
    );
  }

  function registrarIntento(correcto, detalle, nivelInfo) {
    intentosSesion += 1;
    if (correcto) aciertosSesion += 1;

    const entrada = {
      id: `hab_arm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      skillId: 'entrenamiento_armonico',
      playerId: usuarioActivo?.id || 'default',
      playerName: usuarioActivo?.name || 'Alumno',
      timestamp: new Date().toISOString(),
      scorePercent: correcto ? 100 : 0,
      metrics: {
        area:
          area === 'acordes'
            ? `Acordes · ${submodoAcordes === 'reconocer' ? 'Reconocer' : 'Construir'}`
            : `Progresiones · ${submodoProgresion === 'reconocer' ? 'Reconocer' : 'Analizar'}`,
        nivel,
        nivelTitulo: nivelInfo.titulo,
        detalle,
        aciertos: aciertosSesion,
        intentos: intentosSesion,
      },
    };

    historialLocal = [entrada, ...historialLocal].slice(0, 200);
    if (alGuardarResultado) {
      alGuardarResultado(entrada);
    }
    renderStats();
    renderHistorial();
  }

  function renderHistorial() {
    const recientes = historialLocal
      .filter((item) => item.skillId === 'entrenamiento_armonico' && (!usuarioActivo?.id || item.playerId === usuarioActivo.id))
      .slice(0, 5);

    if (recientes.length === 0) {
      reemplazarContenido(
        historialWrap,
        h('p', { className: 'text-xs-muted', style: { margin: 0 } }, 'Completa tu primer ejercicio para ver tu progreso reciente aquí.'),
      );
      return;
    }

    reemplazarContenido(
      historialWrap,
      h(
        'div',
        { className: 'prog-analysis-list' },
        ...recientes.map((item) => {
          const ok = item.scorePercent >= 100;
          const fecha = new Date(item.timestamp);
          const hora = Number.isNaN(fecha.getTime())
            ? ''
            : fecha.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
          return h(
            'div',
            { className: 'prog-analysis-row' },
            h(
              'div',
              { style: { display: 'flex', alignItems: 'center', gap: '0.55rem' } },
              icono(ok ? 'CheckCircle2' : 'XCircle', 16, ok ? '#059669' : '#dc2626'),
              h(
                'div',
                null,
                h('div', { style: { fontWeight: '700', fontSize: '0.86rem', color: 'var(--stone-900)' } }, item.metrics?.detalle || 'Ejercicio armónico'),
                h(
                  'div',
                  { className: 'text-xs-muted' },
                  `${item.metrics?.area || ''} · Nivel ${item.metrics?.nivel || 1}${hora ? ` · ${hora}` : ''}`,
                ),
              ),
            ),
            h(
              'span',
              { style: { fontWeight: '700', fontSize: '0.8rem', color: ok ? '#065f46' : '#991b1b' } },
              ok ? 'Acierto' : 'Repasar',
            ),
          );
        }),
      ),
    );
  }

  function darUnDo() {
    detenerTodoAudio();
    renderAvisoSilencio();
    asegurarAudioListo().then((ok) => {
      if (ok && !destruido) sonarNotaPiano(60, 1.35, 1, { instrumento });
    });
  }

  function reproducirAcordeActual(midisForzados = null) {
    detenerTodoAudio();
    renderAvisoSilencio();
    const midis = midisForzados || ejercicioAcorde?.acorde?.midis;
    if (!midis || midis.length === 0) return;
    const arpegiar = modoReproAcorde !== 'bloque';
    const descendente = modoReproAcorde === 'arp_desc';
    reproducirAcordePiano(midis, {
      duracionSeg: arpegiar ? 1.55 : 1.7,
      arpegiar,
      pasoArpSeg: 0.16,
      descendente,
      instrumento,
    });
  }

  function reproducirProgresionActual(desdeBucle = false) {
    if (!desdeBucle) {
      cancelarBucle();
    }
    detenerReproduccionPiano();
    renderAvisoSilencio();
    if (!ejercicioProg || destruido) return;

    const acordesMidis = ejercicioProg.pasos.map((p) => p.acorde.midis);
    reproducirProgresionPiano(acordesMidis, {
      tempoBpm,
      tiemposPorAcorde: 2,
      arpegiar: arpegiarProg,
      tonicaPrevia: tonicaPrevia ? ejercicioProg.tonicaRef.midis : null,
      instrumento,
      alAcorde: (idx) => {
        if (destruido) return;
        indiceAcordeSonando = idx;
        actualizarClasesSlotsSonando();
      },
      alTerminar: () => {
        if (destruido) return;
        indiceAcordeSonando = -1;
        actualizarClasesSlotsSonando();
        if (bucleProg && area === 'progresiones') {
          timerBucle = window.setTimeout(() => {
            if (!destruido && bucleProg && area === 'progresiones') {
              reproducirProgresionActual(true);
            }
          }, 900);
        }
      },
    });
  }

  function nuevoEjercicioAcorde({ acordeForzado = null, contextoOrigen = null, autoReproducir = false } = {}) {
    detenerTodoAudio();
    origenProgresion = contextoOrigen;
    ejercicioAcorde = generarEjercicioAcorde({
      nivel,
      submodo: submodoAcordes,
      permitirInversiones: acordeForzado
        ? acordeForzado.inversion > 0 || Boolean(acordeForzado.bajoOverride)
        : permitirInversiones,
      acordeForzado,
    });
    seleccionEspecie = null;
    seleccionInversion = null;
    resultadoAcorde = null;
    midisUsuario = [];
    evalConstruccion = null;
    render();
    if (autoReproducir) {
      reproducirAcordeActual();
    }
  }

  function nuevoEjercicioProgresion({ autoReproducir = false } = {}) {
    detenerTodoAudio();
    ejercicioProg = generarEjercicioProgresion({
      nivel,
      submodo: submodoProgresion,
    });
    seleccionProg = null;
    resultadoProg = null;
    indiceAcordeSonando = -1;
    render();
    if (autoReproducir) {
      reproducirProgresionActual();
    }
  }

  function comprobarReconocimientoAcorde() {
    if (!ejercicioAcorde || !seleccionEspecie) return;
    if (ejercicioAcorde.pedirInversion && seleccionInversion === null) return;

    const ac = ejercicioAcorde.acorde;
    const especieOk = seleccionEspecie === ac.tipoId;
    const inversionOk = ejercicioAcorde.pedirInversion ? Number(seleccionInversion) === ac.inversion : true;
    const correcto = especieOk && inversionOk;

    let mensaje = '';
    if (correcto) {
      mensaje = `Has identificado correctamente ${ac.nombreCompleto} (${ac.simbolo}).`;
      sonarAcierto();
    } else if (!especieOk && !inversionOk) {
      mensaje = `Era ${ac.nombreCompleto} (${ac.simbolo}), en ${ac.inversionInfo.nombre.toLowerCase()}.`;
      sonarFallo();
    } else if (!especieOk) {
      mensaje = `La disposición era correcta, pero la especie era ${ac.tipo.nombre} (${ac.simbolo}).`;
      sonarFallo();
    } else {
      mensaje = `Has acertado la especie (${ac.tipo.nombre}), pero sonaba en ${ac.inversionInfo.nombre.toLowerCase()} (${ac.simbolo}).`;
      sonarFallo();
    }

    resultadoAcorde = {
      correcto,
      especieOk,
      inversionOk,
      titulo: correcto ? 'Correcto' : 'Respuesta incorrecta',
      mensaje,
    };

    const infoNivel = NIVELES_ARMONIA.find((n) => n.nivel === nivel) || NIVELES_ARMONIA[0];
    registrarIntento(correcto, `${ac.simbolo} (${ac.tipo.nombre})`, infoNivel);
    render();
  }

  function comprobarConstruccionAcorde() {
    if (!ejercicioAcorde || midisUsuario.length === 0) return;
    const ac = ejercicioAcorde.acorde;
    const exigirBajo = Boolean(ac.inversion > 0 || ac.bajoOverride || permitirInversiones);
    const ev = evaluarConstruccionAcorde(ac, midisUsuario, exigirBajo);
    evalConstruccion = ev;

    let mensaje = '';
    if (ev.exacta) {
      mensaje = `Construcción exacta de ${ac.nombreCompleto} (${ac.simbolo}).`;
      sonarAcierto();
    } else {
      const partes = [];
      if (ev.sobrantes.length > 0) partes.push('hay alguna nota que no pertenece al acorde (en rojo)');
      if (ev.faltantes.length > 0) partes.push('falta alguna nota del acorde (en ámbar)');
      if (exigirBajo && !ev.bajoOk) partes.push(`el bajo debe ser ${ac.bajoNombre}`);
      mensaje = `Casi: ${partes.join('; ')}. Objetivo: ${ac.notasTeoricas.map((n) => n.nombreEs).join(' – ')}.`;
      sonarFallo();
    }

    resultadoAcorde = {
      correcto: ev.exacta,
      titulo: ev.exacta ? 'Acorde bien construido' : 'Revisa las teclas marcadas',
      mensaje,
    };

    const infoNivel = NIVELES_ARMONIA.find((n) => n.nivel === nivel) || NIVELES_ARMONIA[0];
    registrarIntento(ev.exacta, `Construir ${ac.simbolo}`, infoNivel);
    render();
  }

  function comprobarProgresion() {
    if (!ejercicioProg || !seleccionProg) return;
    const esReconocer = submodoProgresion === 'reconocer';
    let correcto = false;
    let mensaje = '';
    let detalle = '';

    if (esReconocer) {
      correcto = seleccionProg === ejercicioProg.plantilla.id;
      mensaje = correcto
        ? `Exacto: era «${ejercicioProg.plantilla.nombre}» en ${ejercicioProg.tonalidad.nombre}.`
        : `La progresión era «${ejercicioProg.plantilla.nombre}» en ${ejercicioProg.tonalidad.nombre}.`;
      detalle = `${ejercicioProg.plantilla.nombre} (${ejercicioProg.tonalidad.nombre})`;
    } else {
      const pasoObj = ejercicioProg.pasos[ejercicioProg.indiceObjetivo];
      correcto = seleccionProg === pasoObj.funcion;
      mensaje = correcto
        ? `Correcto: ${pasoObj.acorde.simbolo} (${pasoObj.romano}) cumple función de ${ETIQUETAS_FUNCION[pasoObj.funcion].toLowerCase()}.`
        : `${pasoObj.acorde.simbolo} (${pasoObj.romano}) cumple función de ${ETIQUETAS_FUNCION[pasoObj.funcion]}.`;
      detalle = `Función de ${pasoObj.acorde.simbolo} (${pasoObj.romano})`;
    }

    if (correcto) sonarAcierto();
    else sonarFallo();

    resultadoProg = {
      correcto,
      titulo: correcto ? 'Análisis correcto' : 'Revisa el análisis armónico',
      mensaje,
    };

    const infoNivel = NIVELES_ARMONIA.find((n) => n.nivel === nivel) || NIVELES_ARMONIA[0];
    registrarIntento(correcto, detalle, infoNivel);
    render();
  }

  function crearTecladoInteractivo() {
    const ac = ejercicioAcorde?.acorde;
    const pcsObjetivo = ac ? ac.pitchClasses : [];
    const pcsUsuario = new Set(midisUsuario.map((m) => mod12(m)));

    function claseEstadoTecla(tecla) {
      const clases = [];
      const sel = midisUsuario.includes(tecla.midi);
      if (sel) clases.push('is-selected');
      if (evalConstruccion && ac) {
        const esObj = pcsObjetivo.includes(tecla.pc);
        if (sel && esObj) {
          clases.push('is-ok');
        } else if (sel && !esObj) {
          clases.push('is-err');
        } else if (!sel && esObj && !pcsUsuario.has(tecla.pc)) {
          clases.push('is-missing');
        }
      }
      return clases.join(' ');
    }

    function pulsarTecla(midi) {
      renderAvisoSilencio();
      asegurarAudioListo().then((ok) => {
        if (ok && !destruido) sonarNotaPiano(midi, 0.9, midi < 53 ? 2 : 1, { instrumento });
      });
      if (evalConstruccion) {
        evalConstruccion = null;
        resultadoAcorde = null;
      }
      if (midisUsuario.includes(midi)) {
        midisUsuario = midisUsuario.filter((m) => m !== midi);
      } else {
        midisUsuario = [...midisUsuario, midi].sort((a, b) => a - b);
      }
      render();
    }

    const wrap = h('div', { className: 'pkb-wrap' });
    TECLAS_BLANCAS.forEach((t) => {
      wrap.appendChild(
        h(
          'button',
          {
            type: 'button',
            className: `pkb-white ${claseEstadoTecla(t)}`,
            title: t.nombre,
            onClick: () => pulsarTecla(t.midi),
          },
          t.pc === 0 ? t.nombre : t.nombreCorto,
        ),
      );
    });

    TECLAS_NEGRAS.forEach((t) => {
      const pct = (t.borde / TECLAS_BLANCAS.length) * 100;
      wrap.appendChild(
        h(
          'button',
          {
            type: 'button',
            className: `pkb-black ${claseEstadoTecla(t)}`,
            title: t.nombre,
            style: { left: `${pct}%` },
            onClick: (e) => {
              e.stopPropagation();
              pulsarTecla(t.midi);
            },
          },
          t.etiqueta,
        ),
      );
    });

    return h('div', { className: 'pkb-scroll' }, wrap);
  }

  function renderAreaAcordes() {
    if (!ejercicioAcorde) return h('div', null);
    const ac = ejercicioAcorde.acorde;
    const revelar = submodoAcordes === 'construir' ? Boolean(evalConstruccion) : Boolean(resultadoAcorde);

    const contPartitura = h('div', { className: 'card-white', style: { padding: '0.75rem' } });

    const submodoBar = h(
      'div',
      { className: 'dictation-controls-row' },
      h(
        'div',
        { className: 'flex-row', style: { gap: '0.45rem', flexWrap: 'wrap' } },
        h(
          'button',
          {
            type: 'button',
            className: `btn btn-sm ${submodoAcordes === 'reconocer' ? 'btn-dark' : 'btn-outline'}`,
            onClick: () => {
              if (submodoAcordes === 'reconocer') return;
              submodoAcordes = 'reconocer';
              nuevoEjercicioAcorde({ acordeForzado: origenProgresion ? ac : null, contextoOrigen: origenProgresion });
            },
          },
          icono('Headphones', 14),
          h('span', null, 'Reconocer'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: `btn btn-sm ${submodoAcordes === 'construir' ? 'btn-dark' : 'btn-outline'}`,
            onClick: () => {
              if (submodoAcordes === 'construir') return;
              submodoAcordes = 'construir';
              nuevoEjercicioAcorde({ acordeForzado: origenProgresion ? ac : null, contextoOrigen: origenProgresion });
            },
          },
          icono('Keyboard', 14),
          h('span', null, 'Construir en teclado'),
        ),
      ),
      h(
        'div',
        { className: 'flex-row', style: { gap: '0.45rem', flexWrap: 'wrap' } },
        h(
          'button',
          {
            type: 'button',
            className: `btn btn-sm ${permitirInversiones ? 'btn-amber' : 'btn-outline'}`,
            onClick: () => {
              permitirInversiones = !permitirInversiones;
              nuevoEjercicioAcorde();
            },
          },
          h('span', null, permitirInversiones ? 'Inversiones: Sí' : 'Inversiones: No'),
        ),
        h(
          'select',
          {
            className: 'select-control',
            style: { width: 'auto', minWidth: '148px', padding: '0.35rem 0.6rem', fontSize: '0.82rem' },
            'aria-label': 'Modo de reproducción del acorde',
            onChange: (e) => {
              modoReproAcorde = e.target.value;
            },
          },
          h('option', { value: 'bloque', selected: modoReproAcorde === 'bloque' }, 'Bloque (simultáneo)'),
          h('option', { value: 'arp_asc', selected: modoReproAcorde === 'arp_asc' }, 'Arpegiado asc.'),
          h('option', { value: 'arp_desc', selected: modoReproAcorde === 'arp_desc' }, 'Arpegiado desc.'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: `btn btn-sm ${mostrarPartitura ? 'btn-dark' : 'btn-outline'}`,
            onClick: () => {
              mostrarPartitura = !mostrarPartitura;
              render();
            },
          },
          icono('Music', 14),
          h('span', null, mostrarPartitura ? 'Ocultar partitura' : 'Ver partitura'),
        ),
      ),
    );

    const bannerOrigen = origenProgresion
      ? h(
          'div',
          {
            className: 'harmony-explain-card is-warn',
            style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem' },
          },
          h(
            'div',
            { style: { fontSize: '0.84rem', color: '#78350f' } },
            h('strong', null, 'Acorde tomado de tu progresión: '),
            `${ac.simbolo} (${origenProgresion.romano}) en ${origenProgresion.tonalidadNombre}.`,
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'btn btn-outline btn-sm',
              onClick: () => {
                detenerTodoAudio();
                area = 'progresiones';
                origenProgresion = null;
                render();
              },
            },
            icono('ArrowLeft', 14),
            h('span', null, 'Volver a la progresión'),
          ),
        )
      : null;

    const barraAudio = h(
      'div',
      { className: 'flex-row', style: { gap: '0.5rem', flexWrap: 'wrap' } },
      h(
        'button',
        { type: 'button', className: 'btn btn-amber btn-sm', onClick: () => reproducirAcordeActual() },
        icono('Play', 14),
        h('span', null, submodoAcordes === 'reconocer' ? 'Reproducir acorde' : 'Escuchar objetivo'),
      ),
      h(
        'button',
        { type: 'button', className: 'btn btn-outline btn-sm', onClick: darUnDo },
        icono('Volume2', 14),
        h('span', null, 'Dame un DO'),
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'btn btn-outline btn-sm',
          onClick: () => nuevoEjercicioAcorde({ autoReproducir: submodoAcordes === 'reconocer' }),
        },
        icono('Shuffle', 14),
        h('span', null, 'Siguiente acorde'),
      ),
    );

    const cuerpo = h('div', { className: 'stack-md' });

    if (submodoAcordes === 'reconocer') {
      cuerpo.appendChild(
        h(
          'div',
          { className: 'harmony-prompt-box' },
          h(
            'div',
            null,
            h(
              'div',
              { className: 'text-xs-muted', style: { fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' } },
              'Fundamental de referencia',
            ),
            h('div', { className: 'harmony-chord-hero' }, revelar ? ac.simbolo : `${ac.fundamental.labelEs} ?`),
            revelar
              ? h(
                  'div',
                  { className: 'text-xs-muted', style: { marginTop: '0.2rem' } },
                  `${ac.nombreCompleto} · Notas: ${ac.notasTeoricas.map((n) => n.nombreEs).join(' – ')}`,
                )
              : h(
                  'div',
                  { className: 'text-xs-muted', style: { marginTop: '0.2rem' } },
                  ejercicioAcorde.pedirInversion
                    ? 'Escucha e identifica la especie y la inversión.'
                    : 'Escucha e identifica la especie del acorde.',
                ),
          ),
          barraAudio,
        ),
      );

      cuerpo.appendChild(
        h(
          'div',
          { className: 'stack-xs' },
          h('p', { className: 'font-display', style: { fontSize: '0.88rem', fontWeight: '700', margin: 0 } }, '1. Especie del acorde'),
          h(
            'div',
            { className: 'harmony-options-grid' },
            ...ejercicioAcorde.opcionesEspecie.map((op) => {
              const esSel = seleccionEspecie === op.id;
              const esOk = resultadoAcorde && op.id === ac.tipoId;
              const esMal = resultadoAcorde && esSel && op.id !== ac.tipoId;
              const clases = ['harmony-option-btn'];
              if (esSel && !resultadoAcorde) clases.push('is-selected');
              if (esOk) clases.push('is-correct');
              if (esMal) clases.push('is-wrong');
              return h(
                'button',
                {
                  type: 'button',
                  className: clases.join(' '),
                  disabled: Boolean(resultadoAcorde),
                  onClick: () => {
                    seleccionEspecie = op.id;
                    render();
                  },
                },
                h('span', { className: 'harmony-option-title' }, op.etiqueta),
                h('span', { className: 'harmony-option-sub' }, op.subetiqueta),
              );
            }),
          ),
        ),
      );

      if (ejercicioAcorde.pedirInversion) {
        cuerpo.appendChild(
          h(
            'div',
            { className: 'stack-xs' },
            h('p', { className: 'font-display', style: { fontSize: '0.88rem', fontWeight: '700', margin: 0 } }, '2. Disposición / inversión'),
            h(
              'div',
              { className: 'harmony-options-grid' },
              ...ejercicioAcorde.opcionesInversion.map((op) => {
                const esSel = seleccionInversion === op.id;
                const esOk = resultadoAcorde && Number(op.id) === ac.inversion;
                const esMal = resultadoAcorde && esSel && Number(op.id) !== ac.inversion;
                const clases = ['harmony-option-btn'];
                if (esSel && !resultadoAcorde) clases.push('is-selected');
                if (esOk) clases.push('is-correct');
                if (esMal) clases.push('is-wrong');
                return h(
                  'button',
                  {
                    type: 'button',
                    className: clases.join(' '),
                    disabled: Boolean(resultadoAcorde),
                    onClick: () => {
                      seleccionInversion = op.id;
                      render();
                    },
                  },
                  h('span', { className: 'harmony-option-title' }, op.etiqueta),
                );
              }),
            ),
          ),
        );
      }

      if (!resultadoAcorde) {
        const listoParaComprobar = Boolean(seleccionEspecie && (!ejercicioAcorde.pedirInversion || seleccionInversion !== null));
        cuerpo.appendChild(
          h(
            'div',
            { className: 'flex-row', style: { gap: '0.6rem', flexWrap: 'wrap' } },
            h(
              'button',
              {
                type: 'button',
                className: 'btn btn-dark',
                disabled: !listoParaComprobar,
                onClick: comprobarReconocimientoAcorde,
              },
              icono('Check', 16),
              h('span', null, 'Comprobar'),
            ),
          ),
        );
      }
    } else {
      const exigirBajo = Boolean(ac.inversion > 0 || ac.bajoOverride || permitirInversiones);
      const notasTxt = midisUsuario.map((m) => INFO_TECLA_POR_MIDI.get(m)?.nombre || String(m)).join(' · ');

      cuerpo.appendChild(
        h(
          'div',
          { className: 'harmony-prompt-box' },
          h(
            'div',
            null,
            h(
              'div',
              { className: 'text-xs-muted', style: { fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' } },
              'Construye este acorde en el teclado',
            ),
            h('div', { className: 'harmony-chord-hero' }, ac.simbolo),
            h(
              'div',
              { className: 'text-xs-muted', style: { marginTop: '0.2rem' } },
              `${ac.nombreCompleto}${exigirBajo ? ` · Nota más grave: ${ac.bajoNombre}` : ' · Cualquier inversión válida'}`,
            ),
          ),
          barraAudio,
        ),
      );

      cuerpo.appendChild(
        h(
          'div',
          { className: 'card-white stack-sm' },
          crearTecladoInteractivo(),
          h(
            'div',
            { className: 'dictation-controls-row' },
            h(
              'span',
              { className: 'text-xs-muted' },
              midisUsuario.length > 0 ? `Teclas pulsadas: ${notasTxt}` : 'Pulsa las teclas del piano para formar el acorde.',
            ),
            h(
              'div',
              { className: 'flex-row', style: { gap: '0.45rem', flexWrap: 'wrap' } },
              h(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-outline btn-sm',
                  disabled: midisUsuario.length === 0,
                  onClick: () => reproducirAcordeActual(midisUsuario),
                },
                icono('Play', 14),
                h('span', null, 'Escuchar mi acorde'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-outline btn-sm',
                  disabled: midisUsuario.length === 0,
                  onClick: () => {
                    midisUsuario = [];
                    evalConstruccion = null;
                    resultadoAcorde = null;
                    render();
                  },
                },
                icono('RotateCcw', 14),
                h('span', null, 'Limpiar teclado'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-dark btn-sm',
                  disabled: midisUsuario.length === 0,
                  onClick: comprobarConstruccionAcorde,
                },
                icono('Check', 14),
                h('span', null, 'Comprobar'),
              ),
            ),
          ),
        ),
      );
    }

    if (mostrarPartitura && (revelar || submodoAcordes === 'construir')) {
      cuerpo.appendChild(contPartitura);
      dibujarPartituraGranPentagrama(contPartitura, [ac], {
        etiquetaSuperior: `${ac.simbolo} · ${ac.nombreCompleto}`,
      });
    } else if (mostrarPartitura) {
      cuerpo.appendChild(
        h(
          'div',
          { className: 'harmony-explain-card' },
          h(
            'p',
            { className: 'text-xs-muted', style: { margin: 0 } },
            'La partitura se mostrará al comprobar tu respuesta para no desvelar la solución antes de tiempo.',
          ),
        ),
      );
    }

    if (resultadoAcorde) {
      cuerpo.appendChild(
        h(
          'div',
          { className: `harmony-explain-card ${resultadoAcorde.correcto ? 'is-ok' : 'is-warn'}` },
          h(
            'div',
            { style: { display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.35rem' } },
            icono(resultadoAcorde.correcto ? 'CheckCircle2' : 'XCircle', 18, resultadoAcorde.correcto ? '#059669' : '#b45309'),
            h('strong', { style: { fontSize: '0.96rem', color: 'var(--stone-900)' } }, resultadoAcorde.titulo),
          ),
          h('p', { style: { margin: '0 0 0.6rem', fontSize: '0.88rem', color: 'var(--stone-800)' } }, resultadoAcorde.mensaje),
          h(
            'ul',
            { className: 'harmony-explain-list' },
            ...ac.explicacion.map((linea) => h('li', null, linea)),
          ),
          h(
            'div',
            { className: 'flex-row', style: { gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.8rem' } },
            submodoAcordes === 'reconocer'
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'btn btn-outline btn-sm',
                    onClick: () => {
                      submodoAcordes = 'construir';
                      nuevoEjercicioAcorde({ acordeForzado: ac, contextoOrigen: origenProgresion });
                    },
                  },
                  icono('Keyboard', 14),
                  h('span', null, 'Construir este acorde en el piano'),
                )
              : null,
            h(
              'button',
              {
                type: 'button',
                className: 'btn btn-dark btn-sm',
                onClick: () => nuevoEjercicioAcorde({ autoReproducir: submodoAcordes === 'reconocer' }),
              },
              icono('ArrowRight', 14),
              h('span', null, 'Siguiente acorde'),
            ),
          ),
        ),
      );
    }

    return h('div', { className: 'stack-md' }, submodoBar, bannerOrigen, cuerpo);
  }

  function renderAreaProgresiones() {
    if (!ejercicioProg) return h('div', null);
    const esReconocer = submodoProgresion === 'reconocer';
    const revelar = Boolean(resultadoProg);
    const contPartitura = h('div', { className: 'card-white', style: { padding: '0.75rem' } });

    const submodoBar = h(
      'div',
      { className: 'dictation-controls-row' },
      h(
        'div',
        { className: 'flex-row', style: { gap: '0.45rem', flexWrap: 'wrap' } },
        h(
          'button',
          {
            type: 'button',
            className: `btn btn-sm ${esReconocer ? 'btn-dark' : 'btn-outline'}`,
            onClick: () => {
              if (esReconocer) return;
              submodoProgresion = 'reconocer';
              nuevoEjercicioProgresion();
            },
          },
          icono('Headphones', 14),
          h('span', null, 'Reconocer progresión'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: `btn btn-sm ${!esReconocer ? 'btn-dark' : 'btn-outline'}`,
            onClick: () => {
              if (!esReconocer) return;
              submodoProgresion = 'analizar';
              nuevoEjercicioProgresion();
            },
          },
          icono('Layers', 14),
          h('span', null, 'Analizar función'),
        ),
      ),
      h(
        'div',
        { className: 'flex-row', style: { gap: '0.45rem', flexWrap: 'wrap' } },
        h(
          'button',
          {
            type: 'button',
            className: `btn btn-sm ${tonicaPrevia ? 'btn-amber' : 'btn-outline'}`,
            onClick: () => {
              tonicaPrevia = !tonicaPrevia;
              render();
            },
          },
          h('span', null, tonicaPrevia ? 'Tónica previa: Sí' : 'Tónica previa: No'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: `btn btn-sm ${arpegiarProg ? 'btn-dark' : 'btn-outline'}`,
            onClick: () => {
              arpegiarProg = !arpegiarProg;
              render();
            },
          },
          h('span', null, arpegiarProg ? 'Arpegiado' : 'Bloque'),
        ),
        h(
          'label',
          { style: { display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.78rem', fontWeight: '600', color: 'var(--stone-700)' } },
          `Tempo: ${tempoBpm}`,
          h('input', {
            type: 'range',
            min: '50',
            max: '120',
            step: '2',
            value: String(tempoBpm),
            style: { width: '78px' },
            onInput: (e) => {
              tempoBpm = Number(e.target.value);
              const label = e.target.parentElement?.firstChild;
              if (label && label.nodeType === Node.TEXT_NODE) {
                label.nodeValue = `Tempo: ${tempoBpm}`;
              }
            },
          }),
        ),
        h(
          'button',
          {
            type: 'button',
            className: `btn btn-sm ${bucleProg ? 'btn-amber' : 'btn-outline'}`,
            onClick: () => {
              bucleProg = !bucleProg;
              if (!bucleProg) cancelarBucle();
              render();
            },
          },
          icono('RotateCcw', 14),
          h('span', null, bucleProg ? 'Bucle: Sí' : 'Bucle: No'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: `btn btn-sm ${mostrarPartitura ? 'btn-dark' : 'btn-outline'}`,
            onClick: () => {
              mostrarPartitura = !mostrarPartitura;
              render();
            },
          },
          icono('Music', 14),
          h('span', null, mostrarPartitura ? 'Ocultar partitura' : 'Ver partitura'),
        ),
      ),
    );

    const barraAudio = h(
      'div',
      { className: 'flex-row', style: { gap: '0.5rem', flexWrap: 'wrap' } },
      h(
        'button',
        { type: 'button', className: 'btn btn-amber btn-sm', onClick: () => reproducirProgresionActual() },
        icono('Play', 14),
        h('span', null, 'Reproducir progresión'),
      ),
      h(
        'button',
        { type: 'button', className: 'btn btn-outline btn-sm', onClick: darUnDo },
        icono('Volume2', 14),
        h('span', null, 'Dame un DO'),
      ),
      h(
        'button',
        { type: 'button', className: 'btn btn-outline btn-sm', onClick: () => nuevoEjercicioProgresion({ autoReproducir: true }) },
        icono('Shuffle', 14),
        h('span', null, 'Siguiente progresión'),
      ),
    );

    const pasoObjetivo = ejercicioProg.pasos[ejercicioProg.indiceObjetivo];
    const promptBox = h(
      'div',
      { className: 'harmony-prompt-box' },
      h(
        'div',
        null,
        h(
          'div',
          { className: 'text-xs-muted', style: { fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' } },
          `Tonalidad inicial: ${ejercicioProg.tonalidad.nombre}`,
        ),
        h(
          'div',
          { className: 'harmony-chord-hero', style: { fontSize: 'clamp(1.25rem, 2.5vw, 1.65rem)' } },
          esReconocer
            ? '¿Qué progresión armónica está sonando?'
            : `¿Qué función cumple el acorde ${ejercicioProg.indiceObjetivo + 1} (${pasoObjetivo.acorde.simbolo})?`,
        ),
        h(
          'div',
          { id: 'prog-tonica-indicator', className: 'text-xs-muted', style: { minHeight: '1.1rem', color: 'var(--amber-800)', fontWeight: '600' } },
          indiceAcordeSonando === -2
            ? 'Sonando tónica de referencia...'
            : 'Pulsa cualquier recuadro para escuchar ese acorde suelto.',
        ),
      ),
      barraAudio,
    );

    const slotsGrid = h(
      'div',
      { className: 'prog-slots' },
      ...ejercicioProg.pasos.map((paso, idx) => {
        const clases = ['prog-slot'];
        if (idx === indiceAcordeSonando) clases.push('is-playing');
        if (!esReconocer && idx === ejercicioProg.indiceObjetivo) clases.push('is-target');

        const mostrarSimbolo = !esReconocer || revelar;
        const mainTxt = mostrarSimbolo ? paso.acorde.simbolo : `Acorde ${idx + 1}`;
        const subTxt = revelar
          ? paso.romano
          : !esReconocer && idx === ejercicioProg.indiceObjetivo
            ? '¿Función?'
            : 'Escuchar';

        return h(
          'button',
          {
            type: 'button',
            className: clases.join(' '),
            'data-slot-idx': String(idx),
            onClick: () => {
              detenerTodoAudio();
              renderAvisoSilencio();
              indiceAcordeSonando = idx;
              actualizarClasesSlotsSonando();
              reproducirAcordePiano(paso.acorde.midis, {
                duracionSeg: 1.5,
                arpegiar: arpegiarProg,
                instrumento,
                alTerminar: () => {
                  if (!destruido && indiceAcordeSonando === idx) {
                    indiceAcordeSonando = -1;
                    actualizarClasesSlotsSonando();
                  }
                },
              });
            },
          },
          h('span', { className: 'prog-slot-index' }, `Compás ${idx + 1}`),
          h('span', { className: 'prog-slot-main' }, mainTxt),
          h('span', { className: 'prog-slot-sub' }, subTxt),
        );
      }),
    );

    const opciones = esReconocer ? ejercicioProg.opcionesProgresion : ejercicioProg.opcionesFuncion;
    const idCorrecto = esReconocer ? ejercicioProg.plantilla.id : pasoObjetivo.funcion;

    const opcionesEl = h(
      'div',
      { className: 'stack-xs' },
      h(
        'p',
        { className: 'font-display', style: { fontSize: '0.88rem', fontWeight: '700', margin: 0 } },
        esReconocer ? 'Elige la progresión correcta' : `Función armónica de ${pasoObjetivo.acorde.simbolo}`,
      ),
      h(
        'div',
        { className: 'harmony-options-grid' },
        ...opciones.map((op) => {
          const esSel = seleccionProg === op.id;
          const esOk = revelar && op.id === idCorrecto;
          const esMal = revelar && esSel && op.id !== idCorrecto;
          const clases = ['harmony-option-btn'];
          if (esSel && !revelar) clases.push('is-selected');
          if (esOk) clases.push('is-correct');
          if (esMal) clases.push('is-wrong');
          return h(
            'button',
            {
              type: 'button',
              className: clases.join(' '),
              disabled: revelar,
              onClick: () => {
                seleccionProg = op.id;
                render();
              },
            },
            h('span', { className: 'harmony-option-title' }, op.etiqueta),
          );
        }),
      ),
    );

    const botonComprobar = !revelar
      ? h(
          'div',
          null,
          h(
            'button',
            {
              type: 'button',
              className: 'btn btn-dark',
              disabled: !seleccionProg,
              onClick: comprobarProgresion,
            },
            icono('Check', 16),
            h('span', null, 'Comprobar'),
          ),
        )
      : null;

    const seccionPartitura = mostrarPartitura
      ? revelar || !esReconocer
        ? contPartitura
        : h(
            'div',
            { className: 'harmony-explain-card' },
            h('p', { className: 'text-xs-muted', style: { margin: 0 } }, 'La partitura de la progresión se mostrará al comprobar tu respuesta.'),
          )
      : null;

    if (mostrarPartitura && (revelar || !esReconocer)) {
      dibujarPartituraGranPentagrama(
        contPartitura,
        ejercicioProg.pasos.map((p) => p.acorde),
        { etiquetaSuperior: `${ejercicioProg.tonalidad.nombre}${revelar ? ` · ${ejercicioProg.plantilla.nombre}` : ''}` },
      );
    }

    const analisisCard = revelar
      ? h(
          'div',
          { className: `harmony-explain-card ${resultadoProg.correcto ? 'is-ok' : 'is-warn'}` },
          h(
            'div',
            { style: { display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.35rem' } },
            icono(resultadoProg.correcto ? 'CheckCircle2' : 'XCircle', 18, resultadoProg.correcto ? '#059669' : '#b45309'),
            h('strong', { style: { fontSize: '0.96rem', color: 'var(--stone-900)' } }, resultadoProg.titulo),
          ),
          h('p', { style: { margin: '0 0 0.45rem', fontSize: '0.88rem', color: 'var(--stone-800)' } }, resultadoProg.mensaje),
          h(
            'p',
            { style: { margin: '0 0 0.75rem', fontSize: '0.82rem', color: 'var(--stone-700)' } },
            h('strong', null, 'Cadencia: '),
            `${ejercicioProg.cadencia}. `,
            h('strong', null, 'Tonalidad inicial: '),
            `${ejercicioProg.tonalidad.nombre}.`,
          ),
          h(
            'div',
            { className: 'prog-analysis-list' },
            ...ejercicioProg.pasos.map((paso, idx) =>
              h(
                'div',
                { className: 'prog-analysis-row' },
                h(
                  'div',
                  { style: { flex: '1', minWidth: '210px' } },
                  h(
                    'div',
                    { style: { fontWeight: '700', fontSize: '0.9rem', color: 'var(--stone-900)' } },
                    `${idx + 1}. ${paso.acorde.simbolo} · ${paso.romano}`,
                    paso.esPivote ? '  [Acorde pivote]' : '',
                    paso.nuevaTonNombre ? `  [→ ${paso.nuevaTonNombre}]` : '',
                  ),
                  h(
                    'div',
                    { className: 'text-xs-muted', style: { marginTop: '0.15rem' } },
                    `${ETIQUETAS_FUNCION[paso.funcion]} — ${paso.rol}`,
                  ),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'btn btn-outline btn-sm',
                    onClick: () => {
                      detenerTodoAudio();
                      area = 'acordes';
                      submodoAcordes = 'construir';
                      nuevoEjercicioAcorde({
                        acordeForzado: paso.acorde,
                        contextoOrigen: {
                          tonalidadNombre: ejercicioProg.tonalidad.nombre,
                          romano: paso.romano,
                          funcion: paso.funcion,
                          rol: paso.rol,
                        },
                      });
                    },
                  },
                  icono('Keyboard', 14),
                  h('span', null, 'Estudiar acorde'),
                ),
              ),
            ),
          ),
          h(
            'div',
            { style: { marginTop: '0.85rem' } },
            h(
              'button',
              { type: 'button', className: 'btn btn-dark btn-sm', onClick: () => nuevoEjercicioProgresion({ autoReproducir: true }) },
              icono('ArrowRight', 14),
              h('span', null, 'Siguiente progresión'),
            ),
          ),
        )
      : null;

    return h(
      'div',
      { className: 'stack-md' },
      submodoBar,
      promptBox,
      slotsGrid,
      opcionesEl,
      botonComprobar,
      seccionPartitura,
      analisisCard,
    );
  }

  function render() {
    if (destruido) return;
    renderAvisoSilencio();
    renderStats();
    renderHistorial();

    const selectorAreas = h(
      'div',
      { className: 'harmony-area-tabs' },
      h(
        'button',
        {
          type: 'button',
          className: `harmony-area-btn ${area === 'acordes' ? 'is-active' : ''}`,
          onClick: () => {
            if (area === 'acordes') return;
            detenerTodoAudio();
            area = 'acordes';
            if (!ejercicioAcorde) {
              nuevoEjercicioAcorde();
              return;
            }
            render();
          },
        },
        h('span', { className: 'harmony-area-title' }, '1. Acordes'),
        h('span', { className: 'harmony-area-sub' }, 'Reconocimiento auditivo y construcción en teclado'),
      ),
      h(
        'button',
        {
          type: 'button',
          className: `harmony-area-btn ${area === 'progresiones' ? 'is-active' : ''}`,
          onClick: () => {
            if (area === 'progresiones') return;
            detenerTodoAudio();
            area = 'progresiones';
            if (!ejercicioProg) {
              nuevoEjercicioProgresion();
              return;
            }
            render();
          },
        },
        h('span', { className: 'harmony-area-title' }, '2. Progresiones'),
        h('span', { className: 'harmony-area-sub' }, 'Reconocimiento, análisis funcional y modulaciones'),
      ),
    );

    const selectorNiveles = h(
      'div',
      { className: 'levels-grid' },
      ...NIVELES_ARMONIA.map((n) =>
        h(
          'button',
          {
            type: 'button',
            className: `level-stage-card ${nivel === n.nivel ? 'is-active' : ''}`,
            onClick: () => {
              if (nivel === n.nivel) return;
              nivel = n.nivel;
              if (area === 'acordes') nuevoEjercicioAcorde();
              else nuevoEjercicioProgresion();
            },
          },
          h('div', { className: 'level-stage-title' }, n.titulo),
          h('div', { className: 'level-stage-sub' }, n.etiquetaCorta),
          h('div', { className: 'level-stage-desc' }, n.resumen),
        ),
      ),
    );

    const selectorInstrumento = h(
      'div',
      { className: 'dictation-controls-row', style: { gap: '0.5rem', alignItems: 'center' } },
      h('span', { className: 'text-xs-muted', style: { fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' } }, 'Conjunto sonoro:'),
      h(
        'div',
        { className: 'flex-row', style: { gap: '0.4rem', flexWrap: 'wrap' } },
        ...[
          { id: 'piano', label: 'Piano solo' },
          { id: 'cuerdas', label: 'Cuerdas' },
          { id: 'orquesta', label: 'Orquesta (Piano + cuerdas)' },
        ].map((inst) =>
          h(
            'button',
            {
              type: 'button',
              className: `btn btn-sm ${instrumento === inst.id ? 'btn-amber' : 'btn-outline'}`,
              onClick: () => {
                if (instrumento === inst.id) return;
                instrumento = inst.id;
                renderEstadoPiano();
                render();
              },
            },
            icono(inst.id === 'piano' ? 'Keyboard' : 'Music', 14),
            h('span', null, inst.label),
          ),
        ),
      ),
    );

    reemplazarContenido(zonaAreasNiveles, selectorInstrumento, selectorAreas, selectorNiveles);
    reemplazarContenido(zonaEjercicio, area === 'acordes' ? renderAreaAcordes() : renderAreaProgresiones());
  }

  // Inicializar ambos ejercicios y precargar Tone.js silenciosamente
  ejercicioAcorde = generarEjercicioAcorde({ nivel, submodo: submodoAcordes, permitirInversiones });
  ejercicioProg = generarEjercicioProgresion({ nivel, submodo: submodoProgresion });
  renderEstadoPiano();
  render();
  if (typeof window !== 'undefined') {
    asegurarToneJs();
  }

  const el = h(
    'main',
    { className: 'container-2xl stack-md' },
    h(
      'div',
      { className: 'flex-between' },
      h(
        'button',
        {
          type: 'button',
          className: 'btn-link-back',
          onClick: () => {
            detenerTodoAudio();
            if (alVolver) alVolver();
          },
        },
        icono('ArrowLeft', 16),
        h('span', null, 'Volver a Otras habilidades'),
      ),
      h(
        'div',
        { className: 'flex-row', style: { flexWrap: 'wrap', gap: '0.75rem' } },
        estadoPianoEl,
        metaHeaderEl,
      ),
    ),
    avisoSilencioWrap,
    h(
      'section',
      { className: 'paper-board card-panel stack-md' },
      h(
        'div',
        { className: 'stack-xs' },
        h('span', { className: 'kicker' }, 'Otras habilidades · Armonía generativa y oído'),
        h('h1', { className: 'title-lg' }, 'Entrenamiento Armónico'),
      ),
      zonaAreasNiveles,
    ),
    h(
      'section',
      { className: 'paper-board card-panel stack-md' },
      zonaEjercicio,
    ),
    h(
      'section',
      { className: 'card-white stack-sm' },
      h('h2', { className: 'font-display', style: { fontSize: '1rem', fontWeight: '700', margin: 0 } }, 'Últimos ejercicios'),
      historialWrap,
    ),
  );

  return {
    el,
    destruir: () => {
      destruido = true;
      cancelarBucle();
      detenerReproduccionPiano();
      if (desuscribirAudio) desuscribirAudio();
    },
  };
}
