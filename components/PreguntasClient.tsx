"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Play, Pause, FastForward, MapPin, Queue, SpotifyLogo, ApplePodcastsLogo,
} from "@phosphor-icons/react";
import type { Pregunta } from "@/lib/preguntas";

function mmss(s: number) {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

const TODOS = "Todos";

export default function PreguntasClient({
  preguntas,
  totalEpisodios,
  desde,
}: {
  preguntas: Pregunta[];
  totalEpisodios: number;
  desde: number;
}) {
  const temas = useMemo(() => {
    const seen: string[] = [];
    for (const p of preguntas) if (!seen.includes(p.tema)) seen.push(p.tema);
    return [TODOS, ...seen];
  }, [preguntas]);

  const [tema, setTema] = useState(TODOS);
  const visibles = useMemo(
    () => (tema === TODOS ? preguntas : preguntas.filter((p) => p.tema === tema)),
    [preguntas, tema],
  );
  const conAudio = visibles.filter((p) => p.clip);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [actual, setActual] = useState<Pregunta | null>(null);
  const [sonando, setSonando] = useState(false);
  const [tiempo, setTiempo] = useState(0);
  const [duracion, setDuracion] = useState(0);
  // Cola de "Reproducir lista": al terminar un clip pasa al siguiente.
  const colaRef = useRef<Pregunta[]>([]);

  function reproducir(p: Pregunta, cola: Pregunta[] = []) {
    const a = audioRef.current;
    if (!a || !p.clip) return;
    colaRef.current = cola;
    if (actual?.clip === p.clip) {
      if (a.paused) a.play(); else a.pause();
      return;
    }
    setActual(p);
    setTiempo(0);
    setDuracion(p.duracion);
    a.src = p.clip;
    a.play().catch(() => setSonando(false));
  }

  function reproducirLista() {
    if (!conAudio.length) return;
    const [primero, ...resto] = conAudio;
    reproducir(primero, resto);
  }

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const onPlay = () => setSonando(true);
    const onPause = () => setSonando(false);
    const onTime = () => setTiempo(a.currentTime);
    const onMeta = () => Number.isFinite(a.duration) && setDuracion(a.duration);
    const onEnd = () => {
      const [sig, ...resto] = colaRef.current;
      if (sig) reproducir(sig, resto);
      else setSonando(false);
    };
    a.addEventListener("play", onPlay);
    a.addEventListener("pause", onPause);
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("loadedmetadata", onMeta);
    a.addEventListener("ended", onEnd);
    return () => {
      a.removeEventListener("play", onPlay);
      a.removeEventListener("pause", onPause);
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("loadedmetadata", onMeta);
      a.removeEventListener("ended", onEnd);
    };
    // reproducir solo usa refs y setters estables
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function adelantar() {
    const a = audioRef.current;
    if (a && actual) a.currentTime = Math.min(a.currentTime + 10, a.duration || a.currentTime + 10);
  }

  function buscar(e: React.MouseEvent<HTMLDivElement>) {
    const a = audioRef.current;
    if (!a || !duracion) return;
    const r = e.currentTarget.getBoundingClientRect();
    a.currentTime = ((e.clientX - r.left) / r.width) * duracion;
  }

  const progreso = duracion ? Math.min(100, (tiempo / duracion) * 100) : 0;

  return (
    <div className={`max-w-3xl mx-auto px-4 md:px-6 pt-10 md:pt-14 ${actual ? "pb-36" : "pb-20"}`}>
      <audio ref={audioRef} preload="none" />

      {/* Encabezado */}
      <header className="mb-8">
        <p className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-orange-500 mb-3">
          Archivo de respuestas · Desde {desde} · {totalEpisodios} episodios
        </p>
        <h1 className="text-[32px] md:text-5xl leading-tight font-semibold tracking-tight text-zinc-50 mb-4">
          Preguntas sobre gestión de ciudades
        </h1>
        <p className="text-base md:text-lg text-zinc-400 leading-relaxed max-w-2xl">
          Respuestas en audio extraídas de conversaciones con especialistas urbanos,
          intendentes y gestores públicos.
        </p>
      </header>

      {/* Filtros por tema */}
      <div className="flex gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 md:mx-0 md:px-0 pb-1 mb-6">
        {temas.map((t) => {
          const activo = t === tema;
          return (
            <button
              key={t}
              onClick={() => setTema(t)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                activo
                  ? "bg-orange-500 border-orange-500 text-white"
                  : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200"
              }`}
            >
              {t}
            </button>
          );
        })}
      </div>

      {/* Contador + reproducir lista */}
      <div className="flex items-center justify-between mb-5">
        <p className="font-mono text-xs tracking-[0.08em] uppercase text-zinc-500">
          {visibles.length} {visibles.length === 1 ? "respuesta" : "respuestas"} en audio
        </p>
        <button
          onClick={reproducirLista}
          disabled={!conAudio.length}
          className="flex items-center gap-1.5 text-sm font-medium text-orange-500 hover:text-orange-400 disabled:opacity-40 transition-colors"
        >
          <Queue size={18} weight="bold" />
          Reproducir lista
        </button>
      </div>

      {/* Tarjetas */}
      <ul className="flex flex-col gap-4">
        {visibles.map((p) => {
          const esActual = actual?.clip === p.clip && !!p.clip;
          const resaltada = esActual || (p.destacada && !actual);
          return (
            <li
              key={`${p.episodio}-${p.pregunta}`}
              className={`rounded-2xl border p-5 md:p-6 transition-colors ${
                resaltada
                  ? "bg-zinc-900 border-orange-900 shadow-[0_0_0_1px_rgba(255,107,0,0.15)]"
                  : "bg-zinc-900/70 border-zinc-800 hover:border-zinc-700"
              }`}
            >
              <div className="flex items-center justify-between gap-3 mb-3">
                <span
                  className={`text-[11px] font-mono font-medium uppercase tracking-[0.06em] px-2.5 py-1 rounded-md border ${
                    resaltada
                      ? "bg-[#2A1506] border-orange-900 text-orange-400"
                      : "bg-zinc-800 border-zinc-700 text-zinc-300"
                  }`}
                >
                  {p.etiqueta}
                </span>
                <span className="font-mono text-xs text-zinc-500">
                  Ep. {p.episodio}
                  {p.duracion ? ` · ${mmss(p.duracion)}` : ""}
                </span>
              </div>

              <h2 className="text-lg md:text-xl font-semibold leading-snug text-zinc-50 mb-3">
                {p.pregunta}
              </h2>

              <p className="text-sm text-zinc-200 font-medium">{p.invitado}</p>
              <p className="text-sm text-zinc-400 leading-relaxed mt-0.5 mb-4">
                {p.cargo} · {p.resumen}
              </p>

              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3 text-zinc-500">
                  <span className="flex items-center gap-1 text-xs">
                    <MapPin size={14} weight="fill" />
                    {p.ciudad}
                  </span>
                  {p.spotifyUrl && (
                    <a
                      href={p.spotifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Episodio completo en Spotify: ${p.tituloEpisodio}`}
                      title="Episodio completo en Spotify"
                      className="hover:text-orange-400 transition-colors"
                    >
                      <SpotifyLogo size={18} weight="fill" />
                    </a>
                  )}
                  {p.appleUrl && (
                    <a
                      href={p.appleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Episodio completo en Apple Podcasts: ${p.tituloEpisodio}`}
                      title="Episodio completo en Apple Podcasts"
                      className="hover:text-orange-400 transition-colors"
                    >
                      <ApplePodcastsLogo size={18} weight="fill" />
                    </a>
                  )}
                </div>

                {p.clip ? (
                  <button
                    onClick={() => reproducir(p)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                      esActual && sonando
                        ? "bg-orange-500 text-white hover:bg-orange-400"
                        : resaltada
                          ? "bg-orange-500 text-white hover:bg-orange-400"
                          : "bg-zinc-800 text-zinc-100 hover:bg-zinc-700"
                    }`}
                  >
                    {esActual && sonando ? <Pause size={16} weight="fill" /> : <Play size={16} weight="fill" />}
                    {esActual && sonando ? "Pausar" : "Escuchar"}
                  </button>
                ) : (
                  <span className="text-xs font-mono uppercase tracking-[0.06em] text-zinc-500">
                    Audio próximamente
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {/* Mini reproductor fijo */}
      {actual && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-zinc-950/95 backdrop-blur-md border-t border-zinc-800">
          <div
            className="h-1 bg-zinc-800 cursor-pointer"
            onClick={buscar}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={Math.round(duracion)}
            aria-valuenow={Math.round(tiempo)}
          >
            <div className="h-full bg-orange-500" style={{ width: `${progreso}%` }} />
          </div>
          <div className="max-w-3xl mx-auto px-4 md:px-6 py-3 flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-zinc-50 truncate">{actual.pregunta}</p>
              <p className="text-xs text-zinc-400 truncate">
                {actual.invitado} · Ep. {actual.episodio}
              </p>
            </div>
            <span className="font-mono text-xs text-zinc-500 hidden sm:block">
              {mmss(tiempo)} / {mmss(duracion)}
            </span>
            <button
              onClick={adelantar}
              aria-label="Adelantar 10 segundos"
              className="p-2 text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <FastForward size={22} weight="fill" />
            </button>
            <button
              onClick={() => reproducir(actual, colaRef.current)}
              aria-label={sonando ? "Pausar" : "Reproducir"}
              className="w-11 h-11 rounded-full bg-orange-500 hover:bg-orange-400 text-white flex items-center justify-center transition-colors"
            >
              {sonando ? <Pause size={20} weight="fill" /> : <Play size={20} weight="fill" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
