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
  configurarVocesActivas,
  detenerReproduccionPiano,
  reproducirSegmento,
  reproducirTonicaYEntonacion,
  sonarNotaPiano,
  suscribirEstadoAudio,
} from './audioPiano.js';
import { asegurarToneJs, asegurarVexFlow } from './cargadorCdn.js';
import { renderizarPartituraVexFlow } from './partituraVexFlow.js';
import {
  FIGURAS_VEX,
  LISTA_FIGURAS_EDITOR,
  NIVELES_DICTADO,
  construirSegmentoReproduccion,
  crearFichaVaciaAlumno,
  evaluarFichaAlumno,
  generarDictadoProgresivo,
  obtenerNivelInfo,
  obtenerTonalidad,
  recalcularAlteracionesCompas,
} from './teoriaMusical.js';

export function DictadoMusicalApp({
  usuarioActivo,
  historialHabilidades,
  alGuardarResultado,
  alActivarSonidoGlobal,
  alVolver,
}) {
  let config = {
    nivel: 1,
    tonalidadId: 'aleatoria',
    compasTexto: '2/4',
    compasesNivel1: 4,
    bpm: 72,
    voz1Activa: true,
    voz2Activa: true,
    preparacionPrevia: true,
    silenciarAlPonerNota: false,
  };

  let dictado = null;
  let fichaAlumno = [];
  let modoVista = 'ficha'; // 'ficha' | 'solucion'
  let editorActivo = true;
  let herramientaBorrar = false;
  let figuraEditor = 'q';
  let modoAlteracion = 'auto';
  let evaluacion = null;

  // Estado de edición ágil: historial para deshacer, compás activo y tuplet en curso
  let historialEdicion = [];
  let ultimoCompasEditado = 0;
  let ultimaVozEditada = 1;
  let tupletActivo = null; // { figId, compasIdx, voz, id, insertadas, numNotes }
  let seqTupletAlumno = 0;

  let reproduciendoTipo = null; // null | 'tonica' | 'completo' | 'fragA' | 'fragB' | 'fragC' | 'fragD' | 'final' | 'mi_ficha'
  let tokenReprod = 0;
  let mensajeEstadoReprod = '';
  let estadoPiano = 'pendiente';
  let controladorPartitura = null;
  let escuchas = 0;

  const avisoSilencioWrap = h('div', null);
  const metaHeaderEl = h('span', { className: 'text-xs-muted tabular-nums' });
  const estadoPianoEl = h('span', { className: 'piano-status-pill' });
  const nivelesWrap = h('div', { className: 'levels-grid' });
  const ajustesWrap = h('div', { className: 'dictation-controls-row' });
  const cabeceraFichaWrap = h('div', { className: 'flex-between', style: { gap: '0.75rem' } });
  const transporteWrap = h('div', { className: 'stack-sm' });
  const toolbarEditorWrap = h('div', null);
  const partituraWrap = h('div', { className: 'conservatory-sheet' });
  const resultadoWrap = h('div', null);
  const historialWrap = h('div', { className: 'stack-xs' });

  const renderEstadoPiano = () => {
    if (estadoPiano === 'listo') {
      estadoPianoEl.textContent = 'Piano acústico Salamander listo';
      estadoPianoEl.className = 'piano-status-pill is-ready';
    } else if (estadoPiano === 'cargando') {
      estadoPianoEl.textContent = 'Cargando muestras Salamander...';
      estadoPianoEl.className = 'piano-status-pill is-loading';
    } else if (estadoPiano === 'respaldo') {
      estadoPianoEl.textContent = 'Audio sintetizado Tone.js';
      estadoPianoEl.className = 'piano-status-pill';
    } else {
      estadoPianoEl.textContent = 'Tone.js + Salamander Grand Piano';
      estadoPianoEl.className = 'piano-status-pill';
    }
  };

  const desuscribirAudio = suscribirEstadoAudio((est) => {
    estadoPiano = est;
    renderEstadoPiano();
  });

  const detenerTodo = () => {
    tokenReprod += 1;
    detenerReproduccionPiano();
    reproduciendoTipo = null;
    mensajeEstadoReprod = '';
    controladorPartitura?.actualizarCursor({ compasIdx: -1 });
    renderTransporte();
  };

  const crearNuevoDictado = () => {
    detenerTodo();
    const nivelInfo = obtenerNivelInfo(config.nivel);
    if (!nivelInfo.compasesPermitidos.includes(config.compasTexto)) {
      config.compasTexto = nivelInfo.compasesPermitidos[0];
    }
    if (
      config.tonalidadId !== 'aleatoria' &&
      !nivelInfo.tonalidadIds.includes(config.tonalidadId)
    ) {
      config.tonalidadId = 'aleatoria';
    }

    dictado = generarDictadoProgresivo({
      nivel: config.nivel,
      tonalidadId: config.tonalidadId === 'aleatoria' ? null : config.tonalidadId,
      compasTexto: config.compasTexto,
      numCompases: config.nivel === 1 ? config.compasesNivel1 : 8,
    });

    fichaAlumno = crearFichaVaciaAlumno(dictado);
    evaluacion = null;
    modoVista = 'ficha';
    escuchas = 0;
    herramientaBorrar = false;
    historialEdicion = [];
    ultimoCompasEditado = 0;
    ultimaVozEditada = 1;
    tupletActivo = null;

    // Ajustar figura inicial válida para el compás y nivel
    const figAct = FIGURAS_VEX[figuraEditor];
    if (
      !figAct ||
      figAct.negras > dictado.compas.negrasPorCompas + 0.002 ||
      (dictado.compas.ternario && (figuraEditor === 'h' || figuraEditor === 'w')) ||
      (!nivelInfo.figurasPermitidas.includes(figuraEditor) && figuraEditor !== 'q' && figuraEditor !== '8')
    ) {
      figuraEditor = dictado.compas.ternario ? 'qd' : 'q';
    }

    configurarVocesActivas({
      voz1: dictado.dosVoces ? config.voz1Activa : true,
      voz2: dictado.dosVoces ? config.voz2Activa : false,
    });

    renderTodo();
  };

  const renderAvisoSilencio = () => {
    if (!estaSilenciado()) {
      reemplazarContenido(avisoSilencioWrap);
      return;
    }
    reemplazarContenido(
      avisoSilencioWrap,
      h(
        'div',
        {
          className: 'card-white flex-between',
          style: { background: 'var(--amber-50)', borderColor: '#f59e0b', padding: '0.75rem 1rem' },
        },
        h(
          'span',
          { style: { fontSize: '0.875rem', fontWeight: '500', color: '#92400e' } },
          'El sonido global está silenciado. Actívalo para escuchar la preparación armónica y los fragmentos del dictado.',
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'btn btn-amber btn-sm',
            onClick: () => {
              alActivarSonidoGlobal();
              renderAvisoSilencio();
            },
          },
          icono('Volume2', 14),
          h('span', null, 'Activar sonido'),
        ),
      ),
    );
  };

  const renderMetaYHistorial = () => {
    const stats = obtenerEstadisticasHabilidad(
      historialHabilidades,
      usuarioActivo.id,
      'dictado_musical',
    );
    metaHeaderEl.textContent = `Alumno: ${usuarioActivo.name} · Mejor marca: ${stats.mejor}% · ${stats.total} ${
      stats.total === 1 ? 'dictado' : 'dictados'
    }`;

    const recientes = historialHabilidades
      .filter((item) => item.playerId === usuarioActivo.id && item.skillId === 'dictado_musical')
      .slice(0, 5);

    if (recientes.length === 0) {
      reemplazarContenido(
        historialWrap,
        h('p', { className: 'text-xs-muted' }, 'Aún no has corregido ningún dictado en esta cuenta.'),
      );
      return;
    }

    reemplazarContenido(
      historialWrap,
      ...recientes.map((item) =>
        h(
          'div',
          { className: 'result-row', style: { fontSize: '0.8rem', padding: '0.45rem 0' } },
          h(
            'div',
            { style: { minWidth: 0 } },
            h(
              'div',
              { style: { fontWeight: '600', color: '#1c1917' } },
              item.metrics?.nivelTitulo || item.metrics?.modo || 'Dictado',
            ),
            h(
              'div',
              { className: 'text-xs-muted' },
              `${item.metrics?.tonalidad || ''} · ${item.metrics?.compas || ''}`,
            ),
          ),
          h(
            'div',
            { className: 'font-mono-tabular', style: { fontWeight: '700', color: '#92400e' } },
            `${item.scorePercent}%`,
          ),
        ),
      ),
    );
  };

  const renderNiveles = () => {
    reemplazarContenido(
      nivelesWrap,
      ...NIVELES_DICTADO.map((niv) => {
        const activo = config.nivel === niv.nivel;
        return h(
          'button',
          {
            type: 'button',
            className: `level-stage-card${activo ? ' is-active' : ''}`,
            onClick: () => {
              if (config.nivel === niv.nivel) return;
              config.nivel = niv.nivel;
              crearNuevoDictado();
            },
          },
          h('div', { className: 'level-stage-title' }, niv.titulo),
          h('div', { className: 'level-stage-sub' }, niv.etiquetaCorta),
          h('div', { className: 'level-stage-desc' }, niv.resumen),
        );
      }),
    );
  };

  const renderAjustes = () => {
    const nivelInfo = obtenerNivelInfo(config.nivel);

    const selectTon = h(
      'select',
      {
        className: 'select-control',
        'aria-label': 'Tonalidad',
        onChange: (e) => {
          config.tonalidadId = e.target.value;
          crearNuevoDictado();
        },
      },
      h('option', { value: 'aleatoria', selected: config.tonalidadId === 'aleatoria' }, 'Tonalidad aleatoria del nivel'),
      ...nivelInfo.tonalidadIds.map((tId) => {
        const t = obtenerTonalidad(tId);
        return h('option', { value: t.id, selected: config.tonalidadId === t.id }, t.nombre);
      }),
    );
    selectTon.value = config.tonalidadId;

    const selectCompas = h(
      'select',
      {
        className: 'select-control',
        'aria-label': 'Compás',
        onChange: (e) => {
          config.compasTexto = e.target.value;
          crearNuevoDictado();
        },
      },
      ...nivelInfo.compasesPermitidos.map((cTxt) =>
        h(
          'option',
          { value: cTxt, selected: config.compasTexto === cTxt },
          `Compás ${cTxt}${['6/8', '9/8', '12/8'].includes(cTxt) ? ' (ternario)' : ''}`,
        ),
      ),
    );
    selectCompas.value = config.compasTexto;

    const selectLenN1 =
      config.nivel === 1
        ? (() => {
            const s = h(
              'select',
              {
                className: 'select-control',
                'aria-label': 'Compases del dictado',
                onChange: (e) => {
                  config.compasesNivel1 = Number(e.target.value) || 4;
                  crearNuevoDictado();
                },
              },
              h('option', { value: '4', selected: config.compasesNivel1 === 4 }, '4 compases'),
              h('option', { value: '8', selected: config.compasesNivel1 === 8 }, '8 compases'),
            );
            s.value = String(config.compasesNivel1);
            return s;
          })()
        : null;

    reemplazarContenido(
      ajustesWrap,
      h(
        'div',
        { className: 'flex-row', style: { flexWrap: 'wrap', gap: '0.6rem' } },
        selectTon,
        selectCompas,
        selectLenN1,
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'btn btn-dark btn-sm',
          onClick: crearNuevoDictado,
        },
        icono('RotateCcw', 14),
        h('span', null, 'Generar nuevo dictado'),
      ),
    );
  };

  const iniciarPreparacionArpegiada = async () => {
    if (reproduciendoTipo === 'tonica') {
      detenerTodo();
      return;
    }
    await asegurarAudioListo();
    detenerTodo();
    const miToken = tokenReprod;
    reproduciendoTipo = 'tonica';
    mensajeEstadoReprod = 'Preparación: IV · I · V7 arpegiados...';
    renderTransporte();

    reproducirTonicaYEntonacion(dictado, config.bpm, {
      alPaso: (texto) => {
        if (miToken !== tokenReprod) return;
        mensajeEstadoReprod = texto;
        renderTransporte();
      },
      alTerminar: () => {
        if (miToken !== tokenReprod) return;
        reproduciendoTipo = null;
        mensajeEstadoReprod = '';
        renderTransporte();
      },
    });
  };

  const ejecutarSegmento = (segmento, tipo, miToken) => {
    if (miToken !== tokenReprod) return;
    reproduciendoTipo = tipo;
    mensajeEstadoReprod = segmento.etiqueta;
    renderTransporte();

    reproducirSegmento(segmento, config.bpm, {
      alPaso: (ev) => {
        if (miToken !== tokenReprod) return;
        if (ev.tipo === 'claqueta') {
          mensajeEstadoReprod = `Claqueta previa: pulso ${ev.pulso} / ${ev.totalPulsos}`;
          renderTransporte();
        } else if (ev.tipo === 'nota') {
          controladorPartitura?.actualizarCursor({
            compasIdx: ev.compasIdx,
            inicioEnCompas: ev.inicioEnCompas,
          });
          mensajeEstadoReprod = `${segmento.etiqueta} · Compás ${ev.compasIdx + 1}${ev.esEnlace ? ' (enlace)' : ''}`;
          renderTransporte();
        } else if (ev.tipo === 'fin') {
          controladorPartitura?.actualizarCursor({ compasIdx: -1 });
        }
      },
      alTerminar: () => {
        if (miToken !== tokenReprod) return;
        reproduciendoTipo = null;
        mensajeEstadoReprod = '';
        controladorPartitura?.actualizarCursor({ compasIdx: -1 });
        renderTransporte();
      },
    });
  };

  const iniciarReproduccionSegmento = async (tipo) => {
    if (reproduciendoTipo === tipo) {
      detenerTodo();
      return;
    }
    await asegurarAudioListo();
    detenerTodo();
    const miToken = tokenReprod;

    let segmento;
    if (tipo === 'mi_ficha') {
      const compasesAlumno = fichaAlumno.map((c, idx) => {
        let off1 = 0;
        const notasVoz1 = (c.notasVoz1 || []).map((n) => {
          const item = { ...n, inicioEnCompas: off1 };
          off1 += n.negras || 1;
          return item;
        });
        let off2 = 0;
        const notasVoz2 = (c.notasVoz2 || []).map((n) => {
          const item = { ...n, inicioEnCompas: off2 };
          off2 += n.negras || 1;
          return item;
        });
        return { indice: idx, notasVoz1, notasVoz2 };
      });
      segmento = construirSegmentoReproduccion(
        { ...dictado, compases: compasesAlumno },
        'final',
      );
      segmento.etiqueta = 'Tu ficha escrita';
    } else {
      segmento = construirSegmentoReproduccion(dictado, tipo);
      escuchas += 1;
    }

    // Antes del dictado completo, tocar IV · I · V7 arpegiados si la opción está activa
    if (tipo === 'completo' && config.preparacionPrevia) {
      reproduciendoTipo = 'completo';
      mensajeEstadoReprod = 'Preparación previa: IV · I · V7 arpegiados...';
      renderTransporte();

      reproducirTonicaYEntonacion(dictado, config.bpm, {
        alPaso: (texto) => {
          if (miToken !== tokenReprod) return;
          mensajeEstadoReprod = texto;
          renderTransporte();
        },
        alTerminar: () => {
          if (miToken !== tokenReprod) return;
          ejecutarSegmento(segmento, tipo, miToken);
        },
      });
      return;
    }

    ejecutarSegmento(segmento, tipo, miToken);
  };

  const renderTransporte = () => {
    if (!dictado) return;
    const es8 = dictado.numCompases >= 8;

    const crearBtnFrag = (tipo, etiqueta, subtitulo) => {
      const activo = reproduciendoTipo === tipo;
      return h(
        'button',
        {
          type: 'button',
          className: `btn btn-sm ${activo ? 'btn-amber' : 'btn-outline'}`,
          onClick: () => iniciarReproduccionSegmento(tipo),
        },
        icono(activo ? 'X' : 'Play', 13),
        h('span', null, activo ? `Detener ${etiqueta}` : etiqueta),
        subtitulo ? h('span', { className: 'text-xs-muted', style: { opacity: activo ? 0.9 : 0.75 } }, subtitulo) : null,
      );
    };

    const labelBpm = h(
      'span',
      { className: 'font-mono-tabular', style: { fontWeight: '700', fontSize: '0.85rem', minWidth: '4.5rem' } },
      `${config.bpm} BPM`,
    );
    const sliderBpm = h('input', {
      type: 'range',
      min: 50,
      max: 110,
      step: 2,
      value: config.bpm,
      'aria-label': 'Velocidad en pulsaciones por minuto (BPM)',
      style: { width: '132px', accentColor: '#b45309', cursor: 'pointer' },
      onInput: (e) => {
        config.bpm = parseInt(e.target.value, 10) || 72;
        labelBpm.textContent = `${config.bpm} BPM`;
      },
    });

    const soloV1 = dictado.dosVoces && config.voz1Activa && !config.voz2Activa;
    const soloV2 = dictado.dosVoces && !config.voz1Activa && config.voz2Activa;

    const controlesVoces = dictado.dosVoces
      ? h(
          'div',
          { className: 'flex-row', style: { flexWrap: 'wrap', gap: '0.45rem' } },
          h('span', { className: 'text-xs-muted', style: { fontWeight: '600' } }, 'Voces:'),
          h(
            'button',
            {
              type: 'button',
              className: `btn btn-sm ${soloV1 ? 'btn-voice-1' : config.voz1Activa ? 'btn-dark' : 'btn-outline'}`,
              title: 'Mostrar/escuchar Voz superior (clave de Sol). Cuando se aísla se destaca en azul.',
              onClick: () => {
                config.voz1Activa = !config.voz1Activa;
                if (!config.voz1Activa && !config.voz2Activa) config.voz2Activa = true;
                configurarVocesActivas({ voz1: config.voz1Activa, voz2: config.voz2Activa });
                renderTransporte();
                renderPartitura();
              },
            },
            icono(config.voz1Activa ? 'Volume2' : 'VolumeX', 13),
            h('span', null, 'Voz sup. (Sol)'),
          ),
          h(
            'button',
            {
              type: 'button',
              className: `btn btn-sm ${soloV2 ? 'btn-voice-2' : config.voz2Activa ? 'btn-dark' : 'btn-outline'}`,
              title: 'Mostrar/escuchar Voz inferior (clave de Fa). Cuando se aísla se destaca en ámbar.',
              onClick: () => {
                config.voz2Activa = !config.voz2Activa;
                if (!config.voz1Activa && !config.voz2Activa) config.voz1Activa = true;
                configurarVocesActivas({ voz1: config.voz1Activa, voz2: config.voz2Activa });
                renderTransporte();
                renderPartitura();
              },
            },
            icono(config.voz2Activa ? 'Volume2' : 'VolumeX', 13),
            h('span', null, 'Voz inf. (Fa)'),
          ),
        )
      : null;

    reemplazarContenido(
      transporteWrap,
      h(
        'div',
        { className: 'transport-panel stack-sm' },
        h(
          'div',
          { className: 'flex-between', style: { gap: '0.75rem' } },
          h(
            'div',
            { className: 'flex-row', style: { flexWrap: 'wrap', gap: '0.5rem' } },
            h(
              'button',
              {
                type: 'button',
                className: 'btn btn-sm btn-outline',
                title: 'Escuchar un Do central (C4) como nota base de referencia',
                onClick: async () => {
                  const vozDo =
                    dictado?.dosVoces && !config.voz1Activa && config.voz2Activa ? 2 : 1;
                  mensajeEstadoReprod = 'Nota base: Do central (C4)';
                  renderTransporte();
                  await sonarNotaPiano(60, 1.35, vozDo);
                },
              },
              icono('Volume2', 14, '#b45309'),
              h('span', null, 'Dame un DO'),
            ),
            h(
              'button',
              {
                type: 'button',
                className: `btn btn-sm ${reproduciendoTipo === 'tonica' ? 'btn-amber' : 'btn-outline'}`,
                title: 'Toca la 4.ª (IV), acorde de la tonalidad (I) y séptima de dominante (V7), arpegiados',
                onClick: iniciarPreparacionArpegiada,
              },
              icono('Music', 14, reproduciendoTipo === 'tonica' ? '#ffffff' : '#b45309'),
              h(
                'span',
                null,
                reproduciendoTipo === 'tonica'
                  ? 'Detener preparación'
                  : '1. Arpegios (IV · I · V7)',
              ),
            ),
            h(
              'button',
              {
                type: 'button',
                className: `btn btn-sm ${reproduciendoTipo === 'completo' ? 'btn-amber' : 'btn-dark'}`,
                onClick: () => iniciarReproduccionSegmento('completo'),
              },
              icono(reproduciendoTipo === 'completo' ? 'X' : 'Play', 14),
              h(
                'span',
                null,
                reproduciendoTipo === 'completo'
                  ? 'Detener dictado'
                  : '2. Dictado completo',
              ),
            ),
            h(
              'button',
              {
                type: 'button',
                className: `btn btn-sm ${config.preparacionPrevia ? 'btn-outline' : 'btn-outline'}`,
                'aria-pressed': String(config.preparacionPrevia),
                title: 'Incluir automáticamente IV · I · V7 arpegiados antes de reproducir el dictado completo',
                style: config.preparacionPrevia
                  ? { borderColor: '#d97706', color: '#92400e', background: 'var(--amber-50)' }
                  : undefined,
                onClick: () => {
                  config.preparacionPrevia = !config.preparacionPrevia;
                  renderTransporte();
                },
              },
              icono('Check', 13, config.preparacionPrevia ? '#b45309' : '#a8a29e'),
              h('span', null, config.preparacionPrevia ? 'Prep. IV–I–V7: Sí' : 'Prep. IV–I–V7: No'),
            ),
            reproduciendoTipo
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'btn btn-danger-outline',
                    onClick: detenerTodo,
                  },
                  icono('X', 13),
                  h('span', null, 'Parar'),
                )
              : null,
          ),
          h(
            'div',
            { className: 'flex-row', style: { flexWrap: 'wrap', gap: '0.75rem' } },
            h(
              'div',
              { className: 'flex-row', style: { gap: '0.5rem' } },
              h('span', { className: 'text-xs-muted', style: { fontWeight: '600' } }, 'Tempo:'),
              sliderBpm,
              labelBpm,
            ),
            controlesVoces,
          ),
        ),
        h(
          'div',
          {
            className: 'flex-between',
            style: { paddingTop: '0.6rem', borderTop: '1px solid rgba(231,229,228,0.85)', gap: '0.5rem' },
          },
          h(
            'div',
            { className: 'flex-row', style: { flexWrap: 'wrap', gap: '0.45rem' } },
            crearBtnFrag('fragA', 'Fragmento A', '(cc. 1–2 + c.3)'),
            crearBtnFrag('fragB', 'Fragmento B', es8 ? '(cc. 3–4 + c.5)' : '(cc. 3–4)'),
            es8 ? crearBtnFrag('fragC', 'Fragmento C', '(cc. 5–6 + c.7)') : null,
            es8 ? crearBtnFrag('fragD', 'Fragmento D', '(cc. 7–8)') : null,
            crearBtnFrag('final', 'Comprobación final', '(a tempo)'),
          ),
          h(
            'span',
            { className: 'text-xs-muted font-mono-tabular' },
            mensajeEstadoReprod || `Escuchas: ${escuchas} · ${dictado.tonalidad.nombre} · ${dictado.compas.texto}`,
          ),
        ),
      ),
    );
  };

  const renderCabeceraFicha = () => {
    reemplazarContenido(
      cabeceraFichaWrap,
      h(
        'div',
        { className: 'flex-row', style: { flexWrap: 'wrap', gap: '0.5rem' } },
        h(
          'div',
          { className: 'segmented-group', role: 'tablist', 'aria-label': 'Modo de partitura' },
          h(
            'button',
            {
              type: 'button',
              className: `segmented-btn${modoVista === 'ficha' ? ' is-active' : ''}`,
              onClick: () => {
                modoVista = 'ficha';
                renderCabeceraFicha();
                renderToolbarEditor();
                renderPartitura();
              },
            },
            'Ficha de alumno (Oculto)',
          ),
          h(
            'button',
            {
              type: 'button',
              className: `segmented-btn${modoVista === 'solucion' ? ' is-active' : ''}`,
              onClick: () => {
                modoVista = 'solucion';
                renderCabeceraFicha();
                renderToolbarEditor();
                renderPartitura();
              },
            },
            'Solución completa',
          ),
        ),
        modoVista === 'ficha'
          ? h(
              'button',
              {
                type: 'button',
                className: `btn btn-sm ${editorActivo ? 'btn-amber' : 'btn-outline'}`,
                onClick: () => {
                  editorActivo = !editorActivo;
                  renderCabeceraFicha();
                  renderToolbarEditor();
                  renderPartitura();
                },
              },
              icono('Sliders', 13),
              h('span', null, editorActivo ? 'Editor en pantalla: Activo' : 'Activar editor interactivo'),
            )
          : null,
      ),
      h(
        'div',
        { className: 'flex-row', style: { flexWrap: 'wrap', gap: '0.5rem' } },
        fichaAlumno.some((c) => c.notasVoz1.length > 0 || c.notasVoz2.length > 0)
          ? h(
              'button',
              {
                type: 'button',
                className: `btn btn-sm ${reproduciendoTipo === 'mi_ficha' ? 'btn-amber' : 'btn-outline'}`,
                onClick: () => iniciarReproduccionSegmento('mi_ficha'),
              },
              icono(reproduciendoTipo === 'mi_ficha' ? 'X' : 'Headphones', 13),
              h('span', null, reproduciendoTipo === 'mi_ficha' ? 'Detener mía' : 'Escuchar mi ficha'),
            )
          : null,
        h(
          'button',
          {
            type: 'button',
            className: 'btn btn-sm btn-emerald',
            disabled: !editorActivo || modoVista === 'solucion',
            onClick: corregirFicha,
          },
          icono('Check', 14),
          h('span', null, 'Corregir'),
        ),
      ),
    );
  };

  const renderToolbarEditor = () => {
    if (modoVista !== 'ficha' || !editorActivo) {
      reemplazarContenido(
        toolbarEditorWrap,
        modoVista === 'ficha'
          ? h(
              'p',
              { className: 'text-xs-muted', style: { padding: '0.25rem 0' } },
              'Modo papel pautado: solo se muestran la armadura, el compás y los compases en blanco, sin pistas iniciales. Pulsa "Solución completa" al terminar para corregir tu cuaderno, o activa el editor interactivo.',
            )
          : h(
              'p',
              { className: 'text-xs-muted', style: { padding: '0.25rem 0' } },
              'Mostrando solución completa con análisis armónico/contrapuntístico. Pulsa cualquier fragmento o "Comprobación final" para seguir el cursor en tiempo real.',
            ),
      );
      return;
    }

    const nivelInfo = obtenerNivelInfo(config.nivel);
    const figurasValidas = LISTA_FIGURAS_EDITOR.filter((f) => {
      if (f.negras > dictado.compas.negrasPorCompas + 0.002) return false;
      if (dictado.compas.ternario && (f.id === 'h' || f.id === 'w')) return false;
      if (dictado.compas.ternario && f.tuplet) return false;
      return nivelInfo.figurasPermitidas.includes(f.id) || f.id === 'q' || f.id === '8';
    });

    const alts = [
      { id: 'auto', label: 'Armadura' },
      { id: '#', label: '♯ Sost.' },
      { id: 'b', label: '♭ Bemol' },
      { id: 'n', label: '♮ Becuadro' },
    ];

    const hayNotas = fichaAlumno.some((c) => c.notasVoz1.length > 0 || c.notasVoz2.length > 0);
    const compActivo = fichaAlumno[ultimoCompasEditado];
    const hayEnCompActivo = Boolean(
      compActivo && (compActivo.notasVoz1.length > 0 || compActivo.notasVoz2.length > 0),
    );
    const avisoTuplet =
      tupletActivo && tupletActivo.figId === figuraEditor
        ? `${FIGURAS_VEX[tupletActivo.figId]?.nombre || 'Grupo'}: ${tupletActivo.insertadas}/${tupletActivo.numNotes} notas`
        : null;

    reemplazarContenido(
      toolbarEditorWrap,
      h(
        'div',
        { className: 'stack-xs' },
        h(
          'div',
          { className: 'editor-toolbar flex-between' },
          h(
            'div',
            { className: 'flex-row', style: { flexWrap: 'wrap', gap: '0.5rem' } },
            h(
              'div',
              { className: 'segmented-group', role: 'group', 'aria-label': 'Figura rítmica', style: { flexWrap: 'wrap' } },
              ...figurasValidas.map((fig) =>
                h(
                  'button',
                  {
                    type: 'button',
                    className: `segmented-btn${!herramientaBorrar && figuraEditor === fig.id ? ' is-active' : ''}`,
                    title: fig.nombre,
                    onClick: () => {
                      herramientaBorrar = false;
                      if (figuraEditor !== fig.id) tupletActivo = null;
                      figuraEditor = fig.id;
                      renderToolbarEditor();
                      renderPartitura();
                    },
                  },
                  `${fig.simbolo} ${fig.nombreCorto || fig.nombre}`,
                ),
              ),
            ),
            h(
              'div',
              { className: 'segmented-group', role: 'group', 'aria-label': 'Alteración' },
              ...alts.map((a) =>
                h(
                  'button',
                  {
                    type: 'button',
                    className: `segmented-btn${modoAlteracion === a.id ? ' is-active' : ''}`,
                    onClick: () => {
                      modoAlteracion = a.id;
                      renderToolbarEditor();
                      renderPartitura();
                    },
                  },
                  a.label,
                ),
              ),
            ),
          ),
          h(
            'div',
            { className: 'flex-row', style: { flexWrap: 'wrap', gap: '0.4rem' } },
            h(
              'button',
              {
                type: 'button',
                className: 'btn btn-sm btn-outline',
                disabled: !hayNotas || Boolean(evaluacion),
                title: 'Deshacer la última nota añadida (Backspace, Delete o Ctrl+Z)',
                onClick: deshacerUltimaNota,
              },
              icono('Undo2', 13),
              h('span', null, 'Deshacer'),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'btn btn-sm btn-outline',
                disabled: !hayEnCompActivo || Boolean(evaluacion),
                title: `Vaciar únicamente el compás ${ultimoCompasEditado + 1}`,
                onClick: limpiarCompasActivo,
              },
              icono('RotateCcw', 13),
              h('span', null, `Limpiar c. ${ultimoCompasEditado + 1}`),
            ),
            h(
              'button',
              {
                type: 'button',
                className: `btn btn-sm ${herramientaBorrar ? 'btn-red' : 'btn-outline'}`,
                title: 'Activar goma para borrar notas con clic izquierdo (útil en táctil)',
                onClick: () => {
                  herramientaBorrar = !herramientaBorrar;
                  renderToolbarEditor();
                  renderPartitura();
                },
              },
              icono('Trash2', 13),
              h('span', null, herramientaBorrar ? 'Goma activa' : 'Goma'),
            ),
            h(
              'button',
              {
                type: 'button',
                className: `btn btn-sm ${config.silenciarAlPonerNota ? 'btn-dark' : 'btn-outline'}`,
                'aria-pressed': String(config.silenciarAlPonerNota),
                title: 'Silenciar o activar el sonido al colocar notas en el pentagrama',
                onClick: () => {
                  config.silenciarAlPonerNota = !config.silenciarAlPonerNota;
                  renderToolbarEditor();
                },
              },
              icono(config.silenciarAlPonerNota ? 'VolumeX' : 'Volume2', 13),
              h('span', null, config.silenciarAlPonerNota ? 'Mudo' : 'Sonido'),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'btn btn-sm btn-outline',
                disabled: !hayNotas,
                onClick: () => {
                  fichaAlumno = crearFichaVaciaAlumno(dictado);
                  evaluacion = null;
                  historialEdicion = [];
                  tupletActivo = null;
                  renderCabeceraFicha();
                  renderToolbarEditor();
                  renderPartitura();
                  renderResultado();
                },
              },
              icono('Trash2', 13),
              h('span', null, 'Vaciar'),
            ),
          ),
        ),
        h(
          'div',
          { className: 'flex-between', style: { gap: '0.5rem', padding: '0 0.25rem' } },
          h(
            'span',
            { className: 'text-xs-muted' },
            'Clic en pentagrama para añadir · Clic derecho sobre una nota para borrar · Backspace / Ctrl+Z deshace',
          ),
          avisoTuplet
            ? h(
                'span',
                {
                  className: 'font-mono-tabular',
                  style: {
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    color: '#92400e',
                  },
                },
                avisoTuplet,
              )
            : null,
        ),
      ),
    );
  };

  const borrarNotaEspecifica = ({ compasIdx, voz, notaIdx }) => {
    if (modoVista !== 'ficha' || !editorActivo || evaluacion) return;
    const comp = fichaAlumno[compasIdx];
    if (!comp) return;
    const lista = voz === 2 ? comp.notasVoz2 : comp.notasVoz1;
    const objetivo = lista[notaIdx];
    if (!objetivo) return;

    const filtrada = lista.filter((_, idx) => idx !== notaIdx);
    const recalc = recalcularAlteracionesCompas(filtrada, dictado.tonalidad);
    if (voz === 2) comp.notasVoz2 = recalc;
    else comp.notasVoz1 = recalc;

    historialEdicion = historialEdicion.filter((item) => item.notaId !== objetivo.id);
    if (tupletActivo && objetivo.tuplet?.id === tupletActivo.id) {
      tupletActivo = null;
    }
    ultimoCompasEditado = compasIdx;
    ultimaVozEditada = voz;
    mensajeEstadoReprod = '';

    renderCabeceraFicha();
    renderToolbarEditor();
    renderPartitura();
  };

  const deshacerUltimaNota = () => {
    if (modoVista !== 'ficha' || !editorActivo || evaluacion) return;

    // 1. Intentar por pila exacta de inserciones
    while (historialEdicion.length > 0) {
      const ult = historialEdicion.pop();
      const comp = fichaAlumno[ult.compasIdx];
      if (!comp) continue;
      const lista = ult.voz === 2 ? comp.notasVoz2 : comp.notasVoz1;
      const idx = lista.findIndex((n) => n.id === ult.notaId);
      if (idx >= 0) {
        const filtrada = lista.filter((_, i) => i !== idx);
        const recalc = recalcularAlteracionesCompas(filtrada, dictado.tonalidad);
        if (ult.voz === 2) comp.notasVoz2 = recalc;
        else comp.notasVoz1 = recalc;
        if (tupletActivo && ult.tupletId && tupletActivo.id === ult.tupletId) {
          tupletActivo.insertadas = Math.max(0, tupletActivo.insertadas - 1);
          if (tupletActivo.insertadas === 0) tupletActivo = null;
        }
        ultimoCompasEditado = ult.compasIdx;
        ultimaVozEditada = ult.voz;
        renderCabeceraFicha();
        renderToolbarEditor();
        renderPartitura();
        return;
      }
    }

    // 2. Respaldo: borrar la última nota del último compás editado (o del último con notas)
    const ordenComp = [
      ultimoCompasEditado,
      ...fichaAlumno.map((_, i) => i).reverse(),
    ];
    for (const cIdx of ordenComp) {
      const comp = fichaAlumno[cIdx];
      if (!comp) continue;
      const vozPref = ultimaVozEditada === 2 ? [2, 1] : [1, 2];
      for (const v of vozPref) {
        const lista = v === 2 ? comp.notasVoz2 : comp.notasVoz1;
        if (lista.length > 0) {
          const recalc = recalcularAlteracionesCompas(lista.slice(0, -1), dictado.tonalidad);
          if (v === 2) comp.notasVoz2 = recalc;
          else comp.notasVoz1 = recalc;
          ultimoCompasEditado = cIdx;
          ultimaVozEditada = v;
          renderCabeceraFicha();
          renderToolbarEditor();
          renderPartitura();
          return;
        }
      }
    }
  };

  const limpiarCompasActivo = () => {
    if (modoVista !== 'ficha' || !editorActivo || evaluacion) return;
    const comp = fichaAlumno[ultimoCompasEditado];
    if (!comp) return;
    comp.notasVoz1 = [];
    comp.notasVoz2 = [];
    historialEdicion = historialEdicion.filter((item) => item.compasIdx !== ultimoCompasEditado);
    if (tupletActivo && tupletActivo.compasIdx === ultimoCompasEditado) {
      tupletActivo = null;
    }
    renderCabeceraFicha();
    renderToolbarEditor();
    renderPartitura();
  };

  const insertarNotaEnFicha = ({ compasIdx, voz, infoNota }) => {
    if (herramientaBorrar || evaluacion) return;
    const comp = fichaAlumno[compasIdx];
    if (!comp) return;

    const fig = FIGURAS_VEX[figuraEditor] || FIGURAS_VEX.q;
    const lista = voz === 2 ? comp.notasVoz2 : comp.notasVoz1;
    const sumaActual = lista.reduce((acc, n) => acc + (n.negras || 1), 0);

    // Si estamos iniciando un grupo de valoración especial, comprobar que quepa el grupo entero (1 negra)
    const esContinuacionTuplet = Boolean(
      fig.tuplet &&
        tupletActivo &&
        tupletActivo.figId === fig.id &&
        tupletActivo.compasIdx === compasIdx &&
        tupletActivo.voz === voz &&
        tupletActivo.insertadas < tupletActivo.numNotes,
    );

    const espacioNecesario = fig.tuplet && !esContinuacionTuplet ? 1 : fig.negras;
    if (sumaActual + espacioNecesario > dictado.compas.negrasPorCompas + 0.004) {
      mensajeEstadoReprod = `El compás ${compasIdx + 1} no tiene espacio para ${fig.nombre} (${dictado.compas.texto}). Elige una figura más corta o pasa al siguiente compás.`;
      renderTransporte();
      return;
    }

    let infoTuplet = null;
    if (fig.tuplet) {
      if (esContinuacionTuplet) {
        tupletActivo.insertadas += 1;
        infoTuplet = {
          id: tupletActivo.id,
          numNotes: fig.tuplet.numNotes,
          notesOccupied: fig.tuplet.notesOccupied,
          label: fig.tuplet.label,
        };
        if (tupletActivo.insertadas >= tupletActivo.numNotes) {
          tupletActivo = null;
        }
      } else {
        seqTupletAlumno += 1;
        const nuevoId = `alu-t-${compasIdx}-v${voz}-${seqTupletAlumno}`;
        tupletActivo = {
          figId: fig.id,
          compasIdx,
          voz,
          id: nuevoId,
          insertadas: 1,
          numNotes: fig.tuplet.numNotes,
        };
        infoTuplet = {
          id: nuevoId,
          numNotes: fig.tuplet.numNotes,
          notesOccupied: fig.tuplet.notesOccupied,
          label: fig.tuplet.label,
        };
      }
    } else {
      tupletActivo = null;
    }

    const nuevaNota = {
      id: `alu-c${compasIdx}-v${voz}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ...infoNota,
      duracionVex: fig.baseDur,
      puntillo: fig.puntillo,
      figuraId: fig.id,
      negras: fig.negras,
      tuplet: infoTuplet,
      inicioEnCompas: sumaActual,
      bloqueada: false,
    };

    const nuevaLista = recalcularAlteracionesCompas([...lista, nuevaNota], dictado.tonalidad);
    if (voz === 2) comp.notasVoz2 = nuevaLista;
    else comp.notasVoz1 = nuevaLista;

    historialEdicion.push({
      compasIdx,
      voz,
      notaId: nuevaNota.id,
      tupletId: infoTuplet?.id || null,
    });
    ultimoCompasEditado = compasIdx;
    ultimaVozEditada = voz;

    if (!config.silenciarAlPonerNota) {
      sonarNotaPiano(infoNota.midi, 0.55, voz);
    }
    mensajeEstadoReprod = '';
    renderCabeceraFicha();
    renderToolbarEditor();
    renderPartitura();
  };

  const manejarClickNota = ({ compasIdx, voz, notaIdx, nota }) => {
    if (modoVista === 'ficha' && editorActivo && herramientaBorrar && !evaluacion) {
      borrarNotaEspecifica({ compasIdx, voz, notaIdx });
      return;
    }
    ultimoCompasEditado = compasIdx;
    ultimaVozEditada = voz;
    sonarNotaPiano(nota.midi, 0.65, voz);
    renderToolbarEditor();
  };

  const corregirFicha = () => {
    detenerTodo();
    evaluacion = evaluarFichaAlumno(dictado, fichaAlumno);
    if (evaluacion.scorePercent >= 70) {
      sonarAcierto();
    } else {
      sonarFallo();
    }

    alGuardarResultado({
      id: `hab-${Date.now()}`,
      playerId: usuarioActivo.id,
      playerName: usuarioActivo.name,
      skillId: 'dictado_musical',
      date: new Date().toISOString(),
      scorePercent: evaluacion.scorePercent,
      metrics: {
        nivel: dictado.nivel,
        nivelTitulo: dictado.nivelInfo.titulo,
        tonalidad: dictado.tonalidad.nombre,
        compas: dictado.compas.texto,
        aciertosExactos: evaluacion.aciertosExactos,
        totalNotas: evaluacion.totalNotas,
        escuchas,
      },
    });

    renderMetaYHistorial();
    renderToolbarEditor();
    renderPartitura();
    renderResultado();
  };

  const renderPartitura = () => {
    controladorPartitura = renderizarPartituraVexFlow(partituraWrap, {
      dictado,
      modoVista,
      fichaAlumno,
      evaluacion,
      editorActivo: editorActivo && !herramientaBorrar && !evaluacion,
      modoBorrar: herramientaBorrar,
      modoAlteracion,
      figuraEditor,
      voz1Activa: dictado.dosVoces ? config.voz1Activa : true,
      voz2Activa: dictado.dosVoces ? config.voz2Activa : false,
      alClickEnCompas: insertarNotaEnFicha,
      alClickEnNota: manejarClickNota,
      alBorrarNota: borrarNotaEspecifica,
    });
  };

  const renderResultado = () => {
    if (!evaluacion) {
      reemplazarContenido(resultadoWrap);
      return;
    }
    const ok = evaluacion.scorePercent >= 70;
    reemplazarContenido(
      resultadoWrap,
      h(
        'div',
        {
          className: 'card-white flex-between',
          style: {
            borderColor: ok ? '#10b981' : '#f59e0b',
            background: ok ? '#f0fdf4' : '#fffbeb',
            padding: '0.9rem 1.15rem',
          },
        },
        h(
          'div',
          { className: 'flex-row' },
          icono(ok ? 'CheckCircle2' : 'XCircle', 22, ok ? '#047857' : '#b45309'),
          h(
            'div',
            null,
            h(
              'div',
              { style: { fontWeight: '700', fontSize: '1rem', color: '#1c1917' } },
              `Corrección de la ficha: ${evaluacion.scorePercent}%`,
            ),
            h(
              'div',
              { className: 'text-xs-muted font-mono-tabular' },
              `Exactas (verde): ${evaluacion.aciertosExactos}/${evaluacion.totalNotas} · Alturas: ${evaluacion.aciertosAltura}/${evaluacion.totalNotas} · Ritmo: ${evaluacion.aciertosRitmo}/${evaluacion.totalNotas}`,
            ),
          ),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'btn btn-dark btn-sm',
            onClick: () => {
              modoVista = 'solucion';
              renderCabeceraFicha();
              renderToolbarEditor();
              renderPartitura();
            },
          },
          icono('Eye', 14),
          h('span', null, 'Ver solución completa'),
        ),
      ),
    );
  };

  const renderTodo = () => {
    renderAvisoSilencio();
    renderEstadoPiano();
    renderMetaYHistorial();
    renderNiveles();
    renderAjustes();
    renderTransporte();
    renderCabeceraFicha();
    renderToolbarEditor();
    renderPartitura();
    renderResultado();
  };

  // Atajos de teclado cómodos para borrar/deshacer notas sin cambiar de herramienta
  const manejarKeydown = (ev) => {
    const tag = ev.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (modoVista !== 'ficha' || !editorActivo || evaluacion) return;

    const esUndo = (ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z';
    const esBackspace = ev.key === 'Backspace' || ev.key === 'Delete';
    if (esUndo || esBackspace) {
      ev.preventDefault();
      deshacerUltimaNota();
    }
  };
  window.addEventListener('keydown', manejarKeydown);

  // Redimensionar automáticamente la partitura para que siempre quepa entera sin scroll horizontal
  let resizeTimer = null;
  let ultimoAnchoSheet = 0;
  const manejarResize = () => {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const nuevoAncho = Math.round(partituraWrap.clientWidth || 0);
      if (nuevoAncho > 0 && Math.abs(nuevoAncho - ultimoAnchoSheet) >= 24 && !destruido && dictado) {
        ultimoAnchoSheet = nuevoAncho;
        renderPartitura();
      }
    }, 120);
  };
  let resizeObserver = null;
  if (typeof window.ResizeObserver === 'function') {
    resizeObserver = new window.ResizeObserver(manejarResize);
    resizeObserver.observe(partituraWrap);
  } else {
    window.addEventListener('resize', manejarResize);
  }

  let destruido = false;
  crearNuevoDictado();
  if (!window.Vex?.Flow) {
    asegurarVexFlow().then((vf) => {
      if (vf && !destruido) renderPartitura();
    });
  }
  asegurarToneJs();

  const el = h(
    'main',
    { className: 'container-2xl container-dictado stack-md' },
    h(
      'div',
      { className: 'flex-between' },
      h(
        'button',
        {
          type: 'button',
          className: 'btn-link-back',
          onClick: () => {
            detenerTodo();
            alVolver();
          },
        },
        icono('ArrowLeft', 16),
        h('span', null, 'Volver a Música'),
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
        { className: 'flex-between section-header-sm' },
        h(
          'div',
          { className: 'stack-xs' },
          h(
            'span',
            { className: 'kicker' },
            'Otras habilidades · Entrenamiento auditivo progresivo (1 y 2 voces)',
          ),
          h('h1', { className: 'title-lg' }, 'Dictado Musical Progresivo'),
        ),
        ajustesWrap,
      ),
      nivelesWrap,
    ),
    h(
      'section',
      { className: 'paper-board card-panel stack-md' },
      transporteWrap,
      cabeceraFichaWrap,
      toolbarEditorWrap,
      partituraWrap,
      resultadoWrap,
    ),
    h(
      'section',
      { className: 'card-white stack-sm' },
      h('h2', { className: 'font-display', style: { fontSize: '1rem', fontWeight: '700' } }, 'Últimas fichas corregidas'),
      historialWrap,
    ),
  );

  return {
    el,
    destruir: () => {
      destruido = true;
      detenerTodo();
      desuscribirAudio();
      window.removeEventListener('keydown', manejarKeydown);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener('resize', manejarResize);
      }
    },
  };
}
