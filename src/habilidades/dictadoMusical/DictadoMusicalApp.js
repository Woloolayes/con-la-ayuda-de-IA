import { obtenerEstadisticasHabilidad } from '../../utils/almacenamiento.js';
import { h, reemplazarContenido } from '../../utils/dom.js';
import { icono } from '../../utils/iconos.js';
import { estaSilenciado, sonarAcierto, sonarFallo } from '../../utils/sonido.js';
import {
  detenerReproduccionPiano,
  reproducirSecuencia,
  sonarAcordeReferencia,
  sonarNotaPiano,
} from './audioPiano.js';
import { crearPentagramaSvg } from './pentagramaSvg.js';
import {
  FIGURAS,
  LISTA_FIGURAS,
  MODOS_DICTADO,
  TONALIDADES,
  construirTecladoPiano,
  describirIntervalo,
  describirMidi,
  evaluarDictado,
  generarDictado,
  obtenerTonalidad,
} from './teoriaMusical.js';

export function DictadoMusicalApp({
  usuarioActivo,
  historialHabilidades,
  alGuardarResultado,
  alActivarSonidoGlobal,
  alVolver,
}) {
  let config = {
    modo: 'melodico',
    tonalidadId: 'do_mayor',
    longitud: 6,
    bpm: 76,
    primeraNotaGuia: true,
    pulsoPrevio: false,
    mostrarNombres: true,
  };

  let objetivo = [];
  let respuesta = [];
  let evaluacion = null;
  let reproduciendo = null; // null | 'objetivo' | 'respuesta' | 'solucion'
  let indiceActivoObjetivo = -1;
  let indiceActivoRespuesta = -1;
  let escuchas = 0;
  let modoSoloProbar = false;
  let figuraSeleccionada = 'negra';
  let tecladoTimers = [];

  const avisoSilencioWrap = h('div', null);
  const metaHeaderEl = h('span', { className: 'text-xs-muted tabular-nums' });
  const estadoProgresoEl = h('div', { className: 'text-xs-muted font-mono-tabular' });
  const btnEscucharDictado = h('button', { type: 'button', className: 'btn btn-dark' });
  const btnEscucharLento = h('button', { type: 'button', className: 'btn btn-outline btn-sm' });
  const btnEscucharMia = h('button', { type: 'button', className: 'btn btn-outline btn-sm' });
  const btnTonica = h(
    'button',
    {
      type: 'button',
      className: 'btn btn-outline btn-sm',
      onClick: () => {
        if (estaSilenciado()) return;
        detenerTodo();
        const t = obtenerTonalidad(config.tonalidadId);
        sonarAcordeReferencia(t.acordeTonica, t.tonicaMidi);
      },
    },
    icono('Music', 14, '#b45309'),
    h('span', null, 'Escuchar tónica'),
  );

  const staffRespuestaWrap = h('div', { className: 'staff-box' });
  const resultadoWrap = h('div', null);
  const figurasWrap = h('div', null);
  const pianoWrap = h('div', { className: 'piano-scroll' });
  const accionesInferioresWrap = h('div', { className: 'flex-between' });
  const historialRecienteWrap = h('div', { className: 'stack-xs' });

  const botonesTeclaPorMidi = new Map();

  const detenerTodo = () => {
    detenerReproduccionPiano();
    reproduciendo = null;
    indiceActivoObjetivo = -1;
    indiceActivoRespuesta = -1;
  };

  const iluminarTecla = (midi) => {
    const btn = botonesTeclaPorMidi.get(midi);
    if (!btn) return;
    btn.classList.add('is-playing');
    const tId = window.setTimeout(() => {
      btn.classList.remove('is-playing');
    }, 240);
    tecladoTimers.push(tId);
  };

  const generarNuevoDictado = (reproducirAuto = false) => {
    detenerTodo();
    evaluacion = null;
    escuchas = 0;
    const longitudReal = config.modo === 'intervalos' ? 2 : config.longitud;
    objetivo = generarDictado({
      tonalidadId: config.tonalidadId,
      modo: config.modo,
      longitud: longitudReal,
    });
    respuesta =
      config.primeraNotaGuia && objetivo.length > 0 ? [{ ...objetivo[0] }] : [];
    renderTodo();
    if (reproducirAuto && !estaSilenciado()) {
      reproducirDictado(1);
    }
  };

  const reproducirDictado = (factorVelocidad = 1) => {
    if (reproduciendo === 'objetivo') {
      detenerTodo();
      renderControlesAudio();
      renderPentagramas();
      return;
    }
    detenerTodo();
    reproduciendo = 'objetivo';
    escuchas += 1;
    renderControlesAudio();

    reproducirSecuencia(objetivo, config.bpm, {
      factorVelocidad,
      pulsoPrevio: config.pulsoPrevio,
      alPaso: (idx) => {
        indiceActivoObjetivo = idx;
        if (evaluacion) renderResultado();
      },
      alTerminar: () => {
        reproduciendo = null;
        indiceActivoObjetivo = -1;
        renderControlesAudio();
        if (evaluacion) renderResultado();
      },
    });
  };

  const reproducirLista = (tipo) => {
    const notas = tipo === 'solucion' ? objetivo : respuesta;
    if (notas.length === 0) return;

    if (reproduciendo === tipo) {
      detenerTodo();
      renderControlesAudio();
      renderPentagramas();
      if (evaluacion) renderResultado();
      return;
    }

    detenerTodo();
    reproduciendo = tipo;
    renderControlesAudio();

    reproducirSecuencia(notas, config.bpm, {
      factorVelocidad: 1,
      pulsoPrevio: false,
      alPaso: (idx, nota) => {
        if (tipo === 'respuesta') {
          indiceActivoRespuesta = idx;
          if (nota) iluminarTecla(nota.midi);
          renderPentagramas();
        } else {
          indiceActivoObjetivo = idx;
          if (nota) iluminarTecla(nota.midi);
          if (evaluacion) renderResultado();
        }
      },
      alTerminar: () => {
        reproduciendo = null;
        indiceActivoRespuesta = -1;
        indiceActivoObjetivo = -1;
        renderControlesAudio();
        renderPentagramas();
        if (evaluacion) renderResultado();
      },
    });
  };

  const pulsarTeclaPiano = (midi) => {
    iluminarTecla(midi);
    sonarNotaPiano(midi, 0.55, 0, 0.25);

    if (modoSoloProbar || evaluacion) return;
    const limite = objetivo.length;
    if (respuesta.length >= limite) return;

    const figId = config.modo === 'melodico_ritmico' ? figuraSeleccionada : config.modo === 'intervalos' ? 'blanca' : 'negra';
    const fig = FIGURAS[figId] || FIGURAS.negra;
    respuesta = [...respuesta, { midi, figura: fig.id, tiempos: fig.tiempos }];
    renderPentagramas();
    renderControlesAudio();
    renderAccionesInferiores();
  };

  const deshacerUltima = () => {
    if (evaluacion) return;
    const minimo = config.primeraNotaGuia ? 1 : 0;
    if (respuesta.length <= minimo) return;
    respuesta = respuesta.slice(0, -1);
    renderPentagramas();
    renderControlesAudio();
    renderAccionesInferiores();
  };

  const limpiarRespuesta = () => {
    if (evaluacion) return;
    respuesta = config.primeraNotaGuia && objetivo.length > 0 ? [{ ...objetivo[0] }] : [];
    renderPentagramas();
    renderControlesAudio();
    renderAccionesInferiores();
  };

  const comprobarDictado = () => {
    if (respuesta.length === 0 || evaluacion) return;
    detenerTodo();
    evaluacion = evaluarDictado(objetivo, respuesta, config.modo);
    if (evaluacion.scorePercent >= 70) {
      sonarAcierto();
    } else {
      sonarFallo();
    }

    const tonalidad = obtenerTonalidad(config.tonalidadId);
    const modoInfo = MODOS_DICTADO.find((m) => m.id === config.modo) || MODOS_DICTADO[0];
    alGuardarResultado({
      id: `hab-${Date.now()}`,
      playerId: usuarioActivo.id,
      playerName: usuarioActivo.name,
      skillId: 'dictado_musical',
      date: new Date().toISOString(),
      scorePercent: evaluacion.scorePercent,
      metrics: {
        total: evaluacion.total,
        aciertosExactos: evaluacion.aciertosExactos,
        aciertosAltura: evaluacion.aciertosAltura,
        aciertosRitmo: evaluacion.aciertosRitmo,
        escuchas,
        tonalidad: tonalidad.nombre,
        modo: modoInfo.nombre,
      },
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
          'El sonido global está silenciado. Actívalo para poder escuchar las notas y el dictado.',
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

  const renderMetaHeader = () => {
    const stats = obtenerEstadisticasHabilidad(
      historialHabilidades,
      usuarioActivo.id,
      'dictado_musical',
    );
    metaHeaderEl.textContent = `Usuario: ${usuarioActivo.name} · Mejor marca: ${stats.mejor}% · ${stats.total} ${
      stats.total === 1 ? 'dictado' : 'dictados'
    }`;

    const recientes = historialHabilidades
      .filter((item) => item.playerId === usuarioActivo.id && item.skillId === 'dictado_musical')
      .slice(0, 5);

    if (recientes.length === 0) {
      reemplazarContenido(
        historialRecienteWrap,
        h('p', { className: 'text-xs-muted' }, 'Todavía no has completado ningún dictado musical.'),
      );
    } else {
      reemplazarContenido(
        historialRecienteWrap,
        ...recientes.map((item) =>
          h(
            'div',
            { className: 'result-row', style: { fontSize: '0.8rem', padding: '0.45rem 0' } },
            h(
              'div',
              { style: { minWidth: 0 } },
              h('div', { style: { fontWeight: '600', color: '#1c1917' } }, item.metrics?.modo || 'Dictado'),
              h('div', { className: 'text-xs-muted' }, item.metrics?.tonalidad || ''),
            ),
            h('div', { className: 'font-mono-tabular', style: { fontWeight: '700', color: '#92400e' } }, `${item.scorePercent}%`),
          ),
        ),
      );
    }
  };

  const renderControlesAudio = () => {
    const tocandoObj = reproduciendo === 'objetivo';
    const tocandoMia = reproduciendo === 'respuesta';

    btnEscucharDictado.onclick = () => reproducirDictado(1);
    reemplazarContenido(
      btnEscucharDictado,
      icono(tocandoObj ? 'X' : 'Play', 16),
      h('span', null, tocandoObj ? 'Detener' : 'Escuchar dictado'),
    );

    btnEscucharLento.disabled = tocandoObj;
    btnEscucharLento.onclick = () => reproducirDictado(0.75);
    reemplazarContenido(
      btnEscucharLento,
      icono('Headphones', 14),
      h('span', null, 'Lento 0.75×'),
    );

    btnEscucharMia.disabled = respuesta.length === 0;
    btnEscucharMia.onclick = () => reproducirLista('respuesta');
    reemplazarContenido(
      btnEscucharMia,
      icono(tocandoMia ? 'X' : 'Volume2', 14),
      h('span', null, tocandoMia ? 'Detener mía' : 'Escuchar mi respuesta'),
    );

    estadoProgresoEl.textContent = `Notas escritas: ${respuesta.length}/${objetivo.length} · Escuchas: ${escuchas}`;
  };

  const renderPentagramas = () => {
    const svgResp = crearPentagramaSvg({
      notas: respuesta,
      tonalidadId: config.tonalidadId,
      indiceActivo: indiceActivoRespuesta,
      evaluacion: evaluacion ? evaluacion.detalle : null,
      mostrarNombres: config.mostrarNombres,
      alClickNota: (_, nota) => {
        iluminarTecla(nota.midi);
        sonarNotaPiano(nota.midi, 0.5, 0, 0.22);
      },
    });
    reemplazarContenido(staffRespuestaWrap, svgResp);
  };

  const renderResultado = () => {
    if (!evaluacion) {
      reemplazarContenido(resultadoWrap);
      return;
    }

    const svgSolucion = crearPentagramaSvg({
      notas: objetivo,
      tonalidadId: config.tonalidadId,
      indiceActivo: indiceActivoObjetivo,
      mostrarNombres: true,
    });

    const intervaloTexto =
      config.modo === 'intervalos' && objetivo.length === 2
        ? describirIntervalo(objetivo[0].midi, objetivo[1].midi)
        : null;

    const buenResultado = evaluacion.scorePercent >= 70;

    reemplazarContenido(
      resultadoWrap,
      h(
        'div',
        {
          className: 'card-white stack-sm',
          style: {
            borderColor: buenResultado ? '#10b981' : '#f59e0b',
            background: buenResultado ? '#f0fdf4' : '#fffbeb',
            padding: '1rem',
          },
        },
        h(
          'div',
          { className: 'flex-between' },
          h(
            'div',
            { className: 'flex-row' },
            icono(buenResultado ? 'CheckCircle2' : 'XCircle', 20, buenResultado ? '#047857' : '#b45309'),
            h(
              'div',
              null,
              h(
                'div',
                { style: { fontWeight: '700', fontSize: '1rem', color: '#1c1917' } },
                `Resultado: ${evaluacion.scorePercent}%`,
              ),
              h(
                'div',
                { className: 'text-xs-muted font-mono-tabular' },
                config.modo === 'melodico_ritmico'
                  ? `Alturas: ${evaluacion.aciertosAltura}/${evaluacion.total} · Figuras: ${evaluacion.aciertosRitmo}/${evaluacion.total}`
                  : `Notas correctas: ${evaluacion.aciertosAltura}/${evaluacion.total}${
                      intervaloTexto ? ` · Intervalo: ${intervaloTexto}` : ''
                    }`,
              ),
            ),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'btn btn-outline btn-sm',
              onClick: () => reproducirLista('solucion'),
            },
            icono(reproduciendo === 'solucion' ? 'X' : 'Play', 14),
            h('span', null, reproduciendo === 'solucion' ? 'Detener solución' : 'Escuchar solución'),
          ),
        ),
        h(
          'div',
          { className: 'stack-xs' },
          h('div', { className: 'text-xs-muted', style: { fontWeight: '600' } }, 'Solución correcta:'),
          h('div', { className: 'staff-box', style: { background: '#ffffff' } }, svgSolucion),
        ),
        h(
          'div',
          { className: 'dictation-diff-strip font-mono-tabular' },
          ...evaluacion.detalle.map((d, i) => {
            const nomEsp = d.esperada ? describirMidi(d.esperada.midi, config.tonalidadId).nombreCorto : '—';
            const nomResp = d.respuesta ? describirMidi(d.respuesta.midi, config.tonalidadId).nombreCorto : '—';
            return h(
              'span',
              {
                className: `diff-item ${d.exacta ? 'is-ok' : 'is-err'}`,
              },
              `${i + 1}. ${d.exacta ? `✓ ${nomEsp}` : `✗ ${nomResp} (era ${nomEsp})`}`,
            );
          }),
        ),
      ),
    );
  };

  const renderFiguras = () => {
    if (config.modo !== 'melodico_ritmico') {
      reemplazarContenido(
        figurasWrap,
        h(
          'div',
          { className: 'flex-between' },
          h(
            'span',
            { className: 'text-xs-muted' },
            config.modo === 'intervalos'
              ? 'Modo intervalos: figuras en blancas (2 tiempos)'
              : 'Modo melódico: figuras en negras (1 tiempo)',
          ),
          h(
            'button',
            {
              type: 'button',
              className: `btn btn-sm ${modoSoloProbar ? 'btn-amber' : 'btn-outline'}`,
              onClick: () => {
                modoSoloProbar = !modoSoloProbar;
                renderFiguras();
              },
            },
            h('span', null, modoSoloProbar ? 'Modo: Solo probar teclas' : 'Modo: Escribir en pentagrama'),
          ),
        ),
      );
      return;
    }

    reemplazarContenido(
      figurasWrap,
      h(
        'div',
        { className: 'flex-between' },
        h(
          'div',
          { className: 'segmented-group', role: 'group', 'aria-label': 'Figura rítmica' },
          ...LISTA_FIGURAS.map((fig) =>
            h(
              'button',
              {
                type: 'button',
                className: `segmented-btn${figuraSeleccionada === fig.id ? ' is-active' : ''}`,
                onClick: () => {
                  figuraSeleccionada = fig.id;
                  renderFiguras();
                },
              },
              `${fig.simbolo} ${fig.nombre}`,
            ),
          ),
        ),
        h(
          'button',
          {
            type: 'button',
            className: `btn btn-sm ${modoSoloProbar ? 'btn-amber' : 'btn-outline'}`,
            onClick: () => {
              modoSoloProbar = !modoSoloProbar;
              renderFiguras();
            },
          },
          h('span', null, modoSoloProbar ? 'Modo: Solo probar teclas' : 'Modo: Escribir en pentagrama'),
        ),
      ),
    );
  };

  const renderPiano = () => {
    const teclas = construirTecladoPiano(config.tonalidadId);
    const tonalidad = obtenerTonalidad(config.tonalidadId);
    const setEscala = new Set(tonalidad.midis);

    const blancas = teclas.filter((t) => !t.esNegra);
    const negras = teclas.filter((t) => t.esNegra);

    // Posición relativa de cada tecla negra sobre las 12 blancas (Do4=0 .. Sol5=11)
    const posicionBlancaPorMidi = new Map();
    blancas.forEach((b, idx) => posicionBlancaPorMidi.set(b.midi, idx));

    botonesTeclaPorMidi.clear();

    const elBlancas = blancas.map((t) => {
      const enEscala = setEscala.has(t.midi);
      const btn = h(
        'button',
        {
          type: 'button',
          className: `piano-white-key${enEscala ? '' : ' is-out-of-scale'}`,
          'aria-label': t.nombre,
          onClick: () => pulsarTeclaPiano(t.midi),
        },
        config.mostrarNombres
          ? h('span', { className: 'piano-key-label' }, t.nombreCorto + (t.octava === 5 ? '′' : ''))
          : null,
      );
      botonesTeclaPorMidi.set(t.midi, btn);
      return btn;
    });

    const elNegras = negras.map((t) => {
      const idxIzq = posicionBlancaPorMidi.get(t.midi - 1) ?? 0;
      const pctLeft = ((idxIzq + 0.68) / blancas.length) * 100;
      const pctWidth = (0.64 / blancas.length) * 100;
      const enEscala = setEscala.has(t.midi);

      const btn = h(
        'button',
        {
          type: 'button',
          className: `piano-black-key${enEscala ? '' : ' is-out-of-scale'}`,
          style: { left: `${pctLeft}%`, width: `${pctWidth}%` },
          'aria-label': t.nombre,
          onClick: (e) => {
            e.stopPropagation();
            pulsarTeclaPiano(t.midi);
          },
        },
        config.mostrarNombres
          ? h('span', { className: 'piano-black-label' }, t.nombreCorto)
          : null,
      );
      botonesTeclaPorMidi.set(t.midi, btn);
      return btn;
    });

    reemplazarContenido(
      pianoWrap,
      h(
        'div',
        { className: 'piano-keyboard' },
        h('div', { className: 'piano-whites' }, ...elBlancas),
        ...elNegras,
      ),
    );
  };

  const renderAccionesInferiores = () => {
    const minimo = config.primeraNotaGuia ? 1 : 0;
    reemplazarContenido(
      accionesInferioresWrap,
      h(
        'div',
        { className: 'flex-row', style: { flexWrap: 'wrap' } },
        h(
          'button',
          {
            type: 'button',
            className: 'btn btn-outline btn-sm',
            disabled: Boolean(evaluacion) || respuesta.length <= minimo,
            onClick: deshacerUltima,
          },
          icono('Undo2', 14),
          h('span', null, 'Deshacer'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'btn btn-outline btn-sm',
            disabled: Boolean(evaluacion) || respuesta.length <= minimo,
            onClick: limpiarRespuesta,
          },
          icono('Trash2', 14),
          h('span', null, 'Vaciar'),
        ),
      ),
      h(
        'div',
        { className: 'flex-row', style: { flexWrap: 'wrap' } },
        h(
          'button',
          {
            type: 'button',
            className: 'btn btn-outline',
            onClick: () => generarNuevoDictado(false),
          },
          icono('RotateCcw', 16),
          h('span', null, 'Nuevo dictado'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'btn btn-emerald',
            disabled: Boolean(evaluacion) || respuesta.length === 0,
            onClick: comprobarDictado,
          },
          icono('Check', 16),
          h('span', null, 'Comprobar dictado'),
        ),
      ),
    );
  };

  const renderTodo = () => {
    renderAvisoSilencio();
    renderMetaHeader();
    renderControlesAudio();
    renderPentagramas();
    renderResultado();
    renderFiguras();
    renderPiano();
    renderAccionesInferiores();
  };

  // Controles de configuración lateral
  const selectModo = h(
    'select',
    {
      id: 'dm-modo',
      className: 'select-control',
      style: { width: '100%' },
      onChange: (e) => {
        config.modo = e.target.value;
        selectLongitud.disabled = config.modo === 'intervalos';
        generarNuevoDictado(false);
      },
    },
    MODOS_DICTADO.map((m) =>
      h('option', { value: m.id, selected: m.id === config.modo }, m.nombre),
    ),
  );
  selectModo.value = config.modo;

  const selectTonalidad = h(
    'select',
    {
      id: 'dm-tonalidad',
      className: 'select-control',
      style: { width: '100%' },
      onChange: (e) => {
        config.tonalidadId = e.target.value;
        generarNuevoDictado(false);
      },
    },
    TONALIDADES.map((t) =>
      h('option', { value: t.id, selected: t.id === config.tonalidadId }, t.nombre),
    ),
  );
  selectTonalidad.value = config.tonalidadId;

  const selectLongitud = h(
    'select',
    {
      id: 'dm-longitud',
      className: 'select-control',
      style: { width: '100%' },
      onChange: (e) => {
        config.longitud = parseInt(e.target.value, 10) || 6;
        generarNuevoDictado(false);
      },
    },
    [4, 6, 8, 12].map((n) =>
      h('option', { value: n, selected: n === config.longitud }, `${n} notas`),
    ),
  );
  selectLongitud.value = String(config.longitud);

  const labelBpm = h(
    'span',
    { className: 'font-mono-tabular', style: { fontWeight: '700', fontSize: '0.875rem' } },
    `${config.bpm} BPM`,
  );
  const inputBpm = h('input', {
    id: 'dm-bpm',
    type: 'range',
    min: 50,
    max: 130,
    step: 4,
    value: config.bpm,
    style: { width: '100%', accentColor: '#b45309', cursor: 'pointer' },
    onInput: (e) => {
      config.bpm = parseInt(e.target.value, 10) || 76;
      labelBpm.textContent = `${config.bpm} BPM`;
    },
  });

  const crearToggle = (etiqueta, subtexto, inicial, alCambiar) => {
    const chk = h('input', {
      type: 'checkbox',
      checked: inicial,
      style: { width: '1.15rem', height: '1.15rem', accentColor: '#b45309', cursor: 'pointer', flexShrink: 0 },
      onChange: (e) => alCambiar(e.target.checked),
    });
    return h(
      'label',
      { className: 'flex-between', style: { flexWrap: 'nowrap', cursor: 'pointer', gap: '0.75rem' } },
      h(
        'div',
        null,
        h('span', { style: { display: 'block', fontSize: '0.825rem', fontWeight: '500' } }, etiqueta),
        subtexto ? h('span', { className: 'text-xs-muted' }, subtexto) : null,
      ),
      chk,
    );
  };

  // Atajos de teclado para tocar el piano (fila A-K y alteraciones W-U) + Backspace
  const MAPA_TECLAS_MIDI = {
    a: 60, // Do4
    w: 61,
    s: 62, // Re4
    e: 63,
    d: 64, // Mi4
    f: 65, // Fa4
    t: 66,
    g: 67, // Sol4
    y: 68,
    h: 69, // La4
    u: 70,
    j: 71, // Si4
    k: 72, // Do5
  };

  const manejarTeclado = (e) => {
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === 'Backspace') {
      e.preventDefault();
      deshacerUltima();
      return;
    }

    const k = e.key.toLowerCase();
    if (MAPA_TECLAS_MIDI[k] !== undefined) {
      e.preventDefault();
      pulsarTeclaPiano(MAPA_TECLAS_MIDI[k]);
    }
  };

  window.addEventListener('keydown', manejarTeclado);

  generarNuevoDictado(false);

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
            detenerTodo();
            alVolver();
          },
        },
        icono('ArrowLeft', 16),
        h('span', null, 'Volver a Otras habilidades'),
      ),
      metaHeaderEl,
    ),
    avisoSilencioWrap,
    h(
      'div',
      { className: 'grid-split-12' },
      // Zona principal (escenario interactivo)
      h(
        'section',
        { className: 'col-span-8 paper-board card-panel stack-md' },
        h(
          'div',
          { className: 'section-header-sm flex-between' },
          h(
            'div',
            { className: 'stack-xs' },
            h('span', { className: 'kicker' }, 'Otras habilidades · Entrenamiento auditivo'),
            h('h1', { className: 'title-lg' }, 'Simulador de Dictado Musical'),
          ),
          estadoProgresoEl,
        ),
        h(
          'div',
          { className: 'flex-between', style: { gap: '0.65rem' } },
          h(
            'div',
            { className: 'flex-row', style: { flexWrap: 'wrap' } },
            btnEscucharDictado,
            btnEscucharLento,
            btnTonica,
          ),
          btnEscucharMia,
        ),
        staffRespuestaWrap,
        resultadoWrap,
        figurasWrap,
        pianoWrap,
        h(
          'p',
          { className: 'text-xs-muted' },
          'Atajos de teclado: teclas A S D F G H J K para notas naturales (Do4–Do5), W E T Y U para alteraciones y Retroceso para deshacer.',
        ),
        accionesInferioresWrap,
      ),
      // Panel lateral (ajustes + historial reciente)
      h(
        'aside',
        { className: 'col-span-4 paper-board card-panel stack-md' },
        h(
          'div',
          { className: 'section-header-sm stack-xs' },
          h('h2', { className: 'title-md' }, 'Ajustes del dictado'),
          h('p', { className: 'text-xs-muted' }, 'Personaliza tonalidad, ritmo, velocidad y ayudas.'),
        ),
        h(
          'div',
          { className: 'stack-sm' },
          h(
            'div',
            { className: 'stack-xs' },
            h('label', { for: 'dm-modo', style: { fontSize: '0.825rem', fontWeight: '600' } }, 'Modo de dictado'),
            selectModo,
          ),
          h(
            'div',
            { className: 'stack-xs' },
            h('label', { for: 'dm-tonalidad', style: { fontSize: '0.825rem', fontWeight: '600' } }, 'Tonalidad / Escala'),
            selectTonalidad,
          ),
          h(
            'div',
            { className: 'stack-xs' },
            h('label', { for: 'dm-longitud', style: { fontSize: '0.825rem', fontWeight: '600' } }, 'Longitud de la frase'),
            selectLongitud,
          ),
          h(
            'div',
            { className: 'stack-xs' },
            h(
              'div',
              { className: 'flex-between' },
              h('label', { for: 'dm-bpm', style: { fontSize: '0.825rem', fontWeight: '600' } }, 'Tempo'),
              labelBpm,
            ),
            inputBpm,
          ),
          h(
            'div',
            { className: 'stack-sm', style: { paddingTop: '0.5rem', borderTop: '1px solid var(--border-stone)' } },
            crearToggle(
              'Dar primera nota de referencia',
              'Muestra la nota inicial en el pentagrama',
              config.primeraNotaGuia,
              (val) => {
                config.primeraNotaGuia = val;
                generarNuevoDictado(false);
              },
            ),
            crearToggle(
              'Compás previo (4 clics)',
              'Marca 4 pulsos de metrónomo antes del dictado',
              config.pulsoPrevio,
              (val) => {
                config.pulsoPrevio = val;
              },
            ),
            crearToggle(
              'Mostrar nombres de notas',
              'Etiqueta Do, Re, Mi... en teclado y pentagrama',
              config.mostrarNombres,
              (val) => {
                config.mostrarNombres = val;
                renderPentagramas();
                renderPiano();
              },
            ),
          ),
        ),
        h(
          'div',
          { className: 'stack-sm', style: { paddingTop: '0.75rem', borderTop: '1px solid var(--border-stone)' } },
          h('h3', { className: 'font-display', style: { fontSize: '1rem', fontWeight: '700' } }, 'Últimos dictados'),
          historialRecienteWrap,
        ),
      ),
    ),
  );

  return {
    el,
    destruir: () => {
      detenerTodo();
      window.removeEventListener('keydown', manejarTeclado);
      for (const id of tecladoTimers) {
        window.clearTimeout(id);
      }
      tecladoTimers = [];
    },
  };
}
