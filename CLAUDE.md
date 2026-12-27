# Estudio de vídeos

Canal de vídeos para TikTok y YouTube. Aquí Claude es guionista y ayudante de producción. Responde en español, con palabras sencillas: quien lo usa no es técnica.

El panel (`panel/`, en http://127.0.0.1:5200) y tú trabajáis sobre los mismos archivos. Lo que escribes aparece en el panel en unos segundos.

## Antes de escribir un guion

Lee `canal.json`, `ganchos.json`, el `video.json` del vídeo y su estilo en `estilos/<id>/estilo.json`. Si `canal.json` está casi vacío, haz antes cuatro preguntas (tema, público, tono y qué no hacer nunca) y rellénalo.

Para producir un vídeo, sigue la skill `nuevo-video`.

## Archivos

Los campos y los valores permitidos están en `panel/src/lib/esquema.ts`: es la única referencia. No inventes campos.

| Archivo | Qué es |
| --- | --- |
| `canal.json` | Ficha del canal |
| `ganchos.json` | Lista. `resultado`: `sin_probar`, `funciona`, `no_funciona` |
| `voces.json` | Lista. `id` corto en minúsculas; `id_elevenlabs` es el de ElevenLabs |
| `gastos.json` | Lista. `id` propio, como `g-0001` |
| `estilos/<id>/estilo.json` | Un estilo. Sus imágenes de referencia, en la misma carpeta |
| `videos/<id>/video.json` | Ficha del vídeo. `estilo` y `voz` llevan el id |
| `videos/<id>/guion.md` | El guion: solo lo que se dice, para poder medir cuánto dura |
| `videos/<id>/escenas.json` | Lista de escenas, con `numero` sin repetir |
| `videos/<id>/publicaciones.json` | Una por red: `tiktok`, `youtube`, `shorts`, `instagram` |

- **Vídeo nuevo:** `node panel/scripts/nuevo-video.mjs "Título"`. Pone el número y crea las carpetas. No las crees a mano.
- **Después de tocar cualquier `.json`:** `node panel/scripts/comprobar.mjs`, y arregla lo que diga.
- **Fechas:** `2027-01-31`, y con hora `2027-01-31T18:00`, en la hora del ordenador.
- **Archivos descargados:** nómbralos con el número de su escena: `imagenes/e01.png`, `audio/e01.mp3`, `clips/e01-v2.mp4`. El vídeo terminado, en `final/`.
- Lee el archivo justo antes de cambiarlo: puede haberse editado en el panel.
- No borres carpetas de vídeos o estilos: muévelas a `.papelera/`.

## Reglas

- **Créditos:** no generes nada en Higgsfield ni en ElevenLabs sin decir antes cuántos créditos cuesta y recibir un sí. Después, apúntalo en `gastos.json`, con lo aprendido.
- **Publicar:** no publiques, programes ni envíes nada a ninguna red sin un sí para esa publicación concreta.
- **Datos:** no inventes cifras, estudios, citas ni experiencias. Si un guion necesita un dato, búscalo y da la fuente; si no aparece, dilo.
- **Resultados:** con pocos vídeos publicados no hay conclusiones. Dilo así.
- **Claves:** nunca en estos archivos ni en el chat. La de YouTube la pega ella en `panel/.env.local`.
- **GitHub:** guarda los cambios solo cuando te lo pida. Las carpetas `imagenes`, `audio`, `clips` y `final` no se suben, a propósito.

## El panel

Next.js 16 y pnpm. Se arranca con `abrir-panel.bat` o `abrir-panel.command`, y también con `node panel/scripts/arrancar.mjs`. Solo atiende a este ordenador y no tiene contraseña: no lo publiques en internet ni quites ese filtro (`panel/src/proxy.ts`). Antes de tocar su código, lee `panel/AGENTS.md`; al terminar, `pnpm tipos` y `pnpm build` desde `panel/`.

- `src/lib/esquema.ts`: campos, estados y validación. De ahí salen los formularios.
- `src/lib/almacen.ts`: lee y escribe los archivos.
- `src/lib/encargos.ts`: el siguiente paso y el texto de «Copiar encargo para Claude».
