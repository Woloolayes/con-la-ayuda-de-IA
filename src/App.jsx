import { useCallback, useState } from 'react';
import { BusquedaControles } from './apps/busqueda/BusquedaControles.jsx';
import { BusquedaJuego } from './apps/busqueda/BusquedaJuego.jsx';
import { CampoVisualControles } from './apps/campoVisual/CampoVisualControles.jsx';
import { CampoVisualJuego } from './apps/campoVisual/CampoVisualJuego.jsx';
import { ComparacionControles } from './apps/comparacion/ComparacionControles.jsx';
import { ComparacionJuego } from './apps/comparacion/ComparacionJuego.jsx';
import { FlashControles } from './apps/flash/FlashControles.jsx';
import { FlashJuego } from './apps/flash/FlashJuego.jsx';
import {
  CATEGORIAS,
  crearConfiguracionesPorDefecto,
  obtenerInfoNivel,
} from './apps/registro.js';
import { SeguimientoControles } from './apps/seguimiento/SeguimientoControles.jsx';
import { SeguimientoJuego } from './apps/seguimiento/SeguimientoJuego.jsx';
import { VisionPerifericaControles } from './apps/visionPeriferica/VisionPerifericaControles.jsx';
import { VisionPerifericaJuego } from './apps/visionPeriferica/VisionPerifericaJuego.jsx';
import { VisionPeriferica2Controles } from './apps/visionPeriferica2/VisionPeriferica2Controles.jsx';
import { VisionPeriferica2Juego } from './apps/visionPeriferica2/VisionPeriferica2Juego.jsx';
import { BarraSuperior } from './components/BarraSuperior.jsx';
import { MenuCategoriaDetalle } from './components/MenuCategoriaDetalle.jsx';
import { MenuCategorias } from './components/MenuCategorias.jsx';
import { MenuCompeticion } from './components/MenuCompeticion.jsx';
import { MenuOlimpiada } from './components/MenuOlimpiada.jsx';
import { MenuPrincipal } from './components/MenuPrincipal.jsx';
import { PantallaTurno } from './components/PantallaTurno.jsx';
import { VistaPodio } from './components/VistaPodio.jsx';
import { VistaResultados } from './components/VistaResultados.jsx';
import { VistaUsuarios } from './components/VistaUsuarios.jsx';
import {
  borrarHistorialUsuario,
  cargarHistorial,
  cargarOlimpiadas,
  cargarUsuarios,
  guardarMarcaOlimpica,
  guardarResultado,
  guardarUsuarioActivoId,
  guardarUsuarios,
  obtenerUsuarioActivoId,
} from './utils/almacenamiento.js';
import { estaSilenciado, guardarSilencio } from './utils/sonido.js';

export default function App() {
  const [usuarios, setUsuarios] = useState(() => cargarUsuarios());
  const [usuarioActivoId, setUsuarioActivoIdState] = useState(() =>
    obtenerUsuarioActivoId(cargarUsuarios()),
  );
  const [historial, setHistorial] = useState(() => cargarHistorial());
  const [olimpiadas, setOlimpiadas] = useState(() => cargarOlimpiadas());
  const [silenciado, setSilenciado] = useState(() => estaSilenciado());

  const [vista, setVista] = useState('MENU_PRINCIPAL');
  const [categoriaActiva, setCategoriaActiva] = useState('busqueda');
  const [ultimoResultado, setUltimoResultado] = useState(null);
  const [numeroSesion, setNumeroSesion] = useState(0);

  // Estado para Competición (1 categoría, 1..N jugadores) y Olimpiada (todas las categorías, 1..N jugadores)
  const [evento, setEvento] = useState(null);

  const usuarioActivo =
    usuarios.find((u) => u.id === usuarioActivoId) || usuarios[0];

  const alternarSilencio = () => {
    const siguiente = !silenciado;
    setSilenciado(siguiente);
    guardarSilencio(siguiente);
  };

  const seleccionarUsuario = (id) => {
    setUsuarioActivoIdState(id);
    guardarUsuarioActivoId(id);
  };

  const crearUsuario = (nombre) => {
    const nuevoUsuario = {
      id: `usuario-${Date.now()}`,
      name: nombre,
      createdAt: new Date().toISOString(),
      configs: crearConfiguracionesPorDefecto(),
    };
    const actualizados = [...usuarios, nuevoUsuario];
    setUsuarios(actualizados);
    guardarUsuarios(actualizados);
    seleccionarUsuario(nuevoUsuario.id);
  };

  const eliminarUsuario = (id) => {
    if (usuarios.length <= 1) return;
    const actualizados = usuarios.filter((u) => u.id !== id);
    setUsuarios(actualizados);
    guardarUsuarios(actualizados);
    if (usuarioActivoId === id) {
      seleccionarUsuario(actualizados[0].id);
    }
  };

  const limpiarHistorialUsuario = (id) => {
    const actualizado = borrarHistorialUsuario(id);
    setHistorial(actualizado);
  };

  const actualizarConfigUsuario = (categoriaId, nuevaConfig) => {
    const actualizados = usuarios.map((u) =>
      u.id === usuarioActivo.id
        ? {
            ...u,
            configs: {
              ...u.configs,
              [categoriaId]: nuevaConfig,
            },
          }
        : u,
    );
    setUsuarios(actualizados);
    guardarUsuarios(actualizados);
    setVista('MENU_CATEGORIA_DETALLE');
  };

  // Finalización de Entrenamiento individual
  const terminarEntrenamiento = useCallback(
    (categoriaId, porcentaje, metricas) => {
      const resultado = {
        id: `res-${Date.now()}`,
        playerId: usuarioActivo.id,
        playerName: usuarioActivo.name,
        appId: categoriaId,
        mode: 'practica',
        date: new Date().toISOString(),
        scorePercent: porcentaje,
        metrics: metricas,
      };
      const actualizado = guardarResultado(resultado);
      setHistorial(actualizado);
      setUltimoResultado(resultado);
      setVista('RESULTADOS');
    },
    [usuarioActivo.id, usuarioActivo.name],
  );

  // Iniciar Competición de una categoría (1..N jugadores, nivel 1..10)
  const iniciarCompeticion = (nivel, participantes) => {
    const nuevoEvento = {
      esOlimpiada: false,
      nivel,
      pruebas: [categoriaActiva],
      participantes,
      indicePrueba: 0,
      indiceJugador: 0,
      resultados: [],
    };
    setEvento(nuevoEvento);
    setNumeroSesion((n) => n + 1);
    if (participantes.length === 1) {
      setVista('COMPETICION_JUEGO');
    } else {
      setVista('COMPETICION_TURNO');
    }
  };

  // Iniciar Olimpiada completa (todas las categorías, 1..N jugadores, nivel 1..10)
  const iniciarOlimpiada = (nivel, participantes) => {
    const pruebas = CATEGORIAS.map((c) => c.id);
    const nuevoEvento = {
      esOlimpiada: true,
      nivel,
      pruebas,
      participantes,
      indicePrueba: 0,
      indiceJugador: 0,
      resultados: [],
    };
    setEvento(nuevoEvento);
    setNumeroSesion((n) => n + 1);
    setVista('OLIMPIADA_TURNO');
  };

  // Avanza al siguiente turno o cierra Competición / Olimpiada
  const terminarTurnoEvento = useCallback(
    (porcentaje, metricas) => {
      if (!evento) return;

      const participanteActual = evento.participantes[evento.indiceJugador];
      const categoriaPrueba = evento.pruebas[evento.indicePrueba];

      const registro = {
        id: `res-${Date.now()}-${evento.indiceJugador}-${evento.indicePrueba}`,
        playerId: participanteActual.playerId || `invitado-${participanteActual.name}`,
        playerName: participanteActual.name,
        appId: categoriaPrueba,
        mode: 'competicion',
        competitionTier: `Nivel ${evento.nivel}`,
        date: new Date().toISOString(),
        scorePercent: porcentaje,
        metrics: metricas,
      };

      // Guardamos el resultado individual si es un usuario registrado (o en el historial general)
      if (participanteActual.playerId) {
        const histActualizado = guardarResultado(registro);
        setHistorial(histActualizado);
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

      // Si es Competición de 1 solo jugador, mostramos su VistaResultados clásica
      if (!evento.esOlimpiada && evento.participantes.length === 1) {
        setUltimoResultado(registro);
        setVista('RESULTADOS');
        return;
      }

      const haySiguienteJugador =
        evento.indiceJugador + 1 < evento.participantes.length;
      const haySiguientePrueba =
        evento.indicePrueba + 1 < evento.pruebas.length;

      if (haySiguienteJugador) {
        setEvento({
          ...evento,
          indiceJugador: evento.indiceJugador + 1,
          resultados: resultadosAcumulados,
        });
        setVista(evento.esOlimpiada ? 'OLIMPIADA_TURNO' : 'COMPETICION_TURNO');
        return;
      }

      if (haySiguientePrueba) {
        setEvento({
          ...evento,
          indicePrueba: evento.indicePrueba + 1,
          indiceJugador: 0,
          resultados: resultadosAcumulados,
        });
        setVista(evento.esOlimpiada ? 'OLIMPIADA_TURNO' : 'COMPETICION_TURNO');
        return;
      }

      // Fin completo del evento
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
        setOlimpiadas(listaOlimpica);
      }

      setEvento({
        ...evento,
        resultados: resultadosAcumulados,
      });
      setVista(evento.esOlimpiada ? 'OLIMPIADA_PODIO' : 'COMPETICION_PODIO');
    },
    [evento, olimpiadas],
  );

  const renderJuego = (categoriaId, config, modo, etiquetaNivel, alSalir, alTerminar) => {
    if (categoriaId === 'busqueda') {
      return (
        <BusquedaJuego
          key={`busqueda-${numeroSesion}`}
          config={config}
          modo={modo}
          nivelOlimpiada={etiquetaNivel}
          alSalir={alSalir}
          alTerminar={alTerminar}
        />
      );
    }
    if (categoriaId === 'seguimiento') {
      return (
        <SeguimientoJuego
          key={`seguimiento-${numeroSesion}`}
          config={config}
          modo={modo}
          nivelOlimpiada={etiquetaNivel}
          alSalir={alSalir}
          alTerminar={alTerminar}
        />
      );
    }
    if (categoriaId === 'campo_visual') {
      return (
        <CampoVisualJuego
          key={`campo-visual-${numeroSesion}`}
          config={config}
          modo={modo}
          nivelOlimpiada={etiquetaNivel}
          alSalir={alSalir}
          alTerminar={alTerminar}
        />
      );
    }
    if (categoriaId === 'flash' || categoriaId === 'flash_traidor') {
      return (
        <FlashJuego
          key={`${categoriaId}-${numeroSesion}`}
          config={config}
          modo={modo}
          nivelOlimpiada={etiquetaNivel}
          esTraidor={categoriaId === 'flash_traidor'}
          alSalir={alSalir}
          alTerminar={alTerminar}
        />
      );
    }
    if (categoriaId === 'vision_periferica') {
      return (
        <VisionPerifericaJuego
          key={`vision-periferica-${numeroSesion}`}
          config={config}
          modo={modo}
          nivelOlimpiada={etiquetaNivel}
          alSalir={alSalir}
          alTerminar={alTerminar}
        />
      );
    }
    if (categoriaId === 'vision_periferica_2') {
      return (
        <VisionPeriferica2Juego
          key={`vision-periferica-2-${numeroSesion}`}
          config={config}
          modo={modo}
          nivelOlimpiada={etiquetaNivel}
          alSalir={alSalir}
          alTerminar={alTerminar}
        />
      );
    }
    return (
      <ComparacionJuego
        key={`comparacion-${numeroSesion}`}
        config={config}
        modo={modo}
        nivelOlimpiada={etiquetaNivel}
        alSalir={alSalir}
        alTerminar={alTerminar}
      />
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      <BarraSuperior
        vistaActual={vista}
        silenciado={silenciado}
        alAlternarSilencio={alternarSilencio}
        alIrInicio={() => setVista('MENU_PRINCIPAL')}
        alIrCategorias={() => setVista('MENU_CATEGORIAS')}
        alIrOlimpiada={() => setVista('MENU_OLIMPIADA')}
        alIrUsuarios={() => setVista('USUARIOS')}
      />

      <div className="flex-1">
        {vista === 'MENU_PRINCIPAL' && (
          <MenuPrincipal
            usuarios={usuarios}
            usuarioActivo={usuarioActivo}
            historial={historial}
            alCambiarUsuario={seleccionarUsuario}
            alIrCategorias={() => setVista('MENU_CATEGORIAS')}
            alIrOlimpiada={() => setVista('MENU_OLIMPIADA')}
            alIrUsuarios={() => setVista('USUARIOS')}
          />
        )}

        {vista === 'MENU_CATEGORIAS' && (
          <MenuCategorias
            usuarioActivo={usuarioActivo}
            historial={historial}
            alVolverInicio={() => setVista('MENU_PRINCIPAL')}
            alElegirCategoria={(catId) => {
              setCategoriaActiva(catId);
              setVista('MENU_CATEGORIA_DETALLE');
            }}
          />
        )}

        {vista === 'MENU_CATEGORIA_DETALLE' && (
          <MenuCategoriaDetalle
            categoriaId={categoriaActiva}
            usuarioActivo={usuarioActivo}
            historial={historial}
            alVolverCategorias={() => setVista('MENU_CATEGORIAS')}
            alAbrirControles={() => setVista('CONTROLES')}
            alIniciarEntrenamiento={() => {
              setNumeroSesion((n) => n + 1);
              setVista('ENTRENAMIENTO');
            }}
            alIrCompeticion={() => setVista('MENU_COMPETICION')}
          />
        )}

        {vista === 'MENU_COMPETICION' && (
          <MenuCompeticion
            categoriaId={categoriaActiva}
            usuarios={usuarios}
            usuarioActivo={usuarioActivo}
            historial={historial}
            alVolver={() => setVista('MENU_CATEGORIA_DETALLE')}
            alIniciarCompeticion={iniciarCompeticion}
          />
        )}

        {vista === 'MENU_OLIMPIADA' && (
          <MenuOlimpiada
            usuarios={usuarios}
            usuarioActivo={usuarioActivo}
            clasificacionOlimpica={olimpiadas}
            alVolverInicio={() => setVista('MENU_PRINCIPAL')}
            alIniciarOlimpiada={iniciarOlimpiada}
          />
        )}

        {vista === 'USUARIOS' && (
          <VistaUsuarios
            usuarios={usuarios}
            usuarioActivoId={usuarioActivo.id}
            historial={historial}
            alVolver={() => setVista('MENU_PRINCIPAL')}
            alElegirUsuario={seleccionarUsuario}
            alCrearUsuario={crearUsuario}
            alEliminarUsuario={eliminarUsuario}
            alBorrarHistorialUsuario={limpiarHistorialUsuario}
          />
        )}

        {vista === 'CONTROLES' && categoriaActiva === 'busqueda' && (
          <BusquedaControles
            configInicial={usuarioActivo.configs.busqueda}
            alAceptar={(cfg) => actualizarConfigUsuario('busqueda', cfg)}
            alCancelar={() => setVista('MENU_CATEGORIA_DETALLE')}
          />
        )}

        {vista === 'CONTROLES' && categoriaActiva === 'seguimiento' && (
          <SeguimientoControles
            configInicial={usuarioActivo.configs.seguimiento}
            alAceptar={(cfg) => actualizarConfigUsuario('seguimiento', cfg)}
            alCancelar={() => setVista('MENU_CATEGORIA_DETALLE')}
          />
        )}

        {vista === 'CONTROLES' && categoriaActiva === 'comparacion' && (
          <ComparacionControles
            configInicial={usuarioActivo.configs.comparacion}
            alAceptar={(cfg) => actualizarConfigUsuario('comparacion', cfg)}
            alCancelar={() => setVista('MENU_CATEGORIA_DETALLE')}
          />
        )}

        {vista === 'CONTROLES' && categoriaActiva === 'campo_visual' && (
          <CampoVisualControles
            configInicial={usuarioActivo.configs.campo_visual}
            alAceptar={(cfg) => actualizarConfigUsuario('campo_visual', cfg)}
            alCancelar={() => setVista('MENU_CATEGORIA_DETALLE')}
          />
        )}

        {vista === 'CONTROLES' && categoriaActiva === 'flash' && (
          <FlashControles
            configInicial={usuarioActivo.configs.flash}
            alAceptar={(cfg) => actualizarConfigUsuario('flash', cfg)}
            alCancelar={() => setVista('MENU_CATEGORIA_DETALLE')}
          />
        )}

        {vista === 'CONTROLES' && categoriaActiva === 'flash_traidor' && (
          <FlashControles
            configInicial={usuarioActivo.configs.flash_traidor}
            esTraidor={true}
            alAceptar={(cfg) => actualizarConfigUsuario('flash_traidor', cfg)}
            alCancelar={() => setVista('MENU_CATEGORIA_DETALLE')}
          />
        )}

        {vista === 'CONTROLES' && categoriaActiva === 'vision_periferica' && (
          <VisionPerifericaControles
            configInicial={usuarioActivo.configs.vision_periferica}
            alAceptar={(cfg) => actualizarConfigUsuario('vision_periferica', cfg)}
            alCancelar={() => setVista('MENU_CATEGORIA_DETALLE')}
          />
        )}

        {vista === 'CONTROLES' && categoriaActiva === 'vision_periferica_2' && (
          <VisionPeriferica2Controles
            configInicial={usuarioActivo.configs.vision_periferica_2}
            alAceptar={(cfg) => actualizarConfigUsuario('vision_periferica_2', cfg)}
            alCancelar={() => setVista('MENU_CATEGORIA_DETALLE')}
          />
        )}

        {vista === 'ENTRENAMIENTO' &&
          renderJuego(
            categoriaActiva,
            usuarioActivo.configs[categoriaActiva],
            'practica',
            undefined,
            () => setVista('MENU_CATEGORIA_DETALLE'),
            (porcentaje, metricas) =>
              terminarEntrenamiento(categoriaActiva, porcentaje, metricas),
          )}

        {(vista === 'COMPETICION_TURNO' || vista === 'OLIMPIADA_TURNO') && evento && (
          <PantallaTurno
            tituloEvento={
              evento.esOlimpiada
                ? `Olimpiada · Nivel ${evento.nivel}`
                : `Competición · Nivel ${evento.nivel}`
            }
            nombreJugador={evento.participantes[evento.indiceJugador].name}
            indiceJugador={evento.indiceJugador}
            totalJugadores={evento.participantes.length}
            categoriaId={evento.pruebas[evento.indicePrueba]}
            indicePrueba={evento.indicePrueba}
            totalPruebas={evento.pruebas.length}
            nivelDificultad={evento.nivel}
            alComenzarTurno={() => {
              setNumeroSesion((n) => n + 1);
              setVista(evento.esOlimpiada ? 'OLIMPIADA_JUEGO' : 'COMPETICION_JUEGO');
            }}
            alCancelar={() =>
              setVista(evento.esOlimpiada ? 'MENU_OLIMPIADA' : 'MENU_COMPETICION')
            }
          />
        )}

        {(vista === 'COMPETICION_JUEGO' || vista === 'OLIMPIADA_JUEGO') &&
          evento &&
          renderJuego(
            evento.pruebas[evento.indicePrueba],
            obtenerInfoNivel(evento.pruebas[evento.indicePrueba], evento.nivel).config,
            'competicion',
            `Nivel ${evento.nivel}`,
            () => setVista(evento.esOlimpiada ? 'MENU_OLIMPIADA' : 'MENU_COMPETICION'),
            terminarTurnoEvento,
          )}

        {(vista === 'COMPETICION_PODIO' || vista === 'OLIMPIADA_PODIO') && evento && (
          <VistaPodio
            esOlimpiada={evento.esOlimpiada}
            categoriaId={evento.pruebas[0]}
            nivelDificultad={evento.nivel}
            resultadosEvento={evento.resultados}
            alRepetir={() => {
              if (evento.esOlimpiada) {
                iniciarOlimpiada(evento.nivel, evento.participantes);
              } else {
                iniciarCompeticion(evento.nivel, evento.participantes);
              }
            }}
            alVolverMenu={() =>
              setVista(evento.esOlimpiada ? 'MENU_OLIMPIADA' : 'MENU_COMPETICION')
            }
            alVolverInicio={() => setVista('MENU_PRINCIPAL')}
          />
        )}

        {vista === 'RESULTADOS' && ultimoResultado && (
          <VistaResultados
            resultado={ultimoResultado}
            alRepetir={() => {
              setNumeroSesion((n) => n + 1);
              setVista(
                ultimoResultado.mode === 'competicion'
                  ? 'COMPETICION_JUEGO'
                  : 'ENTRENAMIENTO',
              );
            }}
            alAbrirControles={() => setVista('CONTROLES')}
            alVolverCategoria={() => {
              setCategoriaActiva(ultimoResultado.appId);
              setVista(
                ultimoResultado.mode === 'competicion'
                  ? 'MENU_COMPETICION'
                  : 'MENU_CATEGORIA_DETALLE',
              );
            }}
            alVolverInicio={() => setVista('MENU_PRINCIPAL')}
          />
        )}
      </div>
    </div>
  );
}
