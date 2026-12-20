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

import { obtenerCategoria } from '../apps/registro.js';
import {
  obtenerMejorNivelAjustes,
  obtenerMejorNivelCompeticion,
} from '../utils/almacenamiento.js';
import { h } from '../utils/dom.js';
import { icono } from '../utils/iconos.js';

export function MenuCategoriaDetalle({
  categoriaId,
  usuarioActivo,
  historial,
  alVolverCategorias,
  alAbrirControles,
  alIniciarEntrenamiento,
  alIrCompeticion,
}) {
  const categoria = obtenerCategoria(categoriaId);
  const nivelCompActual = usuarioActivo.competitionLevels?.[categoriaId] ?? 3;
  const mejorAjustes = obtenerMejorNivelAjustes(
    historial,
    usuarioActivo.id,
    categoriaId,
    usuarioActivo.configs[categoriaId],
  );
  const mejorComp = obtenerMejorNivelCompeticion(
    historial,
    usuarioActivo.id,
    categoriaId,
    nivelCompActual,
  );

  const etiquetaControles =
    categoriaId === 'busqueda'
      ? 'Controles de Búsqueda'
      : categoriaId === 'campo_visual'
      ? 'Controles de Campo Visual'
      : categoriaId === 'flash'
      ? 'Controles de Flash'
      : categoriaId === 'flash_traidor'
      ? 'Controles de Flash Traidor'
      : categoriaId === 'vision_periferica'
      ? 'Controles de Visión periférica'
      : categoriaId === 'comparacion_traicionera'
      ? 'Controles de Comparación Traicionera'
      : categoriaId === 'vision_periferica_2'
      ? 'Controles de Visión Periférica 2'
      : 'Controles de Lectura';

  const resumenAjuste = (() => {
    if (categoriaId === 'busqueda') {
      const c = usuarioActivo.configs.busqueda;
      return `Matriz ${c.rango}×${c.rango} · Fuente ${c.tamanoFuente}px · ${
        c.mostrarSiguiente ? 'Con guía visual' : 'Sin guía'
      }`;
    }
    if (categoriaId === 'seguimiento') {
      const c = usuarioActivo.configs.seguimiento;
      return `Pizarra ${c.anchopizarra}×${c.altopizarra} · Fijación ${c.tamanofijacion} dígitos · ${c.fijacionesporsegundo} fij/s · ${c.fijacionesportest} turnos`;
    }
    if (categoriaId === 'campo_visual') {
      const c = usuarioActivo.configs.campo_visual;
      return `Estructura ${c.estructura} · Fuente ${c.tamanoFuente}px · ${c.fijacionesporsegundo} fij/s · ${c.fijacionesportest} turnos`;
    }
    if (categoriaId === 'flash' || categoriaId === 'flash_traidor') {
      const c = usuarioActivo.configs[categoriaId];
      return `Fijación ${c.tamanofijacion} dígitos · Exposición ${c.tiempoExposicion} ms · Fuente ${c.tamanoFuente}px · ${c.fijacionesportest} cifras`;
    }
    if (categoriaId === 'vision_periferica') {
      const c = usuarioActivo.configs.vision_periferica;
      return `Círculo ${c.tamanoCirculo}px · Distancia ${c.distanciaCirculos ?? 100}% · Flash ${c.tiempoExposicion} ms · Diferencia ${c.diferenciaColor}° · ${c.fijacionesporsegundo} fij/s`;
    }
    if (categoriaId === 'vision_periferica_2') {
      const c = usuarioActivo.configs.vision_periferica_2;
      return `Muestra ${c.tamanofijacion} díg. · Fuente ${c.tamanoFuente}px · Distancia ${c.distanciaMuestras ?? 100}% · Flash ${c.tiempoExposicion} ms · ${c.fijacionesporsegundo} fij/s`;
    }
    if (categoriaId === 'comparacion_traicionera') {
      const c = usuarioActivo.configs.comparacion_traicionera;
      return `Margen central ${c.separacionmuestras} car. · Fijación ${c.tamanofijacion} dígitos · ${c.fijacionesporsegundo} fij/s · ${c.fijacionesportest} turnos`;
    }
    const c = usuarioActivo.configs.comparacion;
    return `Separación ${c.separacionmuestras} car. · Fijación ${c.tamanofijacion} dígitos · ${c.fijacionesporsegundo} fij/s · ${c.fijacionesportest} turnos`;
  })();

  return h(
    'main',
    { className: 'container-md stack-lg' },
    h(
      'div',
      null,
      h(
        'button',
        { type: 'button', className: 'btn-link-back', onClick: alVolverCategorias },
        icono('ArrowLeft', 16),
        h('span', null, 'Volver a categorías'),
      ),
    ),
    h(
      'section',
      { className: 'paper-board card-panel-lg stack-lg' },
      h(
        'div',
        { className: 'section-header stack-xs' },
        h(
          'div',
          { className: 'flex-between' },
          h('span', { className: 'kicker' }, categoria.etiqueta),
          h(
            'span',
            { className: 'text-xs-muted tabular-nums' },
            `Usuario: ${usuarioActivo.name} · Mejor nivel (ajustes actuales): ${mejorAjustes.mejor}% (${mejorAjustes.total} ${
              mejorAjustes.total === 1 ? 'partida' : 'partidas'
            }) · Mejor nivel (Competición Nv. ${nivelCompActual}): ${mejorComp.mejor}%`,
          ),
        ),
        h('h1', { className: 'title-xl' }, categoria.titulo),
        h('p', { className: 'text-body' }, categoria.descripcion),
        h(
          'p',
          { className: 'text-xs-muted font-mono-tabular', style: { paddingTop: '0.25rem' } },
          `Ajuste de entrenamiento: ${resumenAjuste}`,
        ),
      ),
      h(
        'div',
        { className: 'grid-3-sm' },
        h(
          'button',
          { type: 'button', className: 'action-tile primary', onClick: alIniciarEntrenamiento },
          h(
            'div',
            {
              className: 'icon-badge',
              style: { background: 'rgba(255,255,255,0.12)', color: '#ffffff' },
            },
            icono('Play', 20),
          ),
          h(
            'div',
            { className: 'stack-xs' },
            h('div', { className: 'font-display', style: { fontSize: '1.125rem', fontWeight: '700' } }, 'Entrenamiento'),
            h('div', { style: { fontSize: '0.75rem', color: '#e7e5e4' } }, 'Practica libremente con tus propios controles graduados.'),
          ),
        ),
        h(
          'button',
          { type: 'button', className: 'action-tile', onClick: alAbrirControles },
          h('div', { className: 'icon-badge' }, icono('Sliders', 20)),
          h(
            'div',
            { className: 'stack-xs' },
            h('div', { className: 'font-display', style: { fontSize: '1.125rem', fontWeight: '700' } }, etiquetaControles),
            h('div', { className: 'text-xs-muted' }, 'Gradúa el tamaño y velocidad para el modo entrenamiento.'),
          ),
        ),
        h(
          'button',
          { type: 'button', className: 'action-tile', onClick: alIrCompeticion },
          h('div', { className: 'icon-badge amber' }, icono('Trophy', 20)),
          h(
            'div',
            { className: 'stack-xs' },
            h('div', { className: 'font-display', style: { fontSize: '1.125rem', fontWeight: '700' } }, 'Competición'),
            h(
              'div',
              { className: 'text-xs-muted' },
              `Niveles estandarizados para 1 o más jugadores (Nivel ${nivelCompActual} · Mejor nivel: ${mejorComp.mejor}%).`,
            ),
          ),
        ),
      ),
    ),
  );
}
