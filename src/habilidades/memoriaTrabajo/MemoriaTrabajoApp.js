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
import { crearAvisoTeclado, registrarAtajoCualquierTecla } from '../../utils/controlesUI.js';
import { h, reemplazarContenido } from '../../utils/dom.js';
import { icono } from '../../utils/iconos.js';
import { sonarAcierto, sonarFallo, sonarTerminado } from '../../utils/sonido.js';
import { obtenerHabilidad } from '../registroHabilidades.js';
import {
  NIVELES_POR_EJERCICIO,
  TIEMPOS_FLASH_MS,
  generarBusquedaCompleja,
  generarFlashOperacion,
  generarFlashReves,
  generarFlashSecuenciaReves,
  generarRecordarCifra,
  generarSimbolosColores,
} from './generadoresMemoria.js';

const RONDAS_OPCIONES = [5, 8, 10, 12];
const PAUSA_ENTRE_FLASH_MS = 320;
const CRUZ_PREVIA_MS = 520;

export function MemoriaTrabajoApp({
  habilidadId,
  usuarioActivo,
  historialHabilidades = [],
  alGuardarResultado,
  alVolver,
}) {
  const infoHab = obtenerHabilidad(habilidadId);
  const niveles = NIVELES_POR_EJERCICIO[habilidadId] || [];
  const esBusqueda = habilidadId === 'mt_busqueda_compleja';
  const esFlash = !esBusqueda;

  let historialLocal = [...historialHabilidades];
  let destruido = false;
  let timer = null;
  let relojInterval = null;
  let errorFlashTimer = null;

  const config = {
    nivel: 1,
    rondas: 8,
    tiempoFlashMs: 800,
    mostrarSiguiente: true,
  };

  // Estado para ejercicios de flash y doble tarea
  let fase = 'intro'; // 'intro' | 'cruz' | 'flash' | 'pausa' | 'memorizar' | 'pregunta' | 'feedback' | 'resumen'
  let rondaActual = 0;
  let aciertos = 0;
  let fallos = 0;
  let retoActual = null;
  let secuenciaItems = [];
  let idxSecuencia = 0;
  let pasoChainIdx = 0;
  let fallosEnRonda = 0;
  let feedbackActual = null; // { ok, titulo, detalle, extra }
  let feedbackMostradoEn = 0;

  // Estado para Búsqueda compleja
  let busqueda = null;
  let sigIndiceBusqueda = 0;
  let fallosBusqueda = 0;
  let segundosBusqueda = 0;
  let botonesBusqueda = new Map();

  const metaHeaderEl = h('span', { className: 'text-xs-muted tabular-nums' });
  const nivelesWrap = h('div', { className: 'levels-grid' });
  const controlesWrap = h('div', { className: 'dictation-controls-row' });
  const stageEl = h('section', { className: 'paper-board mt-stage' });
  const historialWrap = h('div', { className: 'stack-xs' });

  const limpiarTimers = () => {
    if (timer !== null) {
      window.clearTimeout(timer);
      timer = null;
    }
    if (relojInterval !== null) {
      window.clearInterval(relojInterval);
      relojInterval = null;
    }
    if (errorFlashTimer !== null) {
      window.clearTimeout(errorFlashTimer);
      errorFlashTimer = null;
    }
  };

  const programar = (ms, fn) => {
    if (timer !== null) window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      timer = null;
      if (!destruido) fn();
    }, ms);
  };

  const guardarSesion = (porcentaje, metricsExtra = {}) => {
    const nivelInfo = niveles.find((n) => n.nivel === config.nivel) || niveles[0];
    const entrada = {
      id: `hab_${habilidadId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      playerId: usuarioActivo.id,
      playerName: usuarioActivo.name,
      skillId: habilidadId,
      date: new Date().toISOString(),
      scorePercent: porcentaje,
      metrics: {
        nivel: config.nivel,
        nivelTitulo: nivelInfo?.titulo || infoHab.titulo,
        ...metricsExtra,
      },
    };
    historialLocal = [entrada, ...historialLocal].slice(0, 200);
    if (alGuardarResultado) alGuardarResultado(entrada);
    renderMetaYHistorial();
  };

  const renderMetaYHistorial = () => {
    const stats = obtenerEstadisticasHabilidad(historialLocal, usuarioActivo.id, habilidadId);
    metaHeaderEl.textContent = `Usuario: ${usuarioActivo.name} · Mejor: ${stats.mejor}% · ${stats.total} ${
      stats.total === 1 ? 'sesión' : 'sesiones'
    }`;

    const recientes = historialLocal
      .filter((item) => item.playerId === usuarioActivo.id && item.skillId === habilidadId)
      .slice(0, 5);

    if (recientes.length === 0) {
      reemplazarContenido(
        historialWrap,
        h('p', { className: 'text-xs-muted', style: { margin: 0 } }, 'Todavía no has completado sesiones de este ejercicio.'),
      );
      return;
    }

    reemplazarContenido(
      historialWrap,
      ...recientes.map((item) => {
        const detalle = esBusqueda
          ? `${item.metrics?.segundos ?? 0} s · ${item.metrics?.errores ?? 0} err.`
          : `${item.metrics?.aciertos ?? 0}/${item.metrics?.rondas ?? 0} aciertos`;
        return h(
          'div',
          { className: 'result-row', style: { fontSize: '0.8rem', padding: '0.45rem 0' } },
          h(
            'div',
            { style: { minWidth: 0 } },
            h('div', { style: { fontWeight: '600', color: '#1c1917' } }, item.metrics?.nivelTitulo || infoHab.titulo),
            h('div', { className: 'text-xs-muted' }, detalle),
          ),
          h(
            'div',
            { className: 'font-mono-tabular', style: { fontWeight: '700', color: '#92400e' } },
            `${item.scorePercent}%`,
          ),
        );
      }),
    );
  };

  const renderNiveles = () => {
    reemplazarContenido(
      nivelesWrap,
      ...niveles.map((niv) => {
        const activo = config.nivel === niv.nivel;
        return h(
          'button',
          {
            type: 'button',
            className: `level-stage-card${activo ? ' is-active' : ''}`,
            onClick: () => {
              if (config.nivel === niv.nivel) return;
              config.nivel = niv.nivel;
              reiniciar();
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
    if (esBusqueda) {
      reemplazarContenido(
        controlesWrap,
        h(
          'button',
          {
            type: 'button',
            className: `btn btn-sm ${config.mostrarSiguiente ? 'btn-amber' : 'btn-outline'}`,
            'aria-pressed': String(config.mostrarSiguiente),
            onClick: () => {
              config.mostrarSiguiente = !config.mostrarSiguiente;
              renderControles();
              if (fase === 'activo') renderBusqueda();
            },
          },
          h('span', null, config.mostrarSiguiente ? 'Pista siguiente: Sí' : 'Pista siguiente: No'),
        ),
        h(
          'button',
          { type: 'button', className: 'btn btn-outline btn-sm', onClick: reiniciar },
          icono('RotateCcw', 13),
          h('span', null, 'Reiniciar'),
        ),
      );
      return;
    }

    const selectRondas = h(
      'select',
      {
        className: 'select-control',
        style: { width: 'auto', minWidth: '126px' },
        'aria-label': 'Número de rondas',
        onChange: (e) => {
          config.rondas = Number(e.target.value);
          reiniciar();
        },
      },
      ...RONDAS_OPCIONES.map((n) => h('option', { value: String(n), selected: config.rondas === n }, `${n} rondas`)),
    );
    selectRondas.value = String(config.rondas);

    const selectTiempo = esFlash
      ? h(
          'select',
          {
            className: 'select-control',
            style: { width: 'auto', minWidth: '132px' },
            'aria-label': 'Duración del flash',
            onChange: (e) => {
              config.tiempoFlashMs = Number(e.target.value);
            },
          },
          ...TIEMPOS_FLASH_MS.map((ms) =>
            h('option', { value: String(ms), selected: config.tiempoFlashMs === ms }, `Flash: ${ms} ms`),
          ),
        )
      : null;
    if (selectTiempo) selectTiempo.value = String(config.tiempoFlashMs);

    reemplazarContenido(
      controlesWrap,
      selectRondas,
      selectTiempo,
      h(
        'button',
        { type: 'button', className: 'btn btn-outline btn-sm', onClick: reiniciar },
        icono('RotateCcw', 13),
        h('span', null, 'Reiniciar'),
      ),
    );
  };

  // --- Lógica de Búsqueda compleja ---
  const iniciarRelojBusqueda = () => {
    if (relojInterval !== null) window.clearInterval(relojInterval);
    relojInterval = window.setInterval(() => {
      if (destruido || fase === 'resumen') return;
      segundosBusqueda += 1;
      const spanT = stageEl.querySelector('#mt-busq-tiempo');
      if (spanT) spanT.textContent = `${segundosBusqueda} s`;
    }, 1000);
  };

  const pulsarCeldaBusqueda = (item) => {
    if (!busqueda || fase !== 'activo') return;
    const esperado = busqueda.secuenciaOrdenada[sigIndiceBusqueda];
    if (!esperado) return;

    if (item.id === esperado.id) {
      sigIndiceBusqueda += 1;

      if (sigIndiceBusqueda >= busqueda.total) {
        sonarTerminado();
        if (relojInterval !== null) {
          window.clearInterval(relojInterval);
          relojInterval = null;
        }
        feedbackMostradoEn = Date.now();
        fase = 'resumen';
        const segSeguros = Math.max(1, segundosBusqueda);
        const factor = 1.1 + busqueda.categoriasNombres.length * 0.45;
        const bruto = Math.trunc(100 * ((factor * busqueda.total - fallosBusqueda) / segSeguros));
        const pct = Math.max(0, Math.min(100, bruto));
        guardarSesion(pct, {
          segundos: segundosBusqueda,
          errores: fallosBusqueda,
          total: busqueda.total,
        });
        renderStage();
      } else {
        sonarAcierto();
        const spanSig = stageEl.querySelector('#mt-busq-sig');
        if (spanSig) spanSig.textContent = busqueda.secuenciaOrdenada[sigIndiceBusqueda].etiqueta;
        const spanProg = stageEl.querySelector('#mt-busq-prog');
        if (spanProg) spanProg.textContent = `${sigIndiceBusqueda}/${busqueda.total}`;
      }
    } else {
      sonarFallo();
      fallosBusqueda += 1;
      const spanErr = stageEl.querySelector('#mt-busq-err');
      if (spanErr) spanErr.textContent = String(fallosBusqueda);
      const btn = botonesBusqueda.get(item.id);
      if (btn) {
        btn.classList.add('is-error');
        if (errorFlashTimer !== null) window.clearTimeout(errorFlashTimer);
        errorFlashTimer = window.setTimeout(() => {
          btn.classList.remove('is-error');
        }, 260);
      }
    }
  };

  const renderBusqueda = () => {
    if (!busqueda) return;
    const siguiente = busqueda.secuenciaOrdenada[sigIndiceBusqueda];
    botonesBusqueda = new Map();

    const barra = h(
      'div',
      { className: 'flex-between font-mono-tabular', style: { width: '100%', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.88rem' } },
      h(
        'div',
        { className: 'flex-row', style: { gap: '1rem', flexWrap: 'wrap' } },
        config.mostrarSiguiente
          ? h(
              'span',
              null,
              h('span', { className: 'text-xs-muted' }, 'Siguiente: '),
              h('strong', { id: 'mt-busq-sig', style: { color: '#92400e', fontSize: '1.05rem' } }, siguiente ? siguiente.etiqueta : 'Fin'),
            )
          : null,
        h(
          'span',
          null,
          h('span', { className: 'text-xs-muted' }, 'Progreso: '),
          h('strong', { id: 'mt-busq-prog' }, `${sigIndiceBusqueda}/${busqueda.total}`),
        ),
        h(
          'span',
          null,
          h('span', { className: 'text-xs-muted' }, 'Tiempo: '),
          h('strong', { id: 'mt-busq-tiempo' }, `${segundosBusqueda} s`),
        ),
        h(
          'span',
          null,
          h('span', { className: 'text-xs-muted' }, 'Errores: '),
          h('strong', { id: 'mt-busq-err', style: { color: '#b91c1c' } }, String(fallosBusqueda)),
        ),
      ),
    );

    const grid = h(
      'div',
      {
        className: 'mt-complex-grid',
        style: { gridTemplateColumns: `repeat(${busqueda.cols}, minmax(68px, 1fr))` },
      },
      ...busqueda.celdasBarajadas.map((item) => {
        const btn = h(
          'button',
          {
            type: 'button',
            className: 'mt-complex-cell',
            onClick: () => pulsarCeldaBusqueda(item),
          },
          item.etiqueta,
        );
        botonesBusqueda.set(item.id, btn);
        return btn;
      }),
    );

    reemplazarContenido(
      stageEl,
      barra,
      h('div', { className: 'mt-complex-grid-wrap' }, grid),
    );
  };

  // --- Lógica de los 5 ejercicios de memoria / flash ---
  const construirItemsFlash = (reto) => {
    if (habilidadId === 'mt_flash_reves') {
      return [{ tipo: 'texto', texto: reto.original, etiqueta: `Memoriza y anota al revés` }];
    }
    if (habilidadId === 'mt_flash_secuencias_reves') {
      return reto.cifras.map((d, i) => ({
        tipo: 'texto',
        texto: d,
        etiqueta: `Cifra ${i + 1} de ${reto.cifras.length}`,
      }));
    }
    if (habilidadId === 'mt_flash_operacion') {
      return reto.asignaciones.map((a, i) => ({
        tipo: 'texto',
        texto: `${a.letra} = ${a.valor}`,
        etiqueta: `Variable ${i + 1} de ${reto.asignaciones.length}`,
      }));
    }
    if (habilidadId === 'mt_simbolos_colores') {
      return reto.pares.map((p, i) => ({
        tipo: 'color',
        color: p.color,
        valor: String(p.valor),
        etiqueta: `Asociación ${i + 1} de ${reto.pares.length}`,
      }));
    }
    if (habilidadId === 'mt_recordar_cifra') {
      return [{ tipo: 'texto', texto: String(reto.cifraBase), etiqueta: 'Cifra a recordar' }];
    }
    return [];
  };

  const centrarTablaBusqueda = () => {
    window.setTimeout(() => {
      if (!destruido && fase === 'activo' && typeof stageEl.scrollIntoView === 'function') {
        stageEl.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      }
    }, 30);
  };

  const iniciarRonda = () => {
    limpiarTimers();
    if (esBusqueda) {
      fase = 'activo';
      iniciarRelojBusqueda();
      renderStage();
      centrarTablaBusqueda();
      return;
    }

    rondaActual += 1;
    feedbackActual = null;
    fallosEnRonda = 0;
    pasoChainIdx = 0;

    if (habilidadId === 'mt_flash_reves') {
      retoActual = generarFlashReves(config.nivel);
    } else if (habilidadId === 'mt_flash_secuencias_reves') {
      retoActual = generarFlashSecuenciaReves(config.nivel);
    } else if (habilidadId === 'mt_flash_operacion') {
      retoActual = generarFlashOperacion(config.nivel);
    } else if (habilidadId === 'mt_recordar_cifra') {
      retoActual = generarRecordarCifra(config.nivel);
    } else if (habilidadId === 'mt_simbolos_colores') {
      retoActual = generarSimbolosColores(config.nivel);
    }

    secuenciaItems = construirItemsFlash(retoActual);
    idxSecuencia = 0;
    fase = 'cruz';
    renderStage();
    programar(CRUZ_PREVIA_MS, mostrarItemFlash);
  };

  const mostrarItemFlash = () => {
    fase = 'flash';
    renderStage();
    programar(config.tiempoFlashMs, () => {
      if (idxSecuencia + 1 < secuenciaItems.length) {
        idxSecuencia += 1;
        fase = 'pausa';
        renderStage();
        programar(PAUSA_ENTRE_FLASH_MS, mostrarItemFlash);
      } else {
        fase = 'pregunta';
        renderStage();
      }
    });
  };

  const finalizarRonda = (ok, titulo, detalle, extra = null) => {
    if (ok) {
      aciertos += 1;
      sonarAcierto();
    } else {
      fallos += 1;
      sonarFallo();
    }
    feedbackActual = { ok, titulo, detalle, extra };
    feedbackMostradoEn = Date.now();
    fase = 'feedback';
    renderStage();
  };

  const avanzarOResumen = () => {
    if (rondaActual >= config.rondas) {
      sonarTerminado();
      feedbackMostradoEn = Date.now();
      fase = 'resumen';
      const pct = Math.round((aciertos / Math.max(1, config.rondas)) * 100);
      guardarSesion(pct, {
        aciertos,
        fallos,
        rondas: config.rondas,
      });
      renderStage();
    } else {
      iniciarRonda();
    }
  };

  const enviarRespuesta = (valorRaw) => {
    const limpio = String(valorRaw || '').trim().replace(/\s+/g, '').replace(/−/g, '-');
    if (!limpio) return;

    if (habilidadId === 'mt_flash_reves' || habilidadId === 'mt_flash_secuencias_reves') {
      const ok = limpio === retoActual.respuesta;
      finalizarRonda(
        ok,
        ok ? '¡Exacto!' : 'No coincide',
        ok
          ? `Original: ${retoActual.original} → Al revés: ${retoActual.respuesta}.`
          : `Pusiste ${limpio}. Original: ${retoActual.original} → Al revés era ${retoActual.respuesta}.`,
      );
      return;
    }

    if (habilidadId === 'mt_flash_operacion') {
      const ok = Number(limpio) === retoActual.respuesta;
      finalizarRonda(
        ok,
        ok ? '¡Correcto!' : 'Resultado incorrecto',
        ok
          ? retoActual.explicacion
          : `Pusiste ${limpio}. ${retoActual.explicacion}`,
      );
      return;
    }

    if (habilidadId === 'mt_simbolos_colores') {
      const ok = Number(limpio) === retoActual.respuesta;
      finalizarRonda(
        ok,
        ok ? '¡Correcto!' : 'Resultado incorrecto',
        ok
          ? retoActual.explicacion
          : `Pusiste ${limpio}. ${retoActual.explicacion}`,
      );
      return;
    }

    if (habilidadId === 'mt_recordar_cifra') {
      const paso = retoActual.pasos[pasoChainIdx];
      const okPaso = Number(limpio) === paso.resultado;
      if (!okPaso) fallosEnRonda += 1;

      if (pasoChainIdx + 1 < retoActual.pasos.length) {
        if (okPaso) sonarAcierto();
        else sonarFallo();
        pasoChainIdx += 1;
        feedbackActual = {
          ok: okPaso,
          titulo: okPaso ? 'Paso correcto' : `Era ${paso.resultado} (${paso.calculo})`,
        };
        renderStage();
      } else {
        const todoOk = okPaso && fallosEnRonda === 0;
        finalizarRonda(
          todoOk,
          todoOk
            ? '¡Cadena completada!'
            : okPaso
              ? 'Final correcto (revisa algún paso intermedio)'
              : 'Resultado final incorrecto',
          retoActual.resumenCadena,
          okPaso ? null : `Pusiste ${limpio} y el resultado final era ${paso.resultado}.`,
        );
      }
    }
  };

  const renderFormularioRespuesta = (placeholder, etiquetaBoton = 'Comprobar') => {
    const input = h('input', {
      type: 'text',
      inputmode: habilidadId === 'mt_flash_operacion' || habilidadId === 'mt_simbolos_colores' ? 'text' : 'numeric',
      autocomplete: 'off',
      className: 'mt-answer-input',
      placeholder,
      'aria-label': placeholder,
      onKeyDown: (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          enviarRespuesta(input.value);
        }
      },
    });
    window.setTimeout(() => {
      if (!destruido && input.isConnected && typeof input.focus === 'function') {
        input.focus();
      }
    }, 25);

    return h(
      'div',
      { className: 'mt-input-row' },
      input,
      h(
        'button',
        {
          type: 'button',
          className: 'btn btn-dark',
          onClick: () => enviarRespuesta(input.value),
        },
        icono('Check', 16),
        h('span', null, etiquetaBoton),
      ),
    );
  };

  const renderBarraProgreso = () =>
    h(
      'div',
      { className: 'flex-between font-mono-tabular', style: { width: '100%', fontSize: '0.84rem', color: 'var(--text-muted)' } },
      h('span', null, `Ronda ${rondaActual}/${config.rondas}`),
      h('span', null, `Aciertos: ${aciertos} · Fallos: ${fallos}`),
    );

  const renderStage = () => {
    if (esBusqueda && fase === 'resumen') {
      const segSeguros = Math.max(1, segundosBusqueda);
      const factor = 1.1 + busqueda.categoriasNombres.length * 0.45;
      const pct = Math.max(0, Math.min(100, Math.trunc(100 * ((factor * busqueda.total - fallosBusqueda) / segSeguros))));
      reemplazarContenido(
        stageEl,
        h('div', { className: 'icon-badge amber', style: { width: '56px', height: '56px' } }, icono('Trophy', 28)),
        h('h2', { className: 'title-lg' }, '¡Búsqueda compleja completada!'),
        h(
          'p',
          { className: 'text-sm-muted font-mono-tabular' },
          `${busqueda.total} elementos · ${segundosBusqueda} s · ${fallosBusqueda} errores · Puntuación: ${pct}%`,
        ),
        h(
          'button',
          { type: 'button', className: 'btn btn-dark', onClick: reiniciar },
          icono('RotateCcw', 16),
          h('span', null, 'Nueva cuadrícula'),
        ),
        crearAvisoTeclado(),
      );
      return;
    }

    if (esBusqueda && fase === 'activo') {
      renderBusqueda();
      return;
    }

    if (fase === 'intro') {
      if (esBusqueda && busqueda) {
        reemplazarContenido(
          stageEl,
          h('div', { className: 'mt-flash-label' }, 'Orden a seguir'),
          h(
            'div',
            {
              className: 'mt-flash-text',
              style: { fontSize: 'clamp(2rem, 5vw, 3.25rem)' },
            },
            busqueda.ejemploOrden,
          ),
          h(
            'p',
            { className: 'text-sm-muted', style: { maxWidth: '34rem' } },
            'Memoriza el orden y pulsa para mostrar la tabla. No habrá marcas ni el orden fijo durante la partida.',
          ),
          h(
            'button',
            { type: 'button', className: 'btn btn-amber', onClick: iniciarRonda },
            icono('Play', 16),
            h('span', null, 'Empezar sesión'),
          ),
          crearAvisoTeclado(),
        );
        return;
      }

      const descripciones = {
        mt_flash_reves: 'Verás una cifra en un destello breve. Escríbela exactamente al revés.',
        mt_flash_secuencias_reves: 'Las cifras aparecerán una a una en flashes independientes. Al final anótalas todas en orden inverso.',
        mt_flash_operacion: 'Aparecerán asignaciones como A = 2 y B = 5 una tras otra. Después resuelve la operación indicada.',
        mt_recordar_cifra: 'Verás una cifra inicial en flash. Después resolverás operaciones encadenadas y, al final, combinarás el último resultado con la cifra recordada.',
        mt_simbolos_colores: 'Cada cifra aparecerá sobre un color distinto en flash. Después te preguntaremos una operación mostrando solo los colores.',
      };
      reemplazarContenido(
        stageEl,
        h('div', { className: 'icon-badge amber', style: { width: '56px', height: '56px' } }, icono(infoHab.icono || 'Brain', 28)),
        h('h2', { className: 'title-lg' }, infoHab.titulo),
        h('p', { className: 'text-sm-muted', style: { maxWidth: '34rem' } }, descripciones[habilidadId] || infoHab.descripcion),
        h(
          'button',
          { type: 'button', className: 'btn btn-amber', onClick: iniciarRonda },
          icono('Play', 16),
          h('span', null, 'Empezar sesión'),
        ),
        crearAvisoTeclado(),
      );
      return;
    }

    if (fase === 'cruz') {
      reemplazarContenido(
        stageEl,
        renderBarraProgreso(),
        h('div', { className: 'mt-crosshair', 'aria-label': 'Prepárate' }, '+'),
        h('div', { className: 'text-xs-muted' }, 'Fija la mirada en el centro…'),
      );
      return;
    }

    if (fase === 'pausa') {
      reemplazarContenido(
        stageEl,
        renderBarraProgreso(),
        h('div', { className: 'mt-crosshair', style: { opacity: '0.28' } }, '+'),
      );
      return;
    }

    if (fase === 'flash') {
      const item = secuenciaItems[idxSecuencia];
      if (!item) return;
      if (item.tipo === 'color') {
        reemplazarContenido(
          stageEl,
          renderBarraProgreso(),
          h('div', { className: 'mt-flash-label' }, item.etiqueta),
          h(
            'div',
            {
              className: 'mt-color-swatch is-flash',
              style: { backgroundColor: item.color.bg, color: item.color.fg },
            },
            item.valor,
          ),
          h('div', { className: 'mt-color-name' }, item.color.nombre),
        );
      } else {
        reemplazarContenido(
          stageEl,
          renderBarraProgreso(),
          h('div', { className: 'mt-flash-label' }, item.etiqueta),
          h('div', { className: 'mt-flash-text' }, item.texto),
        );
      }
      return;
    }

    if (fase === 'pregunta') {
      if (habilidadId === 'mt_flash_reves' || habilidadId === 'mt_flash_secuencias_reves') {
        reemplazarContenido(
          stageEl,
          renderBarraProgreso(),
          h('div', { className: 'mt-flash-label' }, 'Escribe el número al revés'),
          renderFormularioRespuesta('Cifras en orden inverso'),
        );
        return;
      }

      if (habilidadId === 'mt_flash_operacion') {
        reemplazarContenido(
          stageEl,
          renderBarraProgreso(),
          h('div', { className: 'mt-flash-label' }, 'Resuelve la operación'),
          h('div', { className: 'mt-flash-text' }, `${retoActual.expresion} = ?`),
          renderFormularioRespuesta('Resultado'),
        );
        return;
      }

      if (habilidadId === 'mt_simbolos_colores') {
        const expr = h(
          'div',
          { className: 'mt-expr-row' },
          ...retoActual.tokens.map((tok) => {
            if (tok.tipo === 'op') {
              return h('span', { className: 'mt-expr-op' }, tok.texto);
            }
            return h(
              'div',
              { className: 'mt-color-chip' },
              h('div', {
                className: 'mt-color-swatch is-prompt',
                style: { backgroundColor: tok.color.bg },
                'aria-label': tok.color.nombre,
              }),
              h('span', { className: 'mt-color-name' }, tok.color.nombre),
            );
          }),
          h('span', { className: 'mt-expr-op' }, '='),
          h('span', { className: 'mt-expr-op' }, '?'),
        );
        reemplazarContenido(
          stageEl,
          renderBarraProgreso(),
          h('div', { className: 'mt-flash-label' }, 'Calcula con los valores asociados a cada color'),
          expr,
          renderFormularioRespuesta('Resultado'),
        );
        return;
      }

      if (habilidadId === 'mt_recordar_cifra') {
        const paso = retoActual.pasos[pasoChainIdx];
        const avisoPrevio = feedbackActual
          ? h(
              'div',
              { className: `mt-chain-badge` },
              icono(feedbackActual.ok ? 'CheckCircle2' : 'XCircle', 14, feedbackActual.ok ? '#059669' : '#b45309'),
              h('span', null, feedbackActual.titulo),
            )
          : null;
        reemplazarContenido(
          stageEl,
          renderBarraProgreso(),
          avisoPrevio,
          h('div', { className: 'mt-flash-label' }, paso.titulo),
          h(
            'div',
            { className: 'mt-flash-text', style: { fontSize: 'clamp(1.65rem, 4vw, 2.6rem)' } },
            paso.texto,
          ),
          renderFormularioRespuesta('Resultado', paso.esFinal ? 'Comprobar final' : 'Siguiente paso'),
        );
        return;
      }
    }

    if (fase === 'feedback' && feedbackActual) {
      reemplazarContenido(
        stageEl,
        renderBarraProgreso(),
        h(
          'div',
          { className: `mt-feedback-card ${feedbackActual.ok ? 'is-ok' : 'is-err'}` },
          h(
            'div',
            { className: 'flex-row', style: { gap: '0.45rem' } },
            icono(feedbackActual.ok ? 'CheckCircle2' : 'XCircle', 20, feedbackActual.ok ? '#059669' : '#b45309'),
            h('strong', { style: { fontSize: '1rem', color: 'var(--stone-900)' } }, feedbackActual.titulo),
          ),
          h('p', { style: { margin: 0, fontSize: '0.9rem', color: 'var(--stone-800)' } }, feedbackActual.detalle),
          feedbackActual.extra
            ? h('p', { className: 'text-xs-muted', style: { margin: 0 } }, feedbackActual.extra)
            : null,
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'btn btn-dark',
            onClick: avanzarOResumen,
          },
          icono('ArrowRight', 16),
          h('span', null, rondaActual >= config.rondas ? 'Ver resumen' : 'Siguiente ronda'),
        ),
        crearAvisoTeclado(),
      );
      return;
    }

    if (fase === 'resumen') {
      const pct = Math.round((aciertos / Math.max(1, config.rondas)) * 100);
      reemplazarContenido(
        stageEl,
        h('div', { className: 'icon-badge amber', style: { width: '56px', height: '56px' } }, icono('Trophy', 28)),
        h('h2', { className: 'title-lg' }, `Sesión completada: ${pct}%`),
        h('p', { className: 'text-sm-muted font-mono-tabular' }, `${aciertos} de ${config.rondas} rondas correctas · ${fallos} fallos`),
        h(
          'button',
          { type: 'button', className: 'btn btn-dark', onClick: reiniciar },
          icono('RotateCcw', 16),
          h('span', null, 'Repetir sesión'),
        ),
        crearAvisoTeclado(),
      );
    }
  };

  function reiniciar() {
    limpiarTimers();
    if (esBusqueda) {
      busqueda = generarBusquedaCompleja(config.nivel);
      sigIndiceBusqueda = 0;
      fallosBusqueda = 0;
      segundosBusqueda = 0;
      feedbackMostradoEn = Date.now();
      fase = 'intro';
    } else {
      rondaActual = 0;
      aciertos = 0;
      fallos = 0;
      retoActual = null;
      feedbackActual = null;
      feedbackMostradoEn = Date.now();
      fase = 'intro';
    }
    renderMetaYHistorial();
    renderNiveles();
    renderControles();
    renderStage();
  }

  const destruirTeclado = registrarAtajoCualquierTecla(
    () => {
      if (fase === 'feedback') {
        avanzarOResumen();
        return true;
      }
      if (fase === 'intro') {
        iniciarRonda();
        return true;
      }
      if (fase === 'resumen') {
        reiniciar();
        return true;
      }
      return false;
    },
    {
      activo: () => !destruido,
      obtenerMarca: () => feedbackMostradoEn,
    },
  );

  const desmontar = () => {
    destruido = true;
    limpiarTimers();
    destruirTeclado();
  };

  reiniciar();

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
            desmontar();
            if (alVolver) alVolver();
          },
        },
        icono('ArrowLeft', 16),
        h('span', null, 'Volver a Memoria de trabajo'),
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
          h('span', { className: 'kicker' }, `Memoria de trabajo · ${infoHab.etiqueta}`),
          h('h1', { className: 'title-lg' }, infoHab.titulo),
        ),
        controlesWrap,
      ),
      nivelesWrap,
    ),
    stageEl,
    h(
      'section',
      { className: 'card-white stack-sm' },
      h('h2', { className: 'font-display', style: { fontSize: '1rem', fontWeight: '700', margin: 0 } }, 'Últimas sesiones'),
      historialWrap,
    ),
  );

  return {
    el,
    destruir: desmontar,
  };
}
