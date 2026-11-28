import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, Play, Zap } from 'lucide-react';
import { generarColoresVisionPeriferica, turnosmuestra } from '../../utils/duras.js';
import { sonarAcierto, sonarFallo, sonarSepaso, sonarTerminado } from '../../utils/sonido.js';

export function VisionPerifericaJuego({ config, modo, nivelOlimpiada, alSalir, alTerminar }) {
  const [iniciado, setIniciado] = useState(false);
  const [destelloVisible, setDestelloVisible] = useState(false);
  const [colores, setColores] = useState([]);
  const [cuentaVisible, setCuentaVisible] = useState(0);
  const [aviso, setAviso] = useState(null);
  const [dimensiones, setDimensiones] = useState({ ancho: 800, alto: 460 });

  const tableroRef = useRef(null);

  useLayoutEffect(() => {
    const el = tableroRef.current;
    if (!el) return;
    const medir = () => {
      const rect = el.getBoundingClientRect();
      setDimensiones({ ancho: rect.width, alto: rect.height });
    };
    medir();
    const observer = new ResizeObserver(medir);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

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
  const flashTimerRef = useRef(null);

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

    const ms = Math.max(150, Math.round(1000 / Math.max(0.25, config.fijacionesporsegundo)));
    const duracionFlash = Math.max(40, Math.min(config.tiempoExposicion, ms - 70));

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
        if (flashTimerRef.current !== null) {
          window.clearTimeout(flashTimerRef.current);
        }
        setDestelloVisible(false);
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

      const esAnti = turnosAntiRef.current[sigAntiRef.current] === cuentaActual;
      const { colores: nuevosColores } = generarColoresVisionPeriferica(
        esAnti,
        config.diferenciaColor,
      );

      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
      setColores(nuevosColores);
      setDestelloVisible(true);
      flashTimerRef.current = window.setTimeout(() => {
        setDestelloVisible(false);
      }, duracionFlash);

      if (esAnti) {
        multaenRef.current.push(cuentaActual + config.intervalorespuesta + 1);
        sigAntiRef.current += 1;
      }

      cuentaTurnosRef.current += 1;
      setCuentaVisible(cuentaTurnosRef.current);
    }, ms);

    return () => {
      window.clearInterval(intervalo);
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, [
    iniciado,
    config.diferenciaColor,
    config.tiempoExposicion,
    config.fijacionesporsegundo,
    config.fijacionesportest,
    config.intervalorespuesta,
    alTerminar,
    mostrarAviso,
  ]);

  const tam = config.tamanoCirculo;
  const distanciaPct = config.distanciaCirculos ?? 100;
  const radioMax = Math.max(
    tam + 6,
    Math.floor(Math.min(dimensiones.ancho, dimensiones.alto) / 2 - tam / 2 - 2),
  );
  const radio = Math.min(
    radioMax,
    Math.max(tam + 8, Math.round((radioMax * distanciaPct) / 100)),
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
            Visión periférica · Flash {config.tiempoExposicion} ms · Distancia {distanciaPct}%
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

      {/* Pizarra completamente en blanco con cruz central y los 5 círculos equidistantes en cada flash */}
      <section
        ref={tableroRef}
        onClick={manejarAccionUsuario}
        className={`relative bg-white border rounded-2xl min-h-[460px] overflow-hidden transition-colors cursor-pointer select-none ${
          aviso === 'acierto'
            ? 'border-emerald-500'
            : aviso === 'fallo'
            ? 'border-red-500'
            : aviso === 'sepaso'
            ? 'border-amber-500'
            : 'border-stone-200'
        }`}
      >
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-4xl font-light text-stone-400 pointer-events-none"
        >
          +
        </span>

        {destelloVisible && (
          <>
            {/* Centro sobre la cruz */}
            <span
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ width: `${tam}px`, height: `${tam}px`, backgroundColor: colores[0] }}
            />
            {/* Arriba a radio px del centro */}
            <span
              className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                top: `calc(50% - ${radio}px)`,
                width: `${tam}px`,
                height: `${tam}px`,
                backgroundColor: colores[1],
              }}
            />
            {/* Abajo a radio px del centro */}
            <span
              className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                top: `calc(50% + ${radio}px)`,
                width: `${tam}px`,
                height: `${tam}px`,
                backgroundColor: colores[2],
              }}
            />
            {/* Izquierda a radio px del centro (equidistante a los verticales) */}
            <span
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                left: `calc(50% - ${radio}px)`,
                width: `${tam}px`,
                height: `${tam}px`,
                backgroundColor: colores[3],
              }}
            />
            {/* Derecha a radio px del centro (equidistante a los verticales) */}
            <span
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                left: `calc(50% + ${radio}px)`,
                width: `${tam}px`,
                height: `${tam}px`,
                backgroundColor: colores[4],
              }}
            />
          </>
        )}
      </section>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {!iniciado ? (
          <>
            <p className="text-sm text-stone-600">
              Fija la vista en la cruz central. En cada destello aparecerán 5 círculos (centro y
              cuatro límites). Pulsa cualquier tecla o el botón para comenzar.
            </p>
            <button
              type="button"
              onClick={manejarAccionUsuario}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Comenzar visión periférica</span>
            </button>
          </>
        ) : (
          <>
            <p className="text-sm text-stone-600">
              Pulsa cualquier tecla o toca el botón cuando alguno de los círculos tenga un color
              distinto.
            </p>
            <button
              type="button"
              onClick={manejarAccionUsuario}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-700 text-white text-sm font-bold hover:bg-amber-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span>¡Color diferente!</span>
            </button>
          </>
        )}
      </div>
    </main>
  );
}
