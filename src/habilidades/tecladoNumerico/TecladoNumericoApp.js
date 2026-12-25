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
import { sonarAcierto, sonarFallo, sonarTerminado } from '../../utils/sonido.js';
import {
  DEDOS_INFO,
  DISTRIBUCION_NUMPAD,
  MAPA_DEDO_TECLA,
  MODOS_SESION,
  NIVELES_NUMPAD,
  formatearEtiquetaTecla,
  generarBloqueNumpad,
  normalizarEventoTecladoNumpad,
  obtenerNivelNumpad,
  obtenerNombreDedo,
} from './ejerciciosNumpad.js';

export function TecladoNumericoApp({
  usuarioActivo,
  historialHabilidades,
  alGuardarResultado,
  alVolver,
}) {
  const config = {
    nivel: 1,
    modoId: '20',
    conIntro: true,
    mostrarGuia: true,
    soloNumpad: false,
  };

  let estado = 'esperando'; // 'esperando' | 'activo' | 'terminado'
  let cola = [];
  let bloqueActual = '';
  let indiceChar = 0;
  let bloquesCompletados = 0;
  let pulsacionesCorrectas = 0;
  let errores = 0;
  let racha = 0;
  let mejorRacha = 0;
  let erroresPorTecla = {};
  let errorUltimoChar = false;
  let mensajeGuia = '';

  let tiempoInicioMs = 0;
  let tiempoFinMs = 0;
  let relojTimer = null;
  let flashTimer = null;
  let stageFlashTimer = null;
  let teclasDom = new Map();
  let resumenFinal = null;

  const metaHeaderEl = h('span', { className: 'text-xs-muted tabular-nums' });
  const nivelesWrap = h('div', { className: 'levels-grid' });
  const controlesWrap = h('div', { className: 'dictation-controls-row' });

  const metricPpmEl = h('span', { className: 'numpad-metric-val' }, '0');
  const metricPrecEl = h('span', { className: 'numpad-metric-val' }, '100%');
  const metricRachaEl = h('span', { className: 'numpad-metric-val' }, '0');
  const metricProgresoLabel = h('span', { className: 'numpad-metric-label' }, 'Bloques');
  const metricProgresoEl = h('span', { className: 'numpad-metric-val' }, '0/20');

  const targetLineEl = h('div', { className: 'numpad-target-line', 'aria-live': 'polite' });
  const queueEl = h('div', { className: 'numpad-queue', 'aria-label': 'Próximos bloques' });
  const hintLineEl = h('div', { className: 'numpad-hint-line' });
  const stageEl = h('div', { className: 'numpad-stage', tabindex: '0' });
  const keyboardWrapEl = h('div', { className: 'numpad-keyboard-wrap' });
  const resultadoWrap = h('div', null);
  const historialWrap = h('div', { className: 'stack-xs' });

  const obtenerModo = () => MODOS_SESION.find((m) => m.id === config.modoId) || MODOS_SESION[0];

  const usaIntro = () => (config.nivel <= 4 ? config.conIntro : true);

  const obtenerObjetivoChars = () => (usaIntro() ? `${bloqueActual}\n` : bloqueActual);

  const charAValorTecla = (ch) => (ch === '\n' ? 'Enter' : ch);

  const calcularPpmActual = () => {
    if (estado === 'esperando' || pulsacionesCorrectas === 0) return 0;
    const refFin = estado === 'terminado' ? tiempoFinMs : Date.now();
    const minutos = Math.max((refFin - tiempoInicioMs) / 60000, 1 / 60);
    return Math.round(pulsacionesCorrectas / minutos);
  };

  const calcularPrecision = () => {
    const total = pulsacionesCorrectas + errores;
    if (total === 0) return 100;
    return Math.round((pulsacionesCorrectas / total) * 100);
  };

  const detenerReloj = () => {
    if (relojTimer !== null) {
      window.clearInterval(relojTimer);
      relojTimer = null;
    }
  };

  const limpiarFlashes = () => {
    if (flashTimer !== null) {
      window.clearTimeout(flashTimer);
      flashTimer = null;
    }
    if (stageFlashTimer !== null) {
      window.clearTimeout(stageFlashTimer);
      stageFlashTimer = null;
    }
    teclasDom.forEach((btn) => {
      btn.classList.remove('is-flash-ok', 'is-flash-err');
    });
    stageEl.classList.remove('is-error', 'is-ok');
  };

  const rellenarCola = () => {
    while (cola.length < 5) {
      cola.push(generarBloqueNumpad(config.nivel, bloquesCompletados + cola.length + 1));
    }
  };

  const reiniciarSesion = () => {
    detenerReloj();
    limpiarFlashes();
    estado = 'esperando';
    bloquesCompletados = 0;
    pulsacionesCorrectas = 0;
    errores = 0;
    racha = 0;
    mejorRacha = 0;
    erroresPorTecla = {};
    errorUltimoChar = false;
    resumenFinal = null;
    tiempoInicioMs = 0;
    tiempoFinMs = 0;
    indiceChar = 0;
    mensajeGuia = '';

    bloqueActual = generarBloqueNumpad(config.nivel, 0);
    cola = [];
    rellenarCola();
    renderTodo();
  };

  const terminarSesion = () => {
    if (estado === 'terminado') return;
    detenerReloj();
    estado = 'terminado';
    tiempoFinMs = Date.now();
    sonarTerminado();

    const modo = obtenerModo();
    const ppm = calcularPpmActual();
    const precision = calcularPrecision();
    const duracionSeg = Math.max(1, Math.round((tiempoFinMs - tiempoInicioMs) / 1000));
    const teclasDebiles = Object.entries(erroresPorTecla)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([tecla, veces]) => ({ tecla, veces }));
    const nivelInfo = obtenerNivelNumpad(config.nivel);

    resumenFinal = {
      ppm,
      precision,
      bloquesCompletados,
      pulsacionesCorrectas,
      errores,
      mejorRacha,
      duracionSeg,
      teclasDebiles,
      modoEtiqueta: modo.etiqueta,
      nivelTitulo: nivelInfo.titulo,
    };

    alGuardarResultado({
      id: `hab-${Date.now()}`,
      playerId: usuarioActivo.id,
      playerName: usuarioActivo.name,
      skillId: 'teclado_numerico',
      date: new Date().toISOString(),
      scorePercent: precision,
      metrics: {
        nivel: config.nivel,
        nivelTitulo: nivelInfo.titulo,
        modo: modo.etiqueta,
        ppm,
        precision,
        bloquesCompletados,
        errores,
        duracionSeg,
      },
    });

    renderMetaYHistorial();
    renderMetricas();
    renderEscenario();
    renderTeclado();
    renderResultado();
  };

  const iniciarReloj = () => {
    detenerReloj();
    relojTimer = window.setInterval(() => {
      if (estado !== 'activo') {
        detenerReloj();
        return;
      }
      const modo = obtenerModo();
      if (modo.tipo === 'tiempo') {
        const transcurrido = (Date.now() - tiempoInicioMs) / 1000;
        if (transcurrido >= modo.valor) {
          terminarSesion();
          return;
        }
      }
      renderMetricas();
    }, 200);
  };

  const flashTecla = (valorTecla, ok) => {
    const btn = teclasDom.get(valorTecla);
    if (flashTimer !== null) window.clearTimeout(flashTimer);
    if (stageFlashTimer !== null) window.clearTimeout(stageFlashTimer);

    teclasDom.forEach((b) => b.classList.remove('is-flash-ok', 'is-flash-err'));
    stageEl.classList.remove('is-error', 'is-ok');

    if (btn) {
      btn.classList.add(ok ? 'is-flash-ok' : 'is-flash-err');
      flashTimer = window.setTimeout(() => {
        btn.classList.remove('is-flash-ok', 'is-flash-err');
      }, 150);
    }

    if (!ok) {
      stageEl.classList.add('is-error');
      stageFlashTimer = window.setTimeout(() => {
        stageEl.classList.remove('is-error');
      }, 220);
    }
  };

  const procesarTecla = (valor, desdeNumpad = true) => {
    if (estado === 'terminado') {
      if (valor === 'Enter') {
        reiniciarSesion();
      }
      return;
    }

    if (valor === 'Backspace') return;

    if (config.soloNumpad && !desdeNumpad) {
      mensajeGuia = 'Modo «Solo NumPad» activo: utiliza el teclado numérico de la derecha.';
      renderEscenario();
      return;
    }

    const objetivo = obtenerObjetivoChars();
    const esperadaCh = objetivo[indiceChar];
    const esperadaValor = charAValorTecla(esperadaCh);

    if (estado === 'esperando') {
      estado = 'activo';
      tiempoInicioMs = Date.now();
      iniciarReloj();
    }

    if (valor === esperadaValor) {
      pulsacionesCorrectas += 1;
      racha += 1;
      if (racha > mejorRacha) mejorRacha = racha;
      errorUltimoChar = false;
      mensajeGuia = '';
      indiceChar += 1;
      flashTecla(valor, true);

      if (indiceChar >= objetivo.length) {
        bloquesCompletados += 1;
        sonarAcierto();
        stageEl.classList.add('is-ok');
        stageFlashTimer = window.setTimeout(() => {
          stageEl.classList.remove('is-ok');
        }, 160);

        const modo = obtenerModo();
        if (modo.tipo === 'bloques' && bloquesCompletados >= modo.valor) {
          terminarSesion();
          return;
        }

        bloqueActual = cola.shift() || generarBloqueNumpad(config.nivel, bloquesCompletados);
        rellenarCola();
        indiceChar = 0;
      }
    } else {
      errores += 1;
      racha = 0;
      errorUltimoChar = true;
      erroresPorTecla[esperadaValor] = (erroresPorTecla[esperadaValor] || 0) + 1;
      mensajeGuia = config.mostrarGuia
        ? `Pulsa «${formatearEtiquetaTecla(esperadaValor)}» con el dedo ${obtenerNombreDedo(esperadaValor)}.`
        : 'Tecla incorrecta. Mantén los dedos en la fila base (4-5-6).';
      sonarFallo();
      flashTecla(valor, false);
    }

    renderMetricas();
    renderEscenario();
    renderTeclado();
  };

  const manejarKeyDown = (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const tag = ev.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const info = normalizarEventoTecladoNumpad(ev);
    if (!info) return;

    ev.preventDefault();
    procesarTecla(info.valor, info.desdeNumpad);
  };

  const renderMetaYHistorial = () => {
    const stats = obtenerEstadisticasHabilidad(
      historialHabilidades,
      usuarioActivo.id,
      'teclado_numerico',
    );
    metaHeaderEl.textContent = `Usuario: ${usuarioActivo.name} · Mejor precisión: ${stats.mejor}% · ${stats.total} ${
      stats.total === 1 ? 'sesión' : 'sesiones'
    }`;

    const recientes = historialHabilidades
      .filter((item) => item.playerId === usuarioActivo.id && item.skillId === 'teclado_numerico')
      .slice(0, 5);

    if (recientes.length === 0) {
      reemplazarContenido(
        historialWrap,
        h('p', { className: 'text-xs-muted' }, 'Todavía no has completado ninguna sesión en esta cuenta.'),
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
              item.metrics?.nivelTitulo || 'Teclado Numérico',
            ),
            h(
              'div',
              { className: 'text-xs-muted' },
              `${item.metrics?.modo || ''} · ${item.metrics?.ppm ?? 0} PPM · ${item.metrics?.errores ?? 0} err.`,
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
      ...NIVELES_NUMPAD.map((niv) => {
        const activo = config.nivel === niv.nivel;
        return h(
          'button',
          {
            type: 'button',
            className: `level-stage-card${activo ? ' is-active' : ''}`,
            onClick: () => {
              if (config.nivel === niv.nivel) return;
              config.nivel = niv.nivel;
              reiniciarSesion();
            },
          },
          h('div', { className: 'level-stage-title' }, niv.titulo),
          h('div', { className: 'level-stage-sub' }, niv.etiquetaCorta),
          h('div', { className: 'level-stage-desc' }, niv.resumen),
        );
      }),
    );
  };

  const renderControles = () => {
    const selectModo = h(
      'select',
      {
        className: 'select-control',
        'aria-label': 'Duración o bloques de la sesión',
        onChange: (e) => {
          config.modoId = e.target.value;
          reiniciarSesion();
        },
      },
      ...MODOS_SESION.map((m) =>
        h('option', { value: m.id, selected: config.modoId === m.id }, m.etiqueta),
      ),
    );
    selectModo.value = config.modoId;

    const botonIntro =
      config.nivel <= 4
        ? h(
            'button',
            {
              type: 'button',
              className: `btn btn-sm ${config.conIntro ? 'btn-dark' : 'btn-outline'}`,
              'aria-pressed': String(config.conIntro),
              title: 'Al desactivarlo, pasa automáticamente al siguiente bloque al completar los números sin pulsar Intro',
              onClick: () => {
                config.conIntro = !config.conIntro;
                reiniciarSesion();
              },
            },
            h('span', null, config.conIntro ? 'Con Intro' : 'Sin Intro (auto)'),
          )
        : null;

    reemplazarContenido(
      controlesWrap,
      selectModo,
      botonIntro,
      h(
        'button',
        {
          type: 'button',
          className: `btn btn-sm ${config.mostrarGuia ? 'btn-amber' : 'btn-outline'}`,
          'aria-pressed': String(config.mostrarGuia),
          title: 'Mostrar u ocultar los colores de dedos y la tecla esperada en pantalla',
          onClick: () => {
            config.mostrarGuia = !config.mostrarGuia;
            renderControles();
            renderEscenario();
            renderTeclado();
          },
        },
        icono(config.mostrarGuia ? 'Eye' : 'Focus', 13),
        h('span', null, config.mostrarGuia ? 'Guía visual: Sí' : 'Modo a ciegas'),
      ),
      h(
        'button',
        {
          type: 'button',
          className: `btn btn-sm ${config.soloNumpad ? 'btn-dark' : 'btn-outline'}`,
          'aria-pressed': String(config.soloNumpad),
          title: 'Aceptar únicamente las teclas del bloque numérico derecho',
          onClick: () => {
            config.soloNumpad = !config.soloNumpad;
            mensajeGuia = '';
            renderControles();
            renderEscenario();
          },
        },
        h('span', null, config.soloNumpad ? 'Solo NumPad: Sí' : 'Solo NumPad: No'),
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'btn btn-outline btn-sm',
          onClick: reiniciarSesion,
        },
        icono('RotateCcw', 13),
        h('span', null, 'Reiniciar'),
      ),
    );
  };

  const renderMetricas = () => {
    const modo = obtenerModo();
    metricPpmEl.textContent = String(calcularPpmActual());
    metricPrecEl.textContent = `${calcularPrecision()}%`;
    metricRachaEl.textContent = String(racha);

    if (modo.tipo === 'tiempo') {
      metricProgresoLabel.textContent = 'Tiempo';
      if (estado === 'esperando') {
        metricProgresoEl.textContent = `${modo.valor} s`;
      } else if (estado === 'terminado') {
        metricProgresoEl.textContent = '0 s';
      } else {
        const rest = Math.max(0, Math.ceil(modo.valor - (Date.now() - tiempoInicioMs) / 1000));
        metricProgresoEl.textContent = `${rest} s`;
      }
    } else {
      metricProgresoLabel.textContent = 'Bloques';
      metricProgresoEl.textContent = `${bloquesCompletados}/${modo.valor}`;
    }
  };

  const renderEscenario = () => {
    stageEl.classList.toggle('is-active', estado === 'activo');

    const objetivo = obtenerObjetivoChars();
    const chars = Array.from(objetivo).map((ch, idx) => {
      const esEnter = ch === '\n';
      const clases = ['numpad-char'];
      if (esEnter) clases.push('is-enter');
      if (estado === 'terminado' || idx < indiceChar) {
        clases.push('is-done');
      } else if (idx === indiceChar) {
        clases.push(errorUltimoChar ? 'is-wrong' : 'is-current');
      }
      const texto = esEnter ? '↵ Intro' : ch === '-' ? '−' : ch;
      return h('span', { className: clases.join(' ') }, texto);
    });
    reemplazarContenido(targetLineEl, ...chars);

    reemplazarContenido(
      queueEl,
      ...cola.slice(0, 4).map((b) => h('span', { className: 'numpad-queue-item' }, b.replace(/-/g, '−'))),
    );

    if (estado === 'terminado') {
      hintLineEl.textContent = 'Sesión completada. Pulsa Intro o «Nueva sesión» para volver a entrenar.';
      return;
    }

    if (mensajeGuia) {
      hintLineEl.textContent = mensajeGuia;
      return;
    }

    const esperadaValor = charAValorTecla(objetivo[indiceChar]);
    const dedo = obtenerNombreDedo(esperadaValor);
    if (estado === 'esperando') {
      hintLineEl.textContent = usaIntro()
        ? 'Coloca la mano derecha en la fila base (índice 4, corazón 5 con relieve, anular 6, pulgar 0). Empieza a teclear para arrancar.'
        : 'Sin Intro activo: al completar el último número pasará automáticamente al siguiente bloque.';
    } else if (config.mostrarGuia) {
      hintLineEl.textContent = `Siguiente tecla: ${formatearEtiquetaTecla(esperadaValor)}${
        dedo ? ` · Dedo: ${dedo}` : ''
      }`;
    } else {
      hintLineEl.textContent = 'Modo a ciegas activo: siente el relieve del 5 para orientarte.';
    }
  };

  const renderTeclado = () => {
    teclasDom = new Map();
    const objetivo = obtenerObjetivoChars();
    const esperadaValor = estado === 'terminado' ? null : charAValorTecla(objetivo[indiceChar]);

    const grid = h(
      'div',
      { className: 'numpad-grid', role: 'group', 'aria-label': 'Teclado numérico guía' },
      ...DISTRIBUCION_NUMPAD.map((t) => {
        const clases = ['numpad-key'];
        if (t.pasiva) {
          clases.push('is-passive');
        } else {
          if (t.base) clases.push('is-base-row');
          if (config.mostrarGuia && t.dedo) {
            clases.push(`guide-${t.dedo}`);
          }
          if (config.mostrarGuia && esperadaValor === t.valor) {
            clases.push('is-expected');
          }
        }

        const btn = h(
          'button',
          {
            type: 'button',
            className: clases.join(' '),
            style: { gridArea: t.area },
            disabled: Boolean(t.pasiva),
            'aria-label': t.pasiva ? 'Bloq Num' : formatearEtiquetaTecla(t.valor),
            onClick: t.pasiva ? null : () => procesarTecla(t.valor, true),
          },
          h('span', null, t.etiqueta),
          t.relieve ? h('span', { className: 'numpad-bump', 'aria-hidden': 'true' }) : null,
        );

        if (!t.pasiva) {
          teclasDom.set(t.valor, btn);
        }
        return btn;
      }),
    );

    const leyenda = config.mostrarGuia
      ? h(
          'div',
          { className: 'numpad-finger-legend' },
          ...DEDOS_INFO.map((d) =>
            h(
              'span',
              { className: 'numpad-finger-item' },
              h('span', { className: `numpad-finger-dot dedo-${d.id}`, 'aria-hidden': 'true' }),
              h('strong', null, `${d.nombre}:`),
              h('span', null, d.teclas),
            ),
          ),
        )
      : h(
          'p',
          { className: 'text-xs-muted' },
          'Guía visual oculta para entrenar la memoria muscular al tacto. El relieve está en la tecla 5.',
        );

    reemplazarContenido(
      keyboardWrapEl,
      h(
        'div',
        { className: 'flex-between' },
        h('span', { className: 'kicker' }, 'Teclado numérico'),
        h('span', { className: 'text-xs-muted' }, 'Mano derecha · Fila base 4-5-6'),
      ),
      grid,
      leyenda,
    );
  };

  const renderResultado = () => {
    if (!resumenFinal) {
      reemplazarContenido(resultadoWrap);
      return;
    }

    const ok = resumenFinal.precision >= 92;
    const bloqueDebiles =
      resumenFinal.teclasDebiles.length > 0
        ? h(
            'div',
            { className: 'stack-xs', style: { marginTop: '0.35rem' } },
            h('span', { className: 'text-xs-muted', style: { fontWeight: '600' } }, 'Teclas a reforzar:'),
            h(
              'div',
              { className: 'numpad-weak-list' },
              ...resumenFinal.teclasDebiles.map((item) =>
                h(
                  'span',
                  { className: 'numpad-weak-chip' },
                  `${formatearEtiquetaTecla(item.tecla)} (${item.veces})`,
                ),
              ),
            ),
          )
        : h(
            'p',
            { className: 'text-xs-muted', style: { color: '#047857', fontWeight: '600' } },
            'Sin errores en toda la sesión. ¡Precisión impecable!',
          );

    reemplazarContenido(
      resultadoWrap,
      h(
        'div',
        {
          className: 'card-white stack-sm',
          style: {
            borderColor: ok ? '#10b981' : '#f59e0b',
            background: ok ? '#f0fdf4' : '#fffbeb',
            padding: '1rem 1.15rem',
          },
        },
        h(
          'div',
          { className: 'flex-between', style: { gap: '0.75rem' } },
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
                `Precisión: ${resumenFinal.precision}% · ${resumenFinal.ppm} PPM`,
              ),
              h(
                'div',
                { className: 'text-xs-muted font-mono-tabular' },
                `${resumenFinal.bloquesCompletados} bloques · ${resumenFinal.duracionSeg} s · Mejor racha: ${resumenFinal.mejorRacha} · Errores: ${resumenFinal.errores}`,
              ),
            ),
          ),
          h(
            'button',
            { type: 'button', className: 'btn btn-dark btn-sm', onClick: reiniciarSesion },
            icono('RotateCcw', 14),
            h('span', null, 'Nueva sesión'),
          ),
        ),
        bloqueDebiles,
      ),
    );
  };

  const renderTodo = () => {
    renderMetaYHistorial();
    renderNiveles();
    renderControles();
    renderMetricas();
    renderEscenario();
    renderTeclado();
    renderResultado();
  };

  stageEl.replaceChildren(
    h(
      'div',
      { className: 'numpad-metrics-bar' },
      h('div', { className: 'numpad-metric-box' }, h('span', { className: 'numpad-metric-label' }, 'Velocidad (PPM)'), metricPpmEl),
      h('div', { className: 'numpad-metric-box' }, h('span', { className: 'numpad-metric-label' }, 'Precisión'), metricPrecEl),
      h('div', { className: 'numpad-metric-box' }, h('span', { className: 'numpad-metric-label' }, 'Racha'), metricRachaEl),
      h('div', { className: 'numpad-metric-box' }, metricProgresoLabel, metricProgresoEl),
    ),
    targetLineEl,
    queueEl,
    hintLineEl,
  );

  window.addEventListener('keydown', manejarKeyDown);
  reiniciarSesion();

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
            detenerReloj();
            limpiarFlashes();
            alVolver();
          },
        },
        icono('ArrowLeft', 16),
        h('span', null, 'Volver a Mecanografía táctil'),
      ),
      metaHeaderEl,
    ),
    h(
      'section',
      { className: 'paper-board card-panel stack-md' },
      h(
        'div',
        { className: 'flex-between section-header-sm' },
        h(
          'div',
          { className: 'stack-xs' },
          h('span', { className: 'kicker' }, 'Otras habilidades · Mecanografía táctil'),
          h('h1', { className: 'title-lg' }, 'Teclado Numérico al Tacto'),
        ),
        controlesWrap,
      ),
      nivelesWrap,
    ),
    h(
      'section',
      { className: 'paper-board card-panel stack-md' },
      h('div', { className: 'numpad-layout' }, stageEl, keyboardWrapEl),
      resultadoWrap,
    ),
    h(
      'section',
      { className: 'card-white stack-sm' },
      h('h2', { className: 'font-display', style: { fontSize: '1rem', fontWeight: '700' } }, 'Últimas sesiones'),
      historialWrap,
    ),
  );

  return {
    el,
    destruir: () => {
      window.removeEventListener('keydown', manejarKeyDown);
      detenerReloj();
      limpiarFlashes();
    },
  };
}
