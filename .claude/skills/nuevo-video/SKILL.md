---
name: nuevo-video
description: Cómo producir un vídeo del canal, de la idea a la publicación. Úsalo cuando pidan una idea, un guion, ganchos, escenas, prompts de imagen o vídeo, el texto de la voz, los textos para publicar o el análisis de cómo ha ido un vídeo.
---

# Producir un vídeo

Un paso cada vez, y no se empieza el siguiente sin un sí. Rehacer un texto es gratis; rehacer clips cuesta créditos. Al terminar cada paso, cambia `estado` en `video.json`.

## 1. Idea (`idea`)

Si no hay carpeta, créala con `node panel/scripts/nuevo-video.mjs "Título"`. En `idea`, di en dos o tres frases qué cuenta el vídeo y qué se lleva quien lo ve.

## 2. Guion (`guion`)

1. Propón tres ganchos distintos. Mira en `ganchos.json` cuáles han funcionado. Espera a que elija.
2. Escribe `guion.md` con lo que dice la voz, sin acotaciones.
3. Divide el guion en `escenas.json`.
4. Guarda el gancho elegido en `video.json` y en `ganchos.json`, con `resultado: "sin_probar"`.

Un buen guion para este canal:

- Entra en materia en la primera frase. Sin saludos ni presentaciones.
- Una sola idea por vídeo.
- Cabe en el tiempo: unas 2,5 palabras por segundo. Un minuto son unas 150 palabras. Cuéntalas.
- Suena a persona hablando: frases cortas, palabras del día a día y el tono de `canal.json`.
- Cierra con algo concreto: una pregunta, un paso que dar o una vuelta al principio.

Una escena:

```json
{
  "numero": 1,
  "segundos": 5,
  "estado": "pendiente",
  "locucion": "Lo que dice la voz en esta escena.",
  "en_pantalla": "Lo que se ve, en español.",
  "prompt_imagen": null,
  "prompt_video": null,
  "notas": null
}
```

Las `locucion` de todas las escenas, seguidas, son el guion entero. Si cambia uno, cambia el otro.

## 3. Voz (`voz`)

Usa la voz de `video.json` y sus ajustes de `voces.json`. Di antes cuántos créditos cuesta. Guarda los audios en `audio/` como `e01.mp3`. Si un audio dura más o menos de lo previsto, corrige `segundos`.

## 4. Imágenes y clips (`visuales`)

- Escribe los prompts en inglés. Cada uno lleva dentro, igual en todos, el `prompt_base` del estilo.
- Un prompt de vídeo describe un solo plano: quién, dónde, qué hace, cómo se mueve la cámara y cuánto dura.
- Los textos en pantalla se ponen en el montaje: la IA escribe mal.
- Haz primero una escena de prueba. Cuando la apruebe, las demás.
- Primero la imagen; el clip, solo de imágenes aprobadas.
- Di antes los créditos y apúntalos después en `gastos.json`.

## 5. Montaje (`montaje`)

Repasa que cada escena tenga su audio y su clip aprobado. El vídeo terminado va en `final/`. Escribe `publicaciones.json`, una por red:

```json
{
  "red": "tiktok",
  "estado": "por_preparar",
  "fecha": "2027-01-31T18:00",
  "titulo": null,
  "texto": "El texto de la publicación.",
  "etiquetas": "#uno #dos #tres"
}
```

Adapta el texto a cada red: YouTube necesita título y descripción; TikTok, una o dos frases. Recuérdale que marque el vídeo como creado con IA en las redes que lo piden cuando tenga imágenes o voces realistas.

## 6. Publicar (`listo` y `publicado`)

Publica ella, o tú con un conector si ya tiene su cuenta conectada y da el sí a esa publicación. Después guarda el `enlace` y pon la publicación en `publicada`.

## 7. Aprender

Cuando haya cifras, apúntalas en `publicaciones.json` con `medido_el`. Compara vídeos de la misma red y con días parecidos desde que salieron. Escribe en `aprendido` una sola cosa, cambia el `resultado` del gancho y tenlo en cuenta en el siguiente guion.
