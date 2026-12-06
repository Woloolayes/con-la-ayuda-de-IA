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
import { h } from '../../utils/dom.js';
import { generarMuestraCampoVisual, turnosmuestra } from '../../utils/duras.js';
import { icono } from '../../utils/iconos.js';
import { sonarAcierto, sonarFallo, sonarSepaso, sonarTerminado } from '../../utils/sonido.js';
import { calcularCajaCampoVisual, obtenerEstructuraCampoVisual } from './geometria.js';

export function CampoVisualJuego({ config, modo, nivelOlimpiada, alSalir, alTerminar }) {
  const estructura = obtenerEstructuraCampoVisual(config.estructura);
  const totalCeldas = estructura.celdas.length;
  const caja = calcularCajaCampoVisual(
    estructura.celdas,
    config.tamanoFuente,
    config.separacionCeldas,
  );

  let iniciado = false;
  let valoresActuales = Array(totalCeldas).fill(1);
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

  const spanCuenta = h('span', { style: { fontWeight: '700' } }, `0/${config.fijacionesportest}`);
  const spanAviso = h('span', { className: 'status-badge', style: { display: 'none' } });

  const celdasEls = caja.posiciones.map((pos) =>
    h(
      'div',
      {
        className: 'cv-cell',
        style: {
          left: `${pos.left}px`,
          top: `${pos.top}px`,
          width: `${caja.tamanoCelda}px`,
          height: `${caja.tamanoCelda}px`,
          fontSize: `${config.tamanoFuente}px`,
        },
      },
      '1',
    ),
  );

  const canvasEl = h(
    'div',
    {
      className: 'cv-canvas font-mono-tabular',
      style: { width: `${caja.anchoTotal}px`, height: `${caja.altoTotal}px` },
    },
    ...celdasEls,
    estructura.id === 7
      ? h(
          'span',
          {
            'aria-hidden': 'true',
            style: {
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              color: '#a8a29e',
              fontSize: '1.25rem',
              fontWeight: '600',
            },
          },
          '+',
        )
      : null,
  );

  const boardSection = h(
    'section',
    {
      className: 'paper-board game-board',
      style: { padding: '1.5rem', cursor: 'pointer' },
    },
    canvasEl,
  );
  const footerWrap = h('div', { className: 'flex-between' });

  const pintarValores = (valores) => {
    valoresActuales = valores;
    for (let i = 0; i < celdasEls.length; i++) {
      celdasEls[i].textContent = String(valores[i] ?? 0);
    }
  };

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
    const ms = Math.max(80, Math.round(1000 / Math.max(0.2, config.fijacionesporsegundo)));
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
          celdas: totalCeldas,
        });
        return;
      }

      const esAnti = turnosAnti[sigAnti] === cuenta;
      const nuevaMuestra = generarMuestraCampoVisual(totalCeldas, esAnti, valoresActuales);
      pintarValores(nuevaMuestra);

      if (esAnti) {
        multaen.push(cuenta + config.intervalorespuesta + 1);
        sigAnti += 1;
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
            'Fija la vista en el centro. Todas las celdas empiezan en 1 (suma objetivo ',
            h('strong', null, String(totalCeldas)),
            '). Pulsa cualquier tecla o el botón para comenzar.',
          )
        : h(
            'p',
            { className: 'text-sm-muted' },
            'Pulsa cualquier tecla o toca el botón cuando la suma total sea distinta de ',
            h('strong', null, String(totalCeldas)),
            '.',
          ),
      !iniciado
        ? h(
            'button',
            { type: 'button', className: 'btn btn-dark', onClick: manejarAccion },
            icono('Play', 16),
            h('span', null, 'Comenzar campo visual'),
          )
        : h(
            'button',
            { type: 'button', className: 'btn btn-amber', onClick: manejarAccion },
            icono('Zap', 16),
            h('span', null, '¡Suma distinta!'),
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
          `Campo Visual · ${totalCeldas} celdas (suma ${totalCeldas})${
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
    },
  };
}
