import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Play, Zap } from 'lucide-react';
import {
  ajustarAnchoDivisible,
  formaantiobjetivo,
  formaobjetivo,
  turnosmuestra,
} from '../../utils/duras.js';
import { sonarAcierto, sonarFallo, sonarSepaso, sonarTerminado } from '../../utils/sonido.js';

export function SeguimientoJuego({ config, modo, nivelOlimpiada, alSalir, alTerminar }) {
  const ancho = ajustarAnchoDivisible(config.anchopizarra, config.tamanofijacion);
  const totalLetras = ancho * config.altopizarra;

  const [iniciado, setIniciado] = useState(false);
  const [turnoVisible, setTurnoVisible] = useState(0);
  const [muestraVisible, setMuestraVisible] = useState(() =>
    formaobjetivo(config.tamanofijacion),
  );
  const [cuentaVisible, setCuentaVisible] = useState(0);
  const [aviso, setAviso] = useState(null);

  const objetivoRef = useRef(muestraVisible);
  const turnosAntiRef = useRef(
    turnosmuestra(
      config.fijacionesportest,
      config.proporcionmuestras,
      config.intervalorespuesta,
    ),
  );
  const sigAntiRef = useRef(0);
  const cuentaTurnosRef = useRef(0);
  const turnoRef = useRef(0);
  const multaenRef = useRef([]);
  const aciertosRef = useRef(0);
  const fallosRef = useRef(0);
  const pasadasRef = useRef(0);
  const terminadoRef = useRef(false);

  const mostrarAviso = useCallback((tipo) => {
    setAviso(tipo);
    window.setTimeout(() => {
      setAviso((actual) => (actual === tipo ? null : actual));
    }, 260);
  }, []);

  const manejarAccionUsuario = useCallback(() => {
    if (terminadoRef.current) return;

    if (!iniciado) {
      setIniciado(true);
      return;
    }

    if (cuentaTurnosRef.current > 1) {
      if (multaenRef.current.length > 0) {
        sonarAcierto();
        multaenRef.current.shift();
        aciertosRef.current += 1;
        mostrarAviso('acierto');
      } else {
        sonarFallo();
        fallosRef.current += 1;
        mostrarAviso('fallo');
      }
    }
  }, [iniciado, mostrarAviso]);

  useEffect(() => {
    const ignoradas = new Set(['Tab', 'Escape', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock']);
    const alPulsarTecla = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (ignoradas.has(e.key)) return;
      if (
        e.target instanceof HTMLElement &&
        e.target.closest('button[data-salir="true"]') &&
        (e.key === 'Enter' || e.key === ' ')
      ) {
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') e.preventDefault();
      manejarAccionUsuario();
    };
    window.addEventListener('keydown', alPulsarTecla);
    return () => window.removeEventListener('keydown', alPulsarTecla);
  }, [manejarAccionUsuario]);

  useEffect(() => {
    if (!iniciado) return;

    const ms = Math.max(50, Math.round(1000 / Math.max(0.25, config.fijacionesporsegundo)));

    const intervalo = window.setInterval(() => {
      if (terminadoRef.current) return;

      const cuentaActual = cuentaTurnosRef.current;

      if (multaenRef.current.length > 0 && cuentaActual === multaenRef.current[0]) {
        sonarSepaso();
        pasadasRef.current += 1;
        multaenRef.current.shift();
        mostrarAviso('sepaso');
      }

      if (cuentaActual >= config.fijacionesportest) {
        terminadoRef.current = true;
        window.clearInterval(intervalo);
        sonarTerminado();
        const totalMuestras = aciertosRef.current + pasadasRef.current;
        const porcentaje =
          totalMuestras > 0
            ? Math.trunc((100 * (aciertosRef.current - fallosRef.current)) / totalMuestras)
            : 100;

        alTerminar(porcentaje, {
          totalMuestras,
          aciertos: aciertosRef.current,
          pasadas: pasadasRef.current,
          fallos: fallosRef.current,
        });
        return;
      }

      if (turnosAntiRef.current[sigAntiRef.current] === cuentaActual) {
        const anti = formaantiobjetivo(objetivoRef.current);
        setMuestraVisible(anti);
        multaenRef.current.push(cuentaActual + config.intervalorespuesta + 1);
        sigAntiRef.current += 1;
      } else {
        setMuestraVisible(objetivoRef.current);
      }

      const siguienteTurno = turnoRef.current + config.tamanofijacion;
      const turnoEnvuelto = siguienteTurno >= totalLetras ? 0 : siguienteTurno;
      setTurnoVisible(turnoRef.current);
      turnoRef.current = turnoEnvuelto;

      cuentaTurnosRef.current += 1;
      setCuentaVisible(cuentaTurnosRef.current);
    }, ms);

    return () => window.clearInterval(intervalo);
  }, [
    iniciado,
    config.fijacionesporsegundo,
    config.fijacionesportest,
    config.intervalorespuesta,
    config.tamanofijacion,
    totalLetras,
    alTerminar,
    mostrarAviso,
  ]);

  const celdas = Array.from({ length: totalLetras }, (_, idx) => {
    if (idx >= turnoVisible && idx < turnoVisible + config.tamanofijacion) {
      return muestraVisible[idx - turnoVisible] ?? '-';
    }
    return '-';
  });

  return (
    <main className="max-w-6xl mx-auto px-6 py-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            data-salir="true"
            onClick={alSalir}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Salir</span>
          </button>
          <span className="text-sm font-semibold text-stone-900">
            Seguimiento {ancho}×{config.altopizarra} (
            {Math.floor(ancho / Math.max(1, config.tamanofijacion))} fij./renglón)
            {modo === 'competicion' && nivelOlimpiada ? ` · ${nivelOlimpiada}` : ''}
          </span>
        </div>

        <div className="flex items-center gap-5 font-mono-tabular text-sm">
          <div>
            <span className="text-stone-500">Fijación: </span>
            <span className="font-bold text-stone-900">
              {cuentaVisible}/{config.fijacionesportest}
            </span>
          </div>
          {aviso && (
            <span
              className={`font-semibold text-xs ${
                aviso === 'acierto'
                  ? 'text-emerald-700'
                  : aviso === 'fallo'
                  ? 'text-red-700'
                  : 'text-amber-700'
              }`}
            >
              {aviso === 'acierto' ? 'Acierto' : aviso === 'fallo' ? 'Fallo' : 'Se pasó'}
            </span>
          )}
        </div>
      </div>

      <section
        onClick={manejarAccionUsuario}
        className={`paper-board border rounded-2xl px-6 py-8 sm:px-10 min-h-[440px] flex flex-col items-center justify-center gap-6 overflow-auto transition-colors cursor-pointer select-none ${
          aviso === 'acierto'
            ? 'border-emerald-500'
            : aviso === 'fallo'
            ? 'border-red-500'
            : aviso === 'sepaso'
            ? 'border-amber-500'
            : 'border-stone-200'
        }`}
      >
        <div
          className="grid font-mono-tabular font-bold text-stone-900"
          style={{
            gridTemplateColumns: `repeat(${ancho}, ${config.separletras}px)`,
          }}
        >
          {celdas.map((ch, idx) => {
            const activo = idx >= turnoVisible && idx < turnoVisible + config.tamanofijacion;
            return (
              <span
                key={idx}
                className={`flex items-center justify-center ${
                  activo ? 'text-stone-950' : 'text-stone-400'
                }`}
                style={{
                  width: `${config.separletras}px`,
                  height: `${config.altorenglon}px`,
                  fontSize: `${config.ancholetra}px`,
                  lineHeight: 1,
                }}
              >
                {ch === ' ' ? '\u00a0' : ch}
              </span>
            );
          })}
        </div>
      </section>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {!iniciado ? (
          <>
            <p className="text-sm text-stone-600">
              Memoriza las cifras iniciales en pantalla. Pulsa cualquier tecla o el botón para
              comenzar el movimiento.
            </p>
            <button
              type="button"
              onClick={manejarAccionUsuario}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Comenzar recorrido</span>
            </button>
          </>
        ) : (
          <>
            <p className="text-sm text-stone-600">
              Pulsa cualquier tecla o toca el botón cuando veas un cambio en la secuencia.
            </p>
            <button
              type="button"
              onClick={manejarAccionUsuario}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-700 text-white text-sm font-bold hover:bg-amber-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span>¡Diferencia detectada!</span>
            </button>
          </>
        )}
      </div>
    </main>
  );
}
