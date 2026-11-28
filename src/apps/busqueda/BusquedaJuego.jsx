import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { barajarCuadricula, calcularGeometriaBusqueda } from '../../utils/duras.js';
import { sonarAcierto, sonarFallo, sonarTerminado } from '../../utils/sonido.js';

export function BusquedaJuego({ config, modo, nivelOlimpiada, alSalir, alTerminar }) {
  const total = config.rango * config.rango;
  const [cuadricula, setCuadricula] = useState(() => barajarCuadricula(config.rango));
  const [sigPieza, setSigPieza] = useState(1);
  const [fallos, setFallos] = useState(0);
  const [tiempo, setTiempo] = useState(0);
  const [terminado, setTerminado] = useState(false);
  const [errorId, setErrorId] = useState(null);

  const fallosRef = useRef(0);
  const tiempoRef = useRef(0);
  const finTimerRef = useRef(null);

  const reiniciar = useCallback(() => {
    if (finTimerRef.current !== null) {
      window.clearTimeout(finTimerRef.current);
      finTimerRef.current = null;
    }
    setCuadricula(barajarCuadricula(config.rango));
    setSigPieza(1);
    setFallos(0);
    setTiempo(0);
    setTerminado(false);
    setErrorId(null);
    fallosRef.current = 0;
    tiempoRef.current = 0;
  }, [config.rango]);

  useEffect(() => {
    reiniciar();
  }, [reiniciar]);

  useEffect(() => {
    if (terminado) return;
    const reloj = window.setInterval(() => {
      tiempoRef.current += 1;
      setTiempo(tiempoRef.current);
    }, 1000);
    return () => window.clearInterval(reloj);
  }, [terminado]);

  useEffect(() => {
    return () => {
      if (finTimerRef.current !== null) {
        window.clearTimeout(finTimerRef.current);
      }
    };
  }, []);

  const pulsarCelda = (numero) => {
    if (terminado) return;

    if (numero === sigPieza) {
      if (numero === total) {
        sonarTerminado();
        setTerminado(true);
        const segundosSeguros = Math.max(1, tiempoRef.current);
        const bruto = Math.trunc(100 * ((1.1 * total - fallosRef.current) / segundosSeguros));
        const porcentaje = Math.max(0, Math.min(bruto, 100));

        finTimerRef.current = window.setTimeout(() => {
          alTerminar(porcentaje, {
            totalMuestras: total,
            segundos: tiempoRef.current,
            fallos: fallosRef.current,
            rango: config.rango,
          });
        }, 700);
      } else {
        sonarAcierto();
        setSigPieza((prev) => prev + 1);
      }
    } else {
      sonarFallo();
      fallosRef.current += 1;
      setFallos(fallosRef.current);
      setErrorId(numero);
      window.setTimeout(() => {
        setErrorId((actual) => (actual === numero ? null : actual));
      }, 240);
    }
  };

  // Tamaño de celda y separación proporcionales al tamaño de fuente elegido
  const { tamanoCelda, separacionCeldas } = calcularGeometriaBusqueda(config.tamanoFuente);

  return (
    <main className="max-w-5xl mx-auto px-6 py-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={alSalir}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Salir</span>
          </button>
          <span className="text-sm font-semibold text-stone-900">
            Búsqueda {config.rango}×{config.rango}
            {modo === 'competicion' && nivelOlimpiada ? ` · ${nivelOlimpiada}` : ''}
          </span>
        </div>

        <div className="flex items-center gap-6 font-mono-tabular text-sm">
          {config.mostrarSiguiente && (
            <div>
              <span className="text-stone-500">Siguiente: </span>
              <span className="font-bold text-amber-800 text-base">
                {terminado ? 'Completado' : sigPieza}
              </span>
            </div>
          )}
          <div>
            <span className="text-stone-500">Tiempo: </span>
            <span className="font-bold text-stone-900">{tiempo} s</span>
          </div>
          <div>
            <span className="text-stone-500">Errores: </span>
            <span className="font-bold text-red-700">{fallos}</span>
          </div>
          <button
            type="button"
            onClick={reiniciar}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-stone-800 text-xs font-semibold hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reiniciar</span>
          </button>
        </div>
      </div>

      {/* Cuadrícula sin deslizador, con celdas y separación proporcionales a tamanoFuente */}
      <section className="paper-board border border-stone-200 rounded-2xl p-4 sm:p-6 flex items-center justify-center min-h-[480px] overflow-auto">
        <div
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${config.rango}, ${tamanoCelda}px)`,
            gap: `${separacionCeldas}px`,
          }}
        >
          {cuadricula.map((numero) => {
            const yaEncontrada = numero < sigPieza || terminado;
            const enError = errorId === numero;

            return (
              <button
                key={numero}
                type="button"
                onClick={() => pulsarCelda(numero)}
                style={{
                  width: `${tamanoCelda}px`,
                  height: `${tamanoCelda}px`,
                  fontSize: `${config.tamanoFuente}px`,
                }}
                className={`flex items-center justify-center rounded-md border font-mono-tabular font-bold select-none leading-none transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                  enError
                    ? 'bg-red-100 border-red-500 text-red-800'
                    : config.ocultarPulsadas && yaEncontrada
                    ? 'bg-stone-100/70 border-stone-200 text-stone-300'
                    : 'bg-white border-stone-300 text-stone-900 hover:bg-amber-100 hover:border-amber-500 active:scale-95'
                }`}
              >
                {numero}
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
