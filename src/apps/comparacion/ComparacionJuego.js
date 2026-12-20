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
import { formaantiobjetivo, formaobjetivo, turnosmuestra } from '../../utils/duras.js';
import { icono } from '../../utils/iconos.js';
import { sonarAcierto, sonarFallo, sonarSepaso, sonarTerminado } from '../../utils/sonido.js';

export function ComparacionJuego({
  config,
  modo,
  nivelOlimpiada,
  esTraicionera = false,
  alSalir,
  alTerminar,
}) {
  const anchoBloque = config.tamanofijacion;
  const espacioIntermedioPx = Math.max(
    8,
    Math.round(config.separacionmuestras * config.separletras * 0.5),
  );
  const tituloJuego = esTraicionera ? 'Comparación Traicionera' : 'Comparación';

  let iniciado = false;
  const objInicial = formaobjetivo(config.tamanofijacion);
  const turnosAnti = turnosmuestra(
    config.fijacionesportest,
    config.proporcionmuestras,
    config.intervalorespuesta,
  );
  let sigAnti = 0;
  let cuentaTurnos = 0;
  const multaen = [];
  let aciertos = 0;
  let fallos = 0;
  let pasadas = 0;
  let terminado = false;
  let intervalo = null;
  let avisoTimer = null;
  let rafId = null;

  const spanCuenta = h('span', { style: { fontWeight: '700' } }, `0/${config.fijacionesportest}`);
  const spanAviso = h('span', { className: 'status-badge', style: { display: 'none' } });
  const divisorCentral = esTraicionera
    ? h('div', {
        'aria-hidden': 'true',
        style: {
          position: 'absolute',
          left: '50%',
          top: '18px',
          bottom: '18px',
          width: '0',
          borderLeft: '1px dashed #d6d3d1',
          pointerEvents: 'none',
        },
      })
    : null;
  const contenedorBloques = h('div', {
    className: 'flex-row font-mono-tabular',
    style: { justifyContent: 'center', fontWeight: '700', color: '#1c1917', gap: `${espacioIntermedioPx}px` },
  });
  const boardSection = h(
    'section',
    {
      className: 'paper-board game-board',
      style: {
        minHeight: '420px',
        padding: '1.5rem',
        overflow: esTraicionera ? 'hidden' : 'auto',
        cursor: 'pointer',
      },
    },
    ...(esTraicionera ? [divisorCentral] : [contenedorBloques]),
  );
  const footerWrap = h('div', { className: 'flex-between' });

  const crearBloque = (muestra) =>
    h(
      'div',
      {
        style: {
          display: 'grid',
          gridTemplateColumns: `repeat(${anchoBloque}, ${config.separletras}px)`,
        },
      },
      Array.from({ length: anchoBloque }, (_, idx) => {
        const ch = muestra[idx] ?? '0';
        return h(
          'span',
          {
            style: {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: `${config.separletras}px`,
              fontSize: `${config.ancholetra}px`,
              lineHeight: 1.1,
            },
          },
          ch === ' ' ? '\u00a0' : ch,
        );
      }),
    );

  const pintarMuestras = (izq, der) => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }

    if (!esTraicionera) {
      reemplazarContenido(contenedorBloques, crearBloque(izq), crearBloque(der));
      return;
    }

    const bloqueIzq = crearBloque(izq);
    const bloqueDer = crearBloque(der);
    [bloqueIzq, bloqueDer].forEach((b) => {
      b.classList.add('font-mono-tabular');
      b.style.position = 'absolute';
      b.style.fontWeight = '700';
      b.style.color = '#1c1917';
      b.style.visibility = 'hidden';
    });

    const rxIzq = Math.random();
    const ryIzq = Math.random();
    const rxDer = Math.random();
    const ryDer = Math.random();

    reemplazarContenido(boardSection, divisorCentral, bloqueIzq, bloqueDer);

    rafId = window.requestAnimationFrame(() => {
      rafId = null;
      const w = boardSection.clientWidth;
      const hBoard = boardSection.clientHeight;
      const mitad = w / 2;
      const margenExt = 20;
      const margenCentro = Math.max(12, Math.round(espacioIntermedioPx / 2));

      const xIzqMin = margenExt;
      const xIzqMax = Math.max(xIzqMin, mitad - margenCentro - bloqueIzq.offsetWidth);
      const yIzqMax = Math.max(margenExt, hBoard - margenExt - bloqueIzq.offsetHeight);

      const xDerMax = Math.max(mitad, w - margenExt - bloqueDer.offsetWidth);
      const xDerMin = Math.min(mitad + margenCentro, xDerMax);
      const yDerMax = Math.max(margenExt, hBoard - margenExt - bloqueDer.offsetHeight);

      bloqueIzq.style.left = `${Math.round(xIzqMin + rxIzq * (xIzqMax - xIzqMin))}px`;
      bloqueIzq.style.top = `${Math.round(margenExt + ryIzq * (yIzqMax - margenExt))}px`;
      bloqueIzq.style.visibility = 'visible';

      bloqueDer.style.left = `${Math.round(xDerMin + rxDer * (xDerMax - xDerMin))}px`;
      bloqueDer.style.top = `${Math.round(margenExt + ryDer * (yDerMax - margenExt))}px`;
      bloqueDer.style.visibility = 'visible';
    });
  };

  pintarMuestras(objInicial, objInicial);

  const mostrarAviso = (tipo) => {
    if (avisoTimer !== null) window.clearTimeout(avisoTimer);
    boardSection.classList.remove('board-acierto', 'board-fallo', 'board-sepaso');
    spanAviso.classList.remove('acierto', 'fallo', 'sepaso');

    if (tipo) {
      boardSection.classList.add(`board-${tipo}`);
      spanAviso.classList.add(tipo);
      spanAviso.textContent =
        tipo === 'acierto' ? 'Acierto' : tipo === 'fallo' ? 'Fallo' : 'Se pasó';
      spanAviso.style.display = 'inline';
      avisoTimer = window.setTimeout(() => {
        boardSection.classList.remove('board-acierto', 'board-fallo', 'board-sepaso');
        spanAviso.style.display = 'none';
      }, 260);
    }
  };

  const iniciarBucle = () => {
    const ms = Math.max(80, Math.round(1000 / Math.max(0.25, config.fijacionesporsegundo)));
    intervalo = window.setInterval(() => {
      if (terminado) return;
      const cuenta = cuentaTurnos;

      if (multaen.length > 0 && cuenta === multaen[0]) {
        sonarSepaso();
        pasadas += 1;
        multaen.shift();
        mostrarAviso('sepaso');
      }

      if (cuenta >= config.fijacionesportest) {
        terminado = true;
        window.clearInterval(intervalo);
        intervalo = null;
        sonarTerminado();
        const totalMuestras = aciertos + pasadas;
        const porcentaje =
          totalMuestras > 0
            ? Math.trunc((100 * (aciertos - fallos)) / totalMuestras)
            : 100;

        alTerminar(porcentaje, {
          totalMuestras,
          aciertos,
          pasadas,
          fallos,
        });
        return;
      }

      const obj = formaobjetivo(config.tamanofijacion);
      if (turnosAnti[sigAnti] === cuenta) {
        const anti = formaantiobjetivo(obj);
        if (Math.random() < 0.5) {
          pintarMuestras(anti, obj);
        } else {
          pintarMuestras(obj, anti);
        }
        multaen.push(cuenta + config.intervalorespuesta + 1);
        sigAnti += 1;
      } else {
        pintarMuestras(obj, obj);
      }

      cuentaTurnos += 1;
      spanCuenta.textContent = `${cuentaTurnos}/${config.fijacionesportest}`;
    }, ms);
  };

  const renderFooter = () => {
    footerWrap.replaceChildren(
      !iniciado
        ? h(
            'p',
            { className: 'text-sm-muted' },
            esTraicionera
              ? 'Cada muestra aparecerá aleatoriamente dentro de su mitad de la pizarra. Pulsa cualquier tecla o el botón para iniciar.'
              : 'Fija la vista en el centro entre ambos bloques. Pulsa cualquier tecla o el botón para iniciar.',
          )
        : h(
            'p',
            { className: 'text-sm-muted' },
            'Pulsa cualquier tecla o toca el botón cuando ambos bloques no coincidan exactamente.',
          ),
      !iniciado
        ? h(
            'button',
            { type: 'button', className: 'btn btn-dark', onClick: manejarAccion },
            icono('Play', 16),
            h('span', null, esTraicionera ? 'Comenzar comparación traicionera' : 'Comenzar comparación'),
          )
        : h(
            'button',
            { type: 'button', className: 'btn btn-amber', onClick: manejarAccion },
            icono('Zap', 16),
            h('span', null, '¡Son diferentes!'),
          ),
    );
  };

  const manejarAccion = () => {
    if (terminado) return;
    if (!iniciado) {
      iniciado = true;
      renderFooter();
      iniciarBucle();
      return;
    }

    if (cuentaTurnos > 1) {
      if (multaen.length > 0) {
        sonarAcierto();
        multaen.shift();
        aciertos += 1;
        mostrarAviso('acierto');
      } else {
        sonarFallo();
        fallos += 1;
        mostrarAviso('fallo');
      }
    }
  };

  boardSection.addEventListener('click', manejarAccion);
  renderFooter();
  const destruirTeclado = registrarTecladoJuego(manejarAccion);

  const el = h(
    'main',
    { className: 'container-juego stack-md' },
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
            onClick: alSalir,
          },
          icono('ArrowLeft', 16),
          h('span', null, 'Salir'),
        ),
        h(
          'span',
          { style: { fontSize: '0.875rem', fontWeight: '600' } },
          `${tituloJuego} · ${config.tamanofijacion} dígitos${
            modo === 'competicion' && nivelOlimpiada ? ` · ${nivelOlimpiada}` : ''
          }`,
        ),
      ),
      h(
        'div',
        { className: 'flex-row font-mono-tabular', style: { fontSize: '0.875rem', gap: '1.25rem' } },
        h('div', null, h('span', { className: 'text-xs-muted', style: { fontSize: '0.875rem' } }, 'Fijación: '), spanCuenta),
        spanAviso,
      ),
    ),
    boardSection,
    footerWrap,
  );

  return {
    el,
    destruir: () => {
      destruirTeclado();
      if (intervalo !== null) window.clearInterval(intervalo);
      if (avisoTimer !== null) window.clearTimeout(avisoTimer);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    },
  };
}
