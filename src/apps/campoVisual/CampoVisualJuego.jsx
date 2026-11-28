import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Play, Zap } from 'lucide-react';
import { generarMuestraCampoVisual, turnosmuestra } from '../../utils/duras.js';
import { sonarAcierto, sonarFallo, sonarSepaso, sonarTerminado } from '../../utils/sonido.js';
import { calcularCajaCampoVisual, obtenerEstructuraCampoVisual } from './geometria.js';

export function CampoVisualJuego({ config, modo, nivelOlimpiada, alSalir, alTerminar }) {
  const estructura = obtenerEstructuraCampoVisual(config.estructura);
  const totalCeldas = estructura.celdas.length;

  const [iniciado, setIniciado] = useState(false);
  // Antes de comenzar, todas las celdas muestran un 1
  const [valores, setValores] = useState(() => Array(totalCeldas).fill(1));
  const [cuentaVisible, setCuentaVisible] = useState(0);
  const [aviso, setAviso] = useState(null);

  const valoresRef = useRef(valores);
  valoresRef.current = valores;

  const turnosAntiRef = useRef(
    turnosmuestra(
      config.fijacionesportest,
      config.proporcionmuestras,
      config.intervalorespuesta,
    ),
  );
  const sigAntiRef = useRef(0);
  const cuentaTurnosRef = useRef(0);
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

    const ms = Math.max(80, Math.round(1000 / Math.max(0.2, config.fijacionesporsegundo)));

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
          celdas: totalCeldas,
        });
        return;
      }

      const esAnti = turnosAntiRef.current[sigAntiRef.current] === cuentaActual;
      const nuevaMuestra = generarMuestraCampoVisual(
        totalCeldas,
        esAnti,
        valoresRef.current,
      );
      setValores(nuevaMuestra);

      if (esAnti) {
        multaenRef.current.push(cuentaActual + config.intervalorespuesta + 1);
        sigAntiRef.current += 1;
      }

      cuentaTurnosRef.current += 1;
      setCuentaVisible(cuentaTurnosRef.current);
    }, ms);

    return () => window.clearInterval(intervalo);
  }, [
    iniciado,
    totalCeldas,
    config.fijacionesporsegundo,
    config.fijacionesportest,
    config.intervalorespuesta,
    alTerminar,
    mostrarAviso,
  ]);

  const caja = calcularCajaCampoVisual(
    estructura.celdas,
    config.tamanoFuente,
    config.separacionCeldas,
  );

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
            Campo Visual · {totalCeldas} celdas (suma {totalCeldas})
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
        className={`paper-board border rounded-2xl p-6 min-h-[440px] flex items-center justify-center overflow-auto transition-colors cursor-pointer select-none ${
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
          className="relative font-mono-tabular font-bold text-stone-900 shrink-0"
          style={{ width: `${caja.anchoTotal}px`, height: `${caja.altoTotal}px` }}
        >
          {caja.posiciones.map((pos, idx) => (
            <div
              key={idx}
              className="absolute flex items-center justify-center bg-white border border-stone-400 rounded-sm leading-none"
              style={{
                left: `${pos.left}px`,
                top: `${pos.top}px`,
                width: `${caja.tamanoCelda}px`,
                height: `${caja.tamanoCelda}px`,
                fontSize: `${config.tamanoFuente}px`,
              }}
            >
              {valores[idx] ?? 0}
            </div>
          ))}
          {estructura.id === 7 && (
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-stone-400 text-xl font-semibold"
            >
              +
            </span>
          )}
        </div>
      </section>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {!iniciado ? (
          <>
            <p className="text-sm text-stone-600">
              Fija la vista en el centro. Todas las celdas empiezan en 1 (suma objetivo{' '}
              <strong>{totalCeldas}</strong>). Pulsa cualquier tecla o el botón para comenzar.
            </p>
            <button
              type="button"
              onClick={manejarAccionUsuario}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Comenzar campo visual</span>
            </button>
          </>
        ) : (
          <>
            <p className="text-sm text-stone-600">
              Pulsa cualquier tecla o toca el botón cuando la suma total sea distinta de{' '}
              <strong>{totalCeldas}</strong>.
            </p>
            <button
              type="button"
              onClick={manejarAccionUsuario}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-700 text-white text-sm font-bold hover:bg-amber-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span>¡Suma distinta!</span>
            </button>
          </>
        )}
      </div>
    </main>
  );
}
