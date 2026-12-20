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

import {
  crearConfiguracionesPorDefecto,
  crearNivelesCompeticionPorDefecto,
} from '../apps/registro.js';

const CLAVE_USUARIOS = 'entrenalector_usuarios_v1';
const CLAVE_USUARIO_ACTIVO = 'entrenalector_usuario_activo_v1';
const CLAVE_HISTORIAL = 'entrenalector_historial_v1';

// Recupera configuraciones previas si el usuario usó la versión anterior en este navegador
function leerConfiguracionAntigua() {
  try {
    const parcial = {};
    if (localStorage.getItem('anchopizarra') !== null) {
      parcial.seguimiento = {
        anchopizarra: parseFloat(localStorage.getItem('anchopizarra') || '10'),
        altopizarra: parseFloat(localStorage.getItem('altopizarra') || '7'),
        ancholetra: parseFloat(localStorage.getItem('ancholetra') || '42'),
        separletras: parseFloat(localStorage.getItem('separletras') || '44'),
        altorenglon: parseFloat(localStorage.getItem('altorenglon') || '56'),
        fijacionesportest: parseFloat(localStorage.getItem('fijacionesportest') || '100'),
        tamanofijacion: parseFloat(localStorage.getItem('tamanofijacion') || '4'),
        fijacionesporsegundo: parseFloat(localStorage.getItem('fijacionesporsegundo') || '4'),
        proporcionmuestras: parseFloat(localStorage.getItem('proporcionmuestras') || '17'),
        intervalorespuesta: parseFloat(localStorage.getItem('intervalorespuesta') || '3'),
      };
    }
    if (localStorage.getItem('anchopizarra1') !== null) {
      parcial.comparacion = {
        separacionmuestras: parseFloat(localStorage.getItem('anchopizarra1') || '2'),
        ancholetra: parseFloat(localStorage.getItem('ancholetra1') || '72'),
        separletras: parseFloat(localStorage.getItem('separletras1') || '52'),
        fijacionesportest: parseFloat(localStorage.getItem('fijacionesportest1') || '100'),
        tamanofijacion: parseFloat(localStorage.getItem('tamanofijacion1') || '2'),
        fijacionesporsegundo: parseFloat(localStorage.getItem('fijacionesporsegundo1') || '0.75'),
        proporcionmuestras: parseFloat(localStorage.getItem('proporcionmuestras1') || '20'),
        intervalorespuesta: parseFloat(localStorage.getItem('intervalorespuesta1') || '3'),
      };
    }
    return parcial;
  } catch {
    return {};
  }
}

// También migra usuarios de la primera prueba si ya existían en localStorage
function leerUsuariosPrevios() {
  try {
    const raw = localStorage.getItem('lectosuite_players_v1');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // ignorar
  }
  return null;
}

export function cargarUsuarios() {
  try {
    const raw = localStorage.getItem(CLAVE_USUARIOS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const defecto = crearConfiguracionesPorDefecto();
        let huboCambio = false;
        const normalizados = parsed.map((u) => {
          let configsActual = u?.configs || {};
          let modificado = false;

          if (!configsActual.comparacion_traicionera) {
            configsActual = {
              ...configsActual,
              comparacion_traicionera: { ...defecto.comparacion_traicionera },
            };
            modificado = true;
          }

          if (!configsActual.campo_visual) {
            configsActual = {
              ...configsActual,
              campo_visual: { ...defecto.campo_visual },
            };
            modificado = true;
          }

          if (!configsActual.flash) {
            configsActual = {
              ...configsActual,
              flash: { ...defecto.flash },
            };
            modificado = true;
          }

          if (!configsActual.flash_traidor) {
            configsActual = {
              ...configsActual,
              flash_traidor: { ...defecto.flash_traidor },
            };
            modificado = true;
          }

          if (!configsActual.vision_periferica) {
            configsActual = {
              ...configsActual,
              vision_periferica: { ...defecto.vision_periferica },
            };
            modificado = true;
          } else if (configsActual.vision_periferica.distanciaCirculos === undefined) {
            configsActual = {
              ...configsActual,
              vision_periferica: {
                ...defecto.vision_periferica,
                ...configsActual.vision_periferica,
              },
            };
            modificado = true;
          }

          if (!configsActual.vision_periferica_2) {
            configsActual = {
              ...configsActual,
              vision_periferica_2: { ...defecto.vision_periferica_2 },
            };
            modificado = true;
          }

          const seg = configsActual.seguimiento;
          if (
            seg &&
            seg.anchopizarra === 10 &&
            seg.altopizarra === 7 &&
            seg.ancholetra === 42 &&
            seg.separletras === 44 &&
            seg.altorenglon === 56
          ) {
            configsActual = {
              ...configsActual,
              seguimiento: {
                ...seg,
                anchopizarra: defecto.seguimiento.anchopizarra,
                altopizarra: defecto.seguimiento.altopizarra,
                ancholetra: defecto.seguimiento.ancholetra,
                separletras: defecto.seguimiento.separletras,
                altorenglon: defecto.seguimiento.altorenglon,
              },
            };
            modificado = true;
          }

          if (!u?.competitionLevels) {
            modificado = true;
          }

          if (modificado) {
            huboCambio = true;
            return {
              ...u,
              configs: configsActual,
              competitionLevels: {
                ...crearNivelesCompeticionPorDefecto(),
                ...(u?.competitionLevels || {}),
              },
            };
          }
          return u;
        });
        if (huboCambio) {
          guardarUsuarios(normalizados);
        }
        return normalizados;
      }
    }
  } catch {
    // ignorar
  }

  const previos = leerUsuariosPrevios();
  if (previos) {
    const defecto = crearConfiguracionesPorDefecto();
    const nivelesDefecto = crearNivelesCompeticionPorDefecto();
    const migrados = previos.map((u) => ({
      ...u,
      configs: {
        ...defecto,
        ...(u.configs || {}),
      },
      competitionLevels: {
        ...nivelesDefecto,
        ...(u.competitionLevels || {}),
      },
    }));
    guardarUsuarios(migrados);
    return migrados;
  }

  const defecto = crearConfiguracionesPorDefecto();
  const antigua = leerConfiguracionAntigua();
  const usuarioInicial = {
    id: 'usuario-1',
    name: 'Usuario 1',
    createdAt: new Date().toISOString(),
    configs: {
      busqueda: { ...defecto.busqueda },
      seguimiento: antigua.seguimiento || { ...defecto.seguimiento },
      comparacion: antigua.comparacion || { ...defecto.comparacion },
      comparacion_traicionera: { ...defecto.comparacion_traicionera },
      campo_visual: { ...defecto.campo_visual },
      flash: { ...defecto.flash },
      flash_traidor: { ...defecto.flash_traidor },
      vision_periferica: { ...defecto.vision_periferica },
      vision_periferica_2: { ...defecto.vision_periferica_2 },
    },
    competitionLevels: crearNivelesCompeticionPorDefecto(),
  };

  guardarUsuarios([usuarioInicial]);
  guardarUsuarioActivoId(usuarioInicial.id);
  return [usuarioInicial];
}

export function guardarUsuarios(usuarios) {
  try {
    localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(usuarios));
  } catch {
    // ignorar error de almacenamiento
  }
}

export function obtenerUsuarioActivoId(usuarios) {
  try {
    const idGuardado = localStorage.getItem(CLAVE_USUARIO_ACTIVO);
    if (idGuardado && usuarios.some((u) => u.id === idGuardado)) {
      return idGuardado;
    }
  } catch {
    // ignorar
  }
  return usuarios[0].id;
}

export function guardarUsuarioActivoId(id) {
  try {
    localStorage.setItem(CLAVE_USUARIO_ACTIVO, id);
  } catch {
    // ignorar
  }
}

export function cargarHistorial() {
  try {
    const raw = localStorage.getItem(CLAVE_HISTORIAL);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
    const rawPrevio = localStorage.getItem('lectosuite_history_v1');
    if (rawPrevio) {
      const parsedPrevio = JSON.parse(rawPrevio);
      if (Array.isArray(parsedPrevio)) {
        localStorage.setItem(CLAVE_HISTORIAL, rawPrevio);
        return parsedPrevio;
      }
    }
  } catch {
    // ignorar
  }
  return [];
}

export function guardarResultado(resultado) {
  const actual = cargarHistorial();
  const actualizado = [resultado, ...actual].slice(0, 300);
  try {
    localStorage.setItem(CLAVE_HISTORIAL, JSON.stringify(actualizado));
  } catch {
    // ignorar
  }
  return actualizado;
}

export function borrarHistorialUsuario(usuarioId) {
  const actual = cargarHistorial();
  const actualizado = actual.filter((item) => item.playerId !== usuarioId);
  try {
    localStorage.setItem(CLAVE_HISTORIAL, JSON.stringify(actualizado));
  } catch {
    // ignorar
  }
  return actualizado;
}

// Calcula el nivel personal de un usuario en una categoría (mejor nivel y último nivel)
export function obtenerNivelUsuarioCategoria(historial, usuarioId, categoriaId) {
  const partidas = historial.filter(
    (h) => h.playerId === usuarioId && h.appId === categoriaId,
  );
  if (partidas.length === 0) {
    return { mejor: null, ultimo: null, total: 0 };
  }
  const mejor = Math.max(...partidas.map((p) => p.scorePercent));
  const ultimo = partidas[0].scorePercent;
  return { mejor, ultimo, total: partidas.length };
}

export function configsIguales(categoriaId, cfgA, cfgB) {
  if (!cfgA || !cfgB) return false;
  const defecto = crearConfiguracionesPorDefecto()[categoriaId] || {};
  const claves = new Set([...Object.keys(defecto), ...Object.keys(cfgA), ...Object.keys(cfgB)]);
  for (const clave of claves) {
    const valA = cfgA[clave] !== undefined ? cfgA[clave] : defecto[clave];
    const valB = cfgB[clave] !== undefined ? cfgB[clave] : defecto[clave];
    if (valA !== valB) return false;
  }
  return true;
}

// Mejor nivel del usuario en modo entrenamiento para los ajustes actuales (0 si no se ha jugado aún)
export function obtenerMejorNivelAjustes(historial, usuarioId, categoriaId, configActual) {
  const partidas = historial.filter(
    (h) =>
      h.playerId === usuarioId &&
      h.appId === categoriaId &&
      h.mode === 'practica' &&
      configsIguales(categoriaId, h.config, configActual),
  );
  if (partidas.length === 0) {
    return { mejor: 0, ultimo: 0, total: 0 };
  }
  const mejor = Math.max(...partidas.map((p) => p.scorePercent));
  const ultimo = partidas[0].scorePercent;
  return { mejor, ultimo, total: partidas.length };
}

// Mejor nivel del usuario en modo competición para un nivel estandarizado concreto (0 si no se ha jugado aún)
export function obtenerMejorNivelCompeticion(historial, usuarioId, categoriaId, nivelCompeticion) {
  const etiquetaNivel = `Nivel ${nivelCompeticion}`;
  const partidas = historial.filter(
    (h) =>
      h.playerId === usuarioId &&
      h.appId === categoriaId &&
      h.mode === 'competicion' &&
      (h.competitionLevel === nivelCompeticion || h.competitionTier === etiquetaNivel),
  );
  if (partidas.length === 0) {
    return { mejor: 0, ultimo: 0, total: 0 };
  }
  const mejor = Math.max(...partidas.map((p) => p.scorePercent));
  const ultimo = partidas[0].scorePercent;
  return { mejor, ultimo, total: partidas.length };
}

const CLAVE_OLIMPIADAS = 'entrenalector_olimpiadas_v1';

export function cargarOlimpiadas() {
  try {
    const raw = localStorage.getItem(CLAVE_OLIMPIADAS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function guardarMarcaOlimpica(marca) {
  const actual = cargarOlimpiadas();
  const actualizado = [marca, ...actual]
    .sort((a, b) => b.media - a.media)
    .slice(0, 50);
  try {
    localStorage.setItem(CLAVE_OLIMPIADAS, JSON.stringify(actualizado));
  } catch {
    // ignorar
  }
  return actualizado;
}

const CLAVE_HISTORIAL_HABILIDADES = 'entrenalector_habilidades_v1';

export function cargarHistorialHabilidades() {
  try {
    const raw = localStorage.getItem(CLAVE_HISTORIAL_HABILIDADES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function guardarResultadoHabilidad(resultado) {
  const actual = cargarHistorialHabilidades();
  const actualizado = [resultado, ...actual].slice(0, 200);
  try {
    localStorage.setItem(CLAVE_HISTORIAL_HABILIDADES, JSON.stringify(actualizado));
  } catch {
    // ignorar
  }
  return actualizado;
}

export function obtenerEstadisticasHabilidad(historialHabilidades, usuarioId, habilidadId) {
  const partidas = historialHabilidades.filter(
    (h) => h.playerId === usuarioId && h.skillId === habilidadId,
  );
  if (partidas.length === 0) {
    return { mejor: 0, ultimo: 0, total: 0 };
  }
  const mejor = Math.max(...partidas.map((p) => p.scorePercent));
  const ultimo = partidas[0].scorePercent;
  return { mejor, ultimo, total: partidas.length };
}


