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

import { BusquedaControles } from './apps/busqueda/BusquedaControles.js';
import { BusquedaJuego } from './apps/busqueda/BusquedaJuego.js';
import { CampoVisualControles } from './apps/campoVisual/CampoVisualControles.js';
import { CampoVisualJuego } from './apps/campoVisual/CampoVisualJuego.js';
import { ComparacionControles } from './apps/comparacion/ComparacionControles.js';
import { ComparacionJuego } from './apps/comparacion/ComparacionJuego.js';
import { FlashControles } from './apps/flash/FlashControles.js';
import { FlashJuego } from './apps/flash/FlashJuego.js';
import {
  CATEGORIAS,
  crearConfiguracionesPorDefecto,
  crearNivelesCompeticionPorDefecto,
  obtenerInfoNivel,
} from './apps/registro.js';
import { SeguimientoControles } from './apps/seguimiento/SeguimientoControles.js';
import { SeguimientoJuego } from './apps/seguimiento/SeguimientoJuego.js';
import { VisionPerifericaControles } from './apps/visionPeriferica/VisionPerifericaControles.js';
import { VisionPerifericaJuego } from './apps/visionPeriferica/VisionPerifericaJuego.js';
import { VisionPeriferica2Controles } from './apps/visionPeriferica2/VisionPeriferica2Controles.js';
import { VisionPeriferica2Juego } from './apps/visionPeriferica2/VisionPeriferica2Juego.js';
import { BarraSuperior } from './components/BarraSuperior.js';
import { MenuCategoriaDetalle } from './components/MenuCategoriaDetalle.js';
import { MenuCategorias } from './components/MenuCategorias.js';
import { MenuCompeticion } from './components/MenuCompeticion.js';
import { MenuOlimpiada } from './components/MenuOlimpiada.js';
import { MenuOtrasHabilidades } from './components/MenuOtrasHabilidades.js';
import { MenuPrincipal } from './components/MenuPrincipal.js';
import { PantallaTurno } from './components/PantallaTurno.js';
import { PiePagina } from './components/PiePagina.js';
import { VistaLicencia } from './components/VistaLicencia.js';
import { VistaPodio } from './components/VistaPodio.js';
import { VistaResultados } from './components/VistaResultados.js';
import { VistaUsuarios } from './components/VistaUsuarios.js';
import { DictadoMusicalApp } from './habilidades/dictadoMusical/DictadoMusicalApp.js';
import { EntrenamientoArmonicoApp } from './habilidades/entrenamientoArmonico/EntrenamientoArmonicoApp.js';
import { MemoriaTrabajoApp } from './habilidades/memoriaTrabajo/MemoriaTrabajoApp.js';
import { TecladoNumericoApp } from './habilidades/tecladoNumerico/TecladoNumericoApp.js';
import {
  borrarHistorialUsuario,
  cargarHistorial,
  cargarHistorialHabilidades,
  cargarOlimpiadas,
  cargarUsuarios,
  guardarMarcaOlimpica,
  guardarResultado,
  guardarResultadoHabilidad,
  guardarUsuarioActivoId,
  guardarUsuarios,
  obtenerUsuarioActivoId,
} from './utils/almacenamiento.js';
import { h, reemplazarContenido } from './utils/dom.js';
import { estaSilenciado, guardarSilencio } from './utils/sonido.js';

export function montarAplicacion(raiz) {
  let usuarios = cargarUsuarios();
  let usuarioActivoId = obtenerUsuarioActivoId(usuarios);
  let historial = cargarHistorial();
  let historialHabilidades = cargarHistorialHabilidades();
  let olimpiadas = cargarOlimpiadas();
  let silenciado = estaSilenciado();

  let vista = 'MENU_PRINCIPAL';
  let vistaAnterior = 'MENU_PRINCIPAL';
  let categoriaActiva = 'busqueda';
  let grupoHabilidadActivo = null;
  let memoriaActivaId = 'mt_flash_reves';
  let ultimoResultado = null;
  let evento = null;

  let destruirVistaActual = null;

  const barraWrap = h('div', null);
  const mainWrap = h('div', { className: 'app-main-wrap' });
  const pieWrap = h('div', null);
  const shell = h('div', { className: 'app-shell' }, barraWrap, mainWrap, pieWrap);

  reemplazarContenido(raiz, shell);

  const obtenerUsuarioActivo = () =>
    usuarios.find((u) => u.id === usuarioActivoId) || usuarios[0];

  const irAVista = (nuevaVista) => {
    if (nuevaVista === 'LICENCIA' && vista !== 'LICENCIA') {
      vistaAnterior = vista;
    }
    vista = nuevaVista;
    renderBarra();
    renderPie();
    renderVista();
  };

  const alternarSilencio = () => {
    silenciado = !silenciado;
    guardarSilencio(silenciado);
    renderBarra();
  };

  const seleccionarUsuario = (id) => {
    usuarioActivoId = id;
    guardarUsuarioActivoId(id);
    if (vista === 'MENU_PRINCIPAL' || vista === 'USUARIOS') {
      renderVista();
    }
  };

  const crearUsuario = (nombre) => {
    const nuevoUsuario = {
      id: `usuario-${Date.now()}`,
      name: nombre,
      createdAt: new Date().toISOString(),
      configs: crearConfiguracionesPorDefecto(),
      competitionLevels: crearNivelesCompeticionPorDefecto(),
    };
    usuarios = [...usuarios, nuevoUsuario];
    guardarUsuarios(usuarios);
    usuarioActivoId = nuevoUsuario.id;
    guardarUsuarioActivoId(nuevoUsuario.id);
    renderVista();
  };

  const eliminarUsuario = (id) => {
    if (usuarios.length <= 1) return;
    usuarios = usuarios.filter((u) => u.id !== id);
    guardarUsuarios(usuarios);
    if (usuarioActivoId === id) {
      usuarioActivoId = usuarios[0].id;
      guardarUsuarioActivoId(usuarioActivoId);
    }
    renderVista();
  };

  const limpiarHistorialUsuario = (id) => {
    historial = borrarHistorialUsuario(id);
    renderVista();
  };

  const actualizarConfigUsuario = (categoriaId, nuevaConfig) => {
    const activo = obtenerUsuarioActivo();
    usuarios = usuarios.map((u) =>
      u.id === activo.id
        ? {
            ...u,
            configs: {
              ...u.configs,
              [categoriaId]: nuevaConfig,
            },
          }
        : u,
    );
    guardarUsuarios(usuarios);
    irAVista('MENU_CATEGORIA_DETALLE');
  };

  const actualizarNivelCompeticionUsuario = (categoriaId, nuevoNivel) => {
    const activo = obtenerUsuarioActivo();
    usuarios = usuarios.map((u) =>
      u.id === activo.id
        ? {
            ...u,
            competitionLevels: {
              ...crearNivelesCompeticionPorDefecto(),
              ...(u.competitionLevels || {}),
              [categoriaId]: nuevoNivel,
            },
          }
        : u,
    );
    guardarUsuarios(usuarios);
  };

  const terminarEntrenamiento = (categoriaId, porcentaje, metricas) => {
    const activo = obtenerUsuarioActivo();
    const resultado = {
      id: `res-${Date.now()}`,
      playerId: activo.id,
      playerName: activo.name,
      appId: categoriaId,
      mode: 'practica',
      config: { ...activo.configs[categoriaId] },
      date: new Date().toISOString(),
      scorePercent: porcentaje,
      metrics: metricas,
    };
    historial = guardarResultado(resultado);
    ultimoResultado = resultado;
    irAVista('RESULTADOS');
  };

  const iniciarCompeticion = (nivel, participantes) => {
    actualizarNivelCompeticionUsuario(categoriaActiva, nivel);
    evento = {
      esOlimpiada: false,
      nivel,
      pruebas: [categoriaActiva],
      participantes,
      indicePrueba: 0,
      indiceJugador: 0,
      resultados: [],
    };
    irAVista(participantes.length === 1 ? 'COMPETICION_JUEGO' : 'COMPETICION_TURNO');
  };

  const iniciarOlimpiada = (nivel, participantes) => {
    const pruebas = CATEGORIAS.map((c) => c.id);
    evento = {
      esOlimpiada: true,
      nivel,
      pruebas,
      participantes,
      indicePrueba: 0,
      indiceJugador: 0,
      resultados: [],
    };
    irAVista('OLIMPIADA_TURNO');
  };

  const terminarTurnoEvento = (porcentaje, metricas) => {
    if (!evento) return;

    const participanteActual = evento.participantes[evento.indiceJugador];
    const categoriaPrueba = evento.pruebas[evento.indicePrueba];

    const registro = {
      id: `res-${Date.now()}-${evento.indiceJugador}-${evento.indicePrueba}`,
      playerId: participanteActual.playerId || `invitado-${participanteActual.name}`,
      playerName: participanteActual.name,
      appId: categoriaPrueba,
      mode: 'competicion',
      competitionLevel: evento.nivel,
      competitionTier: `Nivel ${evento.nivel}`,
      config: { ...obtenerInfoNivel(categoriaPrueba, evento.nivel).config },
      date: new Date().toISOString(),
      scorePercent: porcentaje,
      metrics: metricas,
    };

    if (participanteActual.playerId) {
      historial = guardarResultado(registro);
    }

    const resultadosAcumulados = [
      ...evento.resultados,
      {
        indiceJugador: evento.indiceJugador,
        nombreJugador: participanteActual.name,
        playerId: participanteActual.playerId,
        categoriaId: categoriaPrueba,
        scorePercent: porcentaje,
        metrics: metricas,
      },
    ];

    if (!evento.esOlimpiada && evento.participantes.length === 1) {
      ultimoResultado = registro;
      irAVista('RESULTADOS');
      return;
    }

    const haySiguienteJugador = evento.indiceJugador + 1 < evento.participantes.length;
    const haySiguientePrueba = evento.indicePrueba + 1 < evento.pruebas.length;

    if (haySiguienteJugador) {
      evento = {
        ...evento,
        indiceJugador: evento.indiceJugador + 1,
        resultados: resultadosAcumulados,
      };
      irAVista(evento.esOlimpiada ? 'OLIMPIADA_TURNO' : 'COMPETICION_TURNO');
      return;
    }

    if (haySiguientePrueba) {
      evento = {
        ...evento,
        indicePrueba: evento.indicePrueba + 1,
        indiceJugador: 0,
        resultados: resultadosAcumulados,
      };
      irAVista(evento.esOlimpiada ? 'OLIMPIADA_TURNO' : 'COMPETICION_TURNO');
      return;
    }

    if (evento.esOlimpiada) {
      let listaOlimpica = olimpiadas;
      for (let idx = 0; idx < evento.participantes.length; idx++) {
        const part = evento.participantes[idx];
        const susNotas = resultadosAcumulados
          .filter((r) => r.indiceJugador === idx)
          .map((r) => r.scorePercent);
        const suma = susNotas.reduce((a, b) => a + b, 0);
        const media = susNotas.length > 0 ? Math.trunc(suma / susNotas.length) : 0;

        listaOlimpica = guardarMarcaOlimpica({
          id: `olim-${Date.now()}-${idx}`,
          playerName: part.name,
          nivel: evento.nivel,
          media,
          fecha: new Date().toISOString(),
        });
      }
      olimpiadas = listaOlimpica;
    }

    evento = {
      ...evento,
      resultados: resultadosAcumulados,
    };
    irAVista(evento.esOlimpiada ? 'OLIMPIADA_PODIO' : 'COMPETICION_PODIO');
  };

  const crearJuego = (categoriaId, config, modo, etiquetaNivel, alSalir, alTerminar) => {
    if (categoriaId === 'busqueda') {
      return BusquedaJuego({ config, modo, nivelOlimpiada: etiquetaNivel, alSalir, alTerminar });
    }
    if (categoriaId === 'seguimiento') {
      return SeguimientoJuego({ config, modo, nivelOlimpiada: etiquetaNivel, alSalir, alTerminar });
    }
    if (categoriaId === 'campo_visual') {
      return CampoVisualJuego({ config, modo, nivelOlimpiada: etiquetaNivel, alSalir, alTerminar });
    }
    if (categoriaId === 'flash' || categoriaId === 'flash_traidor') {
      return FlashJuego({
        config,
        modo,
        nivelOlimpiada: etiquetaNivel,
        esTraidor: categoriaId === 'flash_traidor',
        alSalir,
        alTerminar,
      });
    }
    if (categoriaId === 'vision_periferica') {
      return VisionPerifericaJuego({ config, modo, nivelOlimpiada: etiquetaNivel, alSalir, alTerminar });
    }
    if (categoriaId === 'vision_periferica_2') {
      return VisionPeriferica2Juego({ config, modo, nivelOlimpiada: etiquetaNivel, alSalir, alTerminar });
    }
    if (categoriaId === 'comparacion' || categoriaId === 'comparacion_traicionera') {
      return ComparacionJuego({
        config,
        modo,
        nivelOlimpiada: etiquetaNivel,
        esTraicionera: categoriaId === 'comparacion_traicionera',
        alSalir,
        alTerminar,
      });
    }
    return ComparacionJuego({ config, modo, nivelOlimpiada: etiquetaNivel, alSalir, alTerminar });
  };

  const crearControles = (categoriaId, usuarioActivo) => {
    const cancelar = () => irAVista('MENU_CATEGORIA_DETALLE');
    if (categoriaId === 'busqueda') {
      return BusquedaControles({
        configInicial: usuarioActivo.configs.busqueda,
        alAceptar: (cfg) => actualizarConfigUsuario('busqueda', cfg),
        alCancelar: cancelar,
      });
    }
    if (categoriaId === 'seguimiento') {
      return SeguimientoControles({
        configInicial: usuarioActivo.configs.seguimiento,
        alAceptar: (cfg) => actualizarConfigUsuario('seguimiento', cfg),
        alCancelar: cancelar,
      });
    }
    if (categoriaId === 'comparacion') {
      return ComparacionControles({
        configInicial: usuarioActivo.configs.comparacion,
        alAceptar: (cfg) => actualizarConfigUsuario('comparacion', cfg),
        alCancelar: cancelar,
      });
    }
    if (categoriaId === 'comparacion_traicionera') {
      return ComparacionControles({
        configInicial: usuarioActivo.configs.comparacion_traicionera,
        esTraicionera: true,
        alAceptar: (cfg) => actualizarConfigUsuario('comparacion_traicionera', cfg),
        alCancelar: cancelar,
      });
    }
    if (categoriaId === 'campo_visual') {
      return CampoVisualControles({
        configInicial: usuarioActivo.configs.campo_visual,
        alAceptar: (cfg) => actualizarConfigUsuario('campo_visual', cfg),
        alCancelar: cancelar,
      });
    }
    if (categoriaId === 'flash') {
      return FlashControles({
        configInicial: usuarioActivo.configs.flash,
        alAceptar: (cfg) => actualizarConfigUsuario('flash', cfg),
        alCancelar: cancelar,
      });
    }
    if (categoriaId === 'flash_traidor') {
      return FlashControles({
        configInicial: usuarioActivo.configs.flash_traidor,
        esTraidor: true,
        alAceptar: (cfg) => actualizarConfigUsuario('flash_traidor', cfg),
        alCancelar: cancelar,
      });
    }
    if (categoriaId === 'vision_periferica') {
      return VisionPerifericaControles({
        configInicial: usuarioActivo.configs.vision_periferica,
        alAceptar: (cfg) => actualizarConfigUsuario('vision_periferica', cfg),
        alCancelar: cancelar,
      });
    }
    return VisionPeriferica2Controles({
      configInicial: usuarioActivo.configs.vision_periferica_2,
      alAceptar: (cfg) => actualizarConfigUsuario('vision_periferica_2', cfg),
      alCancelar: cancelar,
    });
  };

  function renderBarra() {
    reemplazarContenido(
      barraWrap,
      BarraSuperior({
        vistaActual: vista,
        silenciado,
        alAlternarSilencio: alternarSilencio,
        alIrInicio: () => irAVista('MENU_PRINCIPAL'),
        alIrCategorias: () => irAVista('MENU_CATEGORIAS'),
        alIrOlimpiada: () => irAVista('MENU_OLIMPIADA'),
        alIrOtrasHabilidades: () => {
          grupoHabilidadActivo = null;
          irAVista('MENU_OTRAS_HABILIDADES');
        },
        alIrUsuarios: () => irAVista('USUARIOS'),
      }),
    );
  }

  function renderPie() {
    reemplazarContenido(
      pieWrap,
      PiePagina({
        vistaActual: vista,
        alVerLicencia: () => irAVista('LICENCIA'),
      }),
    );
  }

  function renderVista() {
    if (destruirVistaActual) {
      destruirVistaActual();
      destruirVistaActual = null;
    }

    const usuarioActivo = obtenerUsuarioActivo();
    let salida = null;

    if (vista === 'MENU_PRINCIPAL') {
      salida = MenuPrincipal({
        usuarios,
        usuarioActivo,
        historial,
        alCambiarUsuario: seleccionarUsuario,
        alIrCategorias: () => irAVista('MENU_CATEGORIAS'),
        alIrOlimpiada: () => irAVista('MENU_OLIMPIADA'),
        alIrOtrasHabilidades: () => {
          grupoHabilidadActivo = null;
          irAVista('MENU_OTRAS_HABILIDADES');
        },
        alIrUsuarios: () => irAVista('USUARIOS'),
      });
    } else if (vista === 'MENU_OTRAS_HABILIDADES') {
      salida = MenuOtrasHabilidades({
        usuarioActivo,
        historialHabilidades,
        grupoActivo: grupoHabilidadActivo,
        alVolverInicio: () => {
          grupoHabilidadActivo = null;
          irAVista('MENU_PRINCIPAL');
        },
        alElegirGrupo: (grupoId) => {
          grupoHabilidadActivo = grupoId;
          renderVista();
        },
        alVolverGrupos: () => {
          grupoHabilidadActivo = null;
          renderVista();
        },
        alAbrirHabilidad: (habId) => {
          if (habId === 'dictado_musical') {
            grupoHabilidadActivo = 'musica';
            irAVista('HABILIDAD_DICTADO_MUSICAL');
          } else if (habId === 'teclado_numerico') {
            grupoHabilidadActivo = 'mecanografia';
            irAVista('HABILIDAD_TECLADO_NUMERICO');
          } else if (habId === 'entrenamiento_armonico') {
            grupoHabilidadActivo = 'musica';
            irAVista('HABILIDAD_ENTRENAMIENTO_ARMONICO');
          } else if (habId.startsWith('mt_')) {
            grupoHabilidadActivo = 'memoria_trabajo';
            memoriaActivaId = habId;
            irAVista('HABILIDAD_MEMORIA_TRABAJO');
          }
        },
      });
    } else if (vista === 'HABILIDAD_DICTADO_MUSICAL') {
      salida = DictadoMusicalApp({
        usuarioActivo,
        historialHabilidades,
        alGuardarResultado: (res) => {
          historialHabilidades = guardarResultadoHabilidad(res);
        },
        alActivarSonidoGlobal: () => {
          if (silenciado) alternarSilencio();
        },
        alVolver: () => irAVista('MENU_OTRAS_HABILIDADES'),
      });
    } else if (vista === 'HABILIDAD_TECLADO_NUMERICO') {
      salida = TecladoNumericoApp({
        usuarioActivo,
        historialHabilidades,
        alGuardarResultado: (res) => {
          historialHabilidades = guardarResultadoHabilidad(res);
        },
        alVolver: () => irAVista('MENU_OTRAS_HABILIDADES'),
      });
    } else if (vista === 'HABILIDAD_ENTRENAMIENTO_ARMONICO') {
      salida = EntrenamientoArmonicoApp({
        usuarioActivo,
        historialHabilidades,
        alGuardarResultado: (res) => {
          historialHabilidades = guardarResultadoHabilidad(res);
        },
        alActivarSonidoGlobal: () => {
          if (silenciado) alternarSilencio();
        },
        alVolver: () => irAVista('MENU_OTRAS_HABILIDADES'),
      });
    } else if (vista === 'HABILIDAD_MEMORIA_TRABAJO') {
      salida = MemoriaTrabajoApp({
        habilidadId: memoriaActivaId,
        usuarioActivo,
        historialHabilidades,
        alGuardarResultado: (res) => {
          historialHabilidades = guardarResultadoHabilidad(res);
        },
        alVolver: () => irAVista('MENU_OTRAS_HABILIDADES'),
      });
    } else if (vista === 'MENU_CATEGORIAS') {
      salida = MenuCategorias({
        usuarioActivo,
        historial,
        alVolverInicio: () => irAVista('MENU_PRINCIPAL'),
        alElegirCategoria: (catId) => {
          categoriaActiva = catId;
          irAVista('MENU_CATEGORIA_DETALLE');
        },
      });
    } else if (vista === 'MENU_CATEGORIA_DETALLE') {
      salida = MenuCategoriaDetalle({
        categoriaId: categoriaActiva,
        usuarioActivo,
        historial,
        alVolverCategorias: () => irAVista('MENU_CATEGORIAS'),
        alAbrirControles: () => irAVista('CONTROLES'),
        alIniciarEntrenamiento: () => irAVista('ENTRENAMIENTO'),
        alIrCompeticion: () => irAVista('MENU_COMPETICION'),
      });
    } else if (vista === 'MENU_COMPETICION') {
      salida = MenuCompeticion({
        categoriaId: categoriaActiva,
        usuarios,
        usuarioActivo,
        historial,
        alCambiarNivelCompeticion: (nuevoNivel) =>
          actualizarNivelCompeticionUsuario(categoriaActiva, nuevoNivel),
        alVolver: () => irAVista('MENU_CATEGORIA_DETALLE'),
        alIniciarCompeticion: iniciarCompeticion,
      });
    } else if (vista === 'MENU_OLIMPIADA') {
      salida = MenuOlimpiada({
        usuarios,
        usuarioActivo,
        clasificacionOlimpica: olimpiadas,
        alVolverInicio: () => irAVista('MENU_PRINCIPAL'),
        alIniciarOlimpiada: iniciarOlimpiada,
      });
    } else if (vista === 'USUARIOS') {
      salida = VistaUsuarios({
        usuarios,
        usuarioActivoId: usuarioActivo.id,
        historial,
        alVolver: () => irAVista('MENU_PRINCIPAL'),
        alElegirUsuario: seleccionarUsuario,
        alCrearUsuario: crearUsuario,
        alEliminarUsuario: eliminarUsuario,
        alBorrarHistorialUsuario: limpiarHistorialUsuario,
      });
    } else if (vista === 'CONTROLES') {
      salida = crearControles(categoriaActiva, usuarioActivo);
    } else if (vista === 'ENTRENAMIENTO') {
      salida = crearJuego(
        categoriaActiva,
        usuarioActivo.configs[categoriaActiva],
        'practica',
        undefined,
        () => irAVista('MENU_CATEGORIA_DETALLE'),
        (porcentaje, metricas) => terminarEntrenamiento(categoriaActiva, porcentaje, metricas),
      );
    } else if ((vista === 'COMPETICION_TURNO' || vista === 'OLIMPIADA_TURNO') && evento) {
      const ultimoTurno =
        evento.resultados.length > 0 ? evento.resultados[evento.resultados.length - 1] : null;
      salida = PantallaTurno({
        tituloEvento: evento.esOlimpiada
          ? `Olimpiada · Nivel ${evento.nivel}`
          : `Competición · Nivel ${evento.nivel}`,
        nombreJugador: evento.participantes[evento.indiceJugador].name,
        indiceJugador: evento.indiceJugador,
        totalJugadores: evento.participantes.length,
        categoriaId: evento.pruebas[evento.indicePrueba],
        indicePrueba: evento.indicePrueba,
        totalPruebas: evento.pruebas.length,
        nivelDificultad: evento.nivel,
        ultimoTurno,
        alComenzarTurno: () =>
          irAVista(evento.esOlimpiada ? 'OLIMPIADA_JUEGO' : 'COMPETICION_JUEGO'),
        alCancelar: () => irAVista(evento.esOlimpiada ? 'MENU_OLIMPIADA' : 'MENU_COMPETICION'),
      });
    } else if ((vista === 'COMPETICION_JUEGO' || vista === 'OLIMPIADA_JUEGO') && evento) {
      const catPrueba = evento.pruebas[evento.indicePrueba];
      salida = crearJuego(
        catPrueba,
        obtenerInfoNivel(catPrueba, evento.nivel).config,
        'competicion',
        `Nivel ${evento.nivel}`,
        () => irAVista(evento.esOlimpiada ? 'MENU_OLIMPIADA' : 'MENU_COMPETICION'),
        terminarTurnoEvento,
      );
    } else if ((vista === 'COMPETICION_PODIO' || vista === 'OLIMPIADA_PODIO') && evento) {
      salida = VistaPodio({
        esOlimpiada: evento.esOlimpiada,
        categoriaId: evento.pruebas[0],
        nivelDificultad: evento.nivel,
        resultadosEvento: evento.resultados,
        alRepetir: () => {
          if (evento.esOlimpiada) {
            iniciarOlimpiada(evento.nivel, evento.participantes);
          } else {
            iniciarCompeticion(evento.nivel, evento.participantes);
          }
        },
        alVolverMenu: () => irAVista(evento.esOlimpiada ? 'MENU_OLIMPIADA' : 'MENU_COMPETICION'),
        alVolverInicio: () => irAVista('MENU_PRINCIPAL'),
      });
    } else if (vista === 'RESULTADOS' && ultimoResultado) {
      salida = VistaResultados({
        resultado: ultimoResultado,
        alRepetir: () =>
          irAVista(ultimoResultado.mode === 'competicion' ? 'COMPETICION_JUEGO' : 'ENTRENAMIENTO'),
        alAbrirControles: () => irAVista('CONTROLES'),
        alVolverCategoria: () => {
          categoriaActiva = ultimoResultado.appId;
          irAVista(
            ultimoResultado.mode === 'competicion' ? 'MENU_COMPETICION' : 'MENU_CATEGORIA_DETALLE',
          );
        },
        alVolverInicio: () => irAVista('MENU_PRINCIPAL'),
      });
    } else if (vista === 'LICENCIA') {
      salida = VistaLicencia({
        alVolver: () => irAVista(vistaAnterior === 'LICENCIA' ? 'MENU_PRINCIPAL' : vistaAnterior),
      });
    }

    if (salida && 'el' in salida) {
      reemplazarContenido(mainWrap, salida.el);
      destruirVistaActual = typeof salida.destruir === 'function' ? salida.destruir : null;
    } else if (salida) {
      reemplazarContenido(mainWrap, salida);
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  renderBarra();
  renderPie();
  renderVista();
}
