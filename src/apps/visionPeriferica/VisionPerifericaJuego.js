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
import { generarColoresVisionPeriferica, turnosmuestra } from '../../utils/duras.js';
import { icono } from '../../utils/iconos.js';
import { sonarAcierto, sonarFallo, sonarSepaso, sonarTerminado } from '../../utils/sonido.js';

export function VisionPerifericaJuego({ config, modo, nivelOlimpiada, alSalir, alTerminar }) {
  let iniciado = false;
  let destelloVisible = false;
  let colores = [];
  let dimensiones = { ancho: 800, alto: 460 };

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
  let flashTimer = null;
  let avisoTimer = null;

  const distanciaPct = config.distanciaCirculos ?? 100;
  const tam = config.tamanoCirculo;

  const spanCuenta = h('span', { style: { fontWeight: '700' } }, `0/${config.fijacionesportest}`);
  const spanAviso = h('span', { className: 'status-badge', style: { display: 'none' } });
  const circulos = Array.from({ length: 5 }, () =>
    h('span', { className: 'vp-circle', style: { display: 'none' } }),
  );

  const boardSection = h(
    'section',
    {
      className: 'game-board white-board',
      style: { cursor: 'pointer' },
    },
    h('span', { className: 'center-cross', 'aria-hidden': 'true', style: { fontSize: '2.5rem' } }, '+'),
    ...circulos,
  );

  const footerWrap = h('div', { className: 'flex-between' });

  const actualizarCirculos = () => {
    const radioMax = Math.max(
      tam + 6,
      Math.floor(Math.min(dimensiones.ancho, dimensiones.alto) / 2 - tam / 2 - 2),
    );
    const radio = Math.min(
      radioMax,
      Math.max(tam + 8, Math.round((radioMax * distanciaPct) / 100)),
    );

    const posiciones = [
      { left: '50%', top: '50%' },
      { left: '50%', top: `calc(50% - ${radio}px)` },
      { left: '50%', top: `calc(50% + ${radio}px)` },
      { left: `calc(50% - ${radio}px)`, top: '50%' },
      { left: `calc(50% + ${radio}px)`, top: '50%' },
    ];

    for (let i = 0; i < 5; i++) {
      const c = circulos[i];
      if (destelloVisible) {
        c.style.display = 'block';
        c.style.width = `${tam}px`;
        c.style.height = `${tam}px`;
        c.style.left = posiciones[i].left;
        c.style.top = posiciones[i].top;
        c.style.backgroundColor = colores[i] || '#000000';
      } else {
        c.style.display = 'none';
      }
    }
  };

  const medir = () => {
    const rect = boardSection.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      dimensiones = { ancho: rect.width, alto: rect.height };
      actualizarCirculos();
    }
  };

  const observer = new ResizeObserver(medir);
  observer.observe(boardSection);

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
    const ms = Math.max(150, Math.round(1000 / Math.max(0.25, config.fijacionesporsegundo)));
    const duracionFlash = Math.max(40, Math.min(config.tiempoExposicion, ms - 70));

    intervalo = window.setInterval(() => {
      if (terminado) return;
      const cuentaActual = cuentaTurnos;

      if (multaen.length > 0 && cuentaActual === multaen[0]) {
        sonarSepaso();
        pasadas += 1;
        multaen.shift();
        mostrarAviso('sepaso');
      }

      if (cuentaActual >= config.fijacionesportest) {
        terminado = true;
        window.clearInterval(intervalo);
        intervalo = null;
        if (flashTimer !== null) window.clearTimeout(flashTimer);
        destelloVisible = false;
        actualizarCirculos();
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

      const esAnti = turnosAnti[sigAnti] === cuentaActual;
      colores = generarColoresVisionPeriferica(esAnti, config.diferenciaColor).colores;

      if (flashTimer !== null) window.clearTimeout(flashTimer);
      destelloVisible = true;
      actualizarCirculos();
      flashTimer = window.setTimeout(() => {
        destelloVisible = false;
        actualizarCirculos();
      }, duracionFlash);

      if (esAnti) {
        multaen.push(cuentaActual + config.intervalorespuesta + 1);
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
            'Fija la vista en la cruz central. En cada destello aparecerán 5 círculos (centro y cuatro límites). Pulsa cualquier tecla o el botón para comenzar.',
          )
        : h(
            'p',
            { className: 'text-sm-muted' },
            'Pulsa cualquier tecla o toca el botón cuando alguno de los círculos tenga un color distinto.',
          ),
      !iniciado
        ? h(
            'button',
            { type: 'button', className: 'btn btn-dark', onClick: manejarAccion },
            icono('Play', 16),
            h('span', null, 'Comenzar visión periférica'),
          )
        : h(
            'button',
            { type: 'button', className: 'btn btn-amber', onClick: manejarAccion },
            icono('Zap', 16),
            h('span', null, '¡Color diferente!'),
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
  requestAnimationFrame(medir);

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
          `Visión periférica · Flash ${config.tiempoExposicion} ms · Distancia ${distanciaPct}%${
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
      observer.disconnect();
      if (intervalo !== null) window.clearInterval(intervalo);
      if (flashTimer !== null) window.clearTimeout(flashTimer);
      if (avisoTimer !== null) window.clearTimeout(avisoTimer);
    },
  };
}
