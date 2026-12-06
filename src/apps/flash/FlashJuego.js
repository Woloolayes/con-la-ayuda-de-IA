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

import { registrarTecladoJuego } from '../../utils/controlesUI.js';
import { h, reemplazarContenido } from '../../utils/dom.js';
import { generarCifraFlash } from '../../utils/duras.js';
import { icono } from '../../utils/iconos.js';
import { sonarAcierto, sonarFallo, sonarTerminado } from '../../utils/sonido.js';

export function FlashJuego({
  config,
  modo,
  nivelOlimpiada,
  esTraidor = false,
  alSalir,
  alTerminar,
}) {
  const totalEnsayos = config.fijacionesportest;

  let fase = 'ESPERANDO_INICIO';
  let ensayoActual = 0;
  let objetivo = '';
  let aciertos = 0;
  let fallos = 0;
  let timer = null;
  let destruirTeclado = null;

  const spanCifra = h('span', { style: { fontWeight: '700' } }, `0/${totalEnsayos}`);
  const boardSection = h('section', {
    className: 'paper-board game-board',
    style: { minHeight: '420px', padding: '1.5rem', overflow: 'hidden', cursor: 'pointer' },
  });
  const footerWrap = h('div', { className: 'flex-between' });

  const limpiarTimer = () => {
    if (timer !== null) {
      window.clearTimeout(timer);
      timer = null;
    }
  };

  const renderFase = (feedback = null) => {
    spanCifra.textContent = `${ensayoActual}/${totalEnsayos}`;
    boardSection.classList.remove('board-acierto', 'board-fallo');
    boardSection.style.cursor = fase === 'ESPERANDO_INICIO' ? 'pointer' : 'default';

    if (fase === 'ESPERANDO_INICIO') {
      reemplazarContenido(
        boardSection,
        h(
          'div',
          { className: 'text-center stack-sm', style: { maxWidth: '28rem' } },
          h('div', { style: { fontSize: '2.5rem', fontWeight: '300', color: '#a8a29e' } }, '+'),
          h(
            'p',
            { className: 'text-sm-muted' },
            esTraidor
              ? `Mantén la vista en la cruz central. Verás ${totalEnsayos} cifras de `
              : `Mira al centro. Verás ${totalEnsayos} cifras de `,
            h('strong', null, `${config.tamanofijacion} dígitos`),
            ' durante ',
            h('strong', null, `${config.tiempoExposicion} ms`),
            esTraidor ? ' en cualquier punto de la pizarra.' : ' cada una.',
          ),
        ),
      );
      footerWrap.style.display = 'flex';
      return;
    }

    footerWrap.style.display = 'none';

    if (fase === 'PREPARANDO') {
      reemplazarContenido(
        boardSection,
        h('div', { style: { fontSize: '3rem', fontWeight: '300', color: '#b45309' }, 'aria-label': 'Prepárate' }, '+'),
      );
      return;
    }

    if (fase === 'EXPONIENDO') {
      if (esTraidor) {
        const rx = Math.random();
        const ry = Math.random();
        const cruz = h(
          'span',
          {
            'aria-hidden': 'true',
            style: { fontSize: '2.5rem', fontWeight: '300', color: '#d6d3d1', userSelect: 'none' },
          },
          '+',
        );
        const muestra = h(
          'div',
          {
            className: 'font-mono-tabular',
            style: {
              position: 'absolute',
              fontWeight: '700',
              color: '#1c1917',
              lineHeight: 1,
              letterSpacing: '0.05em',
              whiteSpace: 'nowrap',
              fontSize: `${config.tamanoFuente}px`,
              visibility: 'hidden',
            },
          },
          objetivo,
        );
        reemplazarContenido(boardSection, cruz, muestra);
        requestAnimationFrame(() => {
          const margen = 20;
          const anchoLibre = Math.max(0, boardSection.clientWidth - margen * 2 - muestra.offsetWidth);
          const altoLibre = Math.max(0, boardSection.clientHeight - margen * 2 - muestra.offsetHeight);
          muestra.style.left = `${Math.round(margen + rx * anchoLibre)}px`;
          muestra.style.top = `${Math.round(margen + ry * altoLibre)}px`;
          muestra.style.visibility = 'visible';
        });
      } else {
        reemplazarContenido(
          boardSection,
          h(
            'div',
            {
              className: 'font-mono-tabular text-center',
              style: {
                fontWeight: '700',
                color: '#1c1917',
                lineHeight: 1,
                letterSpacing: '0.05em',
                whiteSpace: 'nowrap',
                fontSize: `${config.tamanoFuente}px`,
              },
            },
            objetivo,
          ),
        );
      }
      return;
    }

    if (fase === 'RESPONDIENDO') {
      const inputResp = h('input', {
        id: 'flash-respuesta',
        type: 'text',
        inputmode: 'numeric',
        pattern: '[0-9]*',
        autocomplete: 'off',
        maxLength: config.tamanofijacion,
        placeholder: '•'.repeat(config.tamanofijacion),
        className: 'flash-input font-mono-tabular',
        onInput: (e) => {
          e.target.value = e.target.value.replace(/\D/g, '');
        },
      });

      const form = h(
        'form',
        {
          className: 'stack-sm',
          style: { width: '100%', maxWidth: '24rem', display: 'flex', flexDirection: 'column', alignItems: 'center' },
          onSubmit: (e) => {
            e.preventDefault();
            if (fase !== 'RESPONDIENDO') return;

            const limpia = inputResp.value.trim();
            const acierto = limpia === objetivo;
            if (acierto) {
              sonarAcierto();
              aciertos += 1;
            } else {
              sonarFallo();
              fallos += 1;
            }

            fase = 'FEEDBACK';
            renderFase({ acierto, esperada: objetivo, escrita: limpia });

            limpiarTimer();
            timer = window.setTimeout(() => {
              if (ensayoActual >= totalEnsayos) {
                sonarTerminado();
                const porcentaje = Math.trunc((100 * aciertos) / Math.max(1, totalEnsayos));
                alTerminar(porcentaje, {
                  totalMuestras: totalEnsayos,
                  aciertos,
                  fallos,
                  tamanofijacion: config.tamanofijacion,
                  tiempoExposicion: config.tiempoExposicion,
                });
              } else {
                lanzarEnsayo(ensayoActual + 1);
              }
            }, 800);
          },
        },
        h(
          'label',
          { for: 'flash-respuesta', style: { fontSize: '0.875rem', fontWeight: '500', color: '#44403c' } },
          `Escribe la cifra completa (${config.tamanofijacion} dígitos)`,
        ),
        inputResp,
        h(
          'button',
          { type: 'submit', className: 'btn btn-dark btn-full' },
          icono('Send', 16),
          h('span', null, 'Comprobar'),
        ),
      );

      reemplazarContenido(boardSection, form);
      requestAnimationFrame(() => inputResp.focus());
      return;
    }

    if (fase === 'FEEDBACK' && feedback) {
      boardSection.classList.add(feedback.acierto ? 'board-acierto' : 'board-fallo');
      reemplazarContenido(
        boardSection,
        h(
          'div',
          { className: 'text-center stack-xs' },
          h(
            'div',
            {
              className: 'flex-row',
              style: {
                justifyContent: 'center',
                fontWeight: '700',
                fontSize: '1rem',
                color: feedback.acierto ? '#047857' : '#b91c1c',
              },
            },
            icono(feedback.acierto ? 'CheckCircle2' : 'XCircle', 20),
            h('span', null, feedback.acierto ? '¡Correcto!' : 'No coincide'),
          ),
          h(
            'div',
            {
              className: 'font-mono-tabular',
              style: { fontSize: '1.5rem', fontWeight: '700', letterSpacing: '0.05em' },
            },
            feedback.esperada,
          ),
          !feedback.acierto
            ? h('div', { className: 'text-xs-muted font-mono-tabular' }, `Escribiste: ${feedback.escrita || '—'}`)
            : null,
        ),
      );
    }
  };

  const lanzarEnsayo = (numeroSiguiente) => {
    limpiarTimer();
    ensayoActual = numeroSiguiente;
    objetivo = generarCifraFlash(config.tamanofijacion);
    fase = 'PREPARANDO';
    renderFase();

    timer = window.setTimeout(() => {
      fase = 'EXPONIENDO';
      renderFase();
      timer = window.setTimeout(() => {
        fase = 'RESPONDIENDO';
        renderFase();
      }, Math.max(30, config.tiempoExposicion));
    }, 550);
  };

  const comenzar = () => {
    if (fase !== 'ESPERANDO_INICIO') return;
    if (destruirTeclado) {
      destruirTeclado();
      destruirTeclado = null;
    }
    aciertos = 0;
    fallos = 0;
    lanzarEnsayo(1);
  };

  boardSection.addEventListener('click', () => {
    if (fase === 'ESPERANDO_INICIO') comenzar();
  });

  footerWrap.append(
    h(
      'p',
      { className: 'text-sm-muted' },
      'Pulsa cualquier tecla o el botón para comenzar. Después escribe la cifra y pulsa Enter.',
    ),
    h(
      'button',
      { type: 'button', className: 'btn btn-dark', onClick: comenzar },
      icono('Play', 16),
      h('span', null, `Comenzar ${esTraidor ? 'flash traidor' : 'flash'}`),
    ),
  );

  destruirTeclado = registrarTecladoJuego(comenzar);
  renderFase();

  const titulo = esTraidor ? 'Flash Traidor' : 'Flash';

  const el = h(
    'main',
    { className: 'container-lg stack-md' },
    h(
      'div',
      { className: 'flex-between section-header-sm' },
      h(
        'div',
        { className: 'flex-row' },
        h(
          'button',
          {
            type: 'button',
            dataset: { salir: 'true' },
            className: 'btn-link-back',
            onClick: () => {
              limpiarTimer();
              alSalir();
            },
          },
          icono('ArrowLeft', 16),
          h('span', null, 'Salir'),
        ),
        h(
          'span',
          { style: { fontSize: '0.875rem', fontWeight: '600' } },
          `${titulo} · ${config.tamanofijacion} dígitos · ${config.tiempoExposicion} ms${
            modo === 'competicion' && nivelOlimpiada ? ` · ${nivelOlimpiada}` : ''
          }`,
        ),
      ),
      h(
        'div',
        { className: 'flex-row font-mono-tabular', style: { fontSize: '0.875rem' } },
        h('div', null, h('span', { className: 'text-xs-muted', style: { fontSize: '0.875rem' } }, 'Cifra: '), spanCifra),
      ),
    ),
    boardSection,
    footerWrap,
  );

  return {
    el,
    destruir: () => {
      if (destruirTeclado) destruirTeclado();
      limpiarTimer();
    },
  };
}
