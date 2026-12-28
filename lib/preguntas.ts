// Lee content/preguntas.csv durante el build (output: "export").
// Para sumar una pregunta: agregá una fila al CSV y el MP3 recortado en
// public/audio/preguntas/. Si el clip todavía no existe, dejá vacías las
// columnas clip y duracion: la tarjeta se muestra como "Audio próximamente".
import fs from "node:fs";
import path from "node:path";
import { episodes } from "@/lib/data";

export interface Pregunta {
  episodio: number;
  tema: string;
  etiqueta: string;
  pregunta: string;
  invitado: string;
  cargo: string;
  resumen: string;
  ciudad: string;
  /** Ruta pública del MP3, o "" si todavía no hay clip. */
  clip: string;
  /** Duración del clip en segundos (0 si no hay clip). */
  duracion: number;
  destacada: boolean;
  tituloEpisodio: string;
  spotifyUrl: string;
  appleUrl: string;
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((v) => v !== "")) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((v) => v !== "")) rows.push(row);
  return rows;
}

export function getPreguntas(): Pregunta[] {
  const file = path.join(process.cwd(), "content", "preguntas.csv");
  const [header, ...rows] = parseCsv(fs.readFileSync(file, "utf-8"));
  const col = (name: string) => header.indexOf(name);
  return rows.map((r) => {
    const get = (name: string) => (r[col(name)] ?? "").trim();
    const episodio = Number(get("episodio"));
    const ep = episodes.find((e) => e.id === episodio);
    const clip = get("clip");
    return {
      episodio,
      tema: get("tema"),
      etiqueta: get("etiqueta") || get("tema"),
      pregunta: get("pregunta"),
      invitado: get("invitado"),
      cargo: get("cargo"),
      resumen: get("resumen"),
      ciudad: get("ciudad"),
      clip: clip ? `/audio/preguntas/${clip}` : "",
      duracion: Number(get("duracion")) || 0,
      destacada: get("destacada").toUpperCase() === "TRUE",
      tituloEpisodio: ep?.title ?? "",
      spotifyUrl: ep?.spotifyUrl ?? "",
      appleUrl: ep?.appleUrl ?? "",
    };
  });
}
