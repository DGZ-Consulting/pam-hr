# Estudio de vídeos

Un panel en tu ordenador para llevar cada vídeo de la idea a la publicación: guion, voz, imágenes, clips, calendario y resultados.

Cada vídeo es una carpeta. El panel la enseña ordenada y Claude escribe en los mismos archivos, así que los dos ven siempre lo mismo.

## La primera vez

1. Instala **Node**, la versión LTS: https://nodejs.org
2. Descarga este proyecto. Lo más cómodo es GitHub Desktop (https://desktop.github.com): *File > Clone repository* y elige `pam-hr`.
3. Abre la carpeta y haz doble clic:
   - **Windows:** `abrir-panel.bat`
   - **Mac:** `abrir-panel.command`. Si el Mac no te deja, ve a *Ajustes del Sistema > Privacidad y seguridad* y pulsa *Abrir igualmente*.

La primera vez tarda unos minutos porque instala lo que necesita. Después se abre solo en http://127.0.0.1:5200. Deja la ventana negra abierta mientras lo uses.

## Empezar

1. En **Canal y estilos**, rellena la ficha del canal: de qué trata, para quién es y cómo habla. Es lo que más mejora los guiones.
2. Añade ahí tus voces de ElevenLabs y tus estilos de Higgsfield, con los prompts que ya te funcionan.
3. En **Vídeos**, crea el primero: un título y de qué va.
4. Abre Claude Code en esta misma carpeta. En el vídeo, pulsa **Copiar encargo para Claude** y pégaselo.

En cada paso, el panel te dice qué toca y te da el encargo que corresponde.

## Dónde va cada cosa

```
canal.json          la ficha del canal
ganchos.json        primeras frases, y cuáles funcionan
voces.json          voces de ElevenLabs
gastos.json         créditos gastados
estilos/            una carpeta por estilo, con sus imágenes de referencia
videos/
  001-titulo/
    guion.md        el guion
    imagenes/       lo que descargas de Higgsfield
    audio/          lo que descargas de ElevenLabs
    clips/          los clips de vídeo
    final/          el vídeo montado
```

Si el nombre de un archivo empieza por el número de su escena (`e01.png`, `e02-toma2.mp4`), el panel lo coloca en esa escena.

Lo que borras en el panel, sea un vídeo o un estilo, pasa a la carpeta `.papelera` con todos sus archivos.

## Copias

GitHub guarda los textos: guiones, escenas, prompts, calendario y resultados. **Las imágenes, los audios y los vídeos se quedan solo en tu ordenador**, porque pesan demasiado para GitHub. Haz copia de la carpeta `videos` en un disco o en tu nube.

Para guardar los textos en GitHub, pídele a Claude: «Guarda los cambios en GitHub».

## Tus redes

- **Calendario:** cada vídeo tiene una publicación por red, con fecha, texto y hashtags. Se cambia de día arrastrándola. **Exportar** baja un archivo para importarlo en Google Calendar, Apple u Outlook. Es una copia de ese momento: si cambias fechas, expórtalo otra vez.
- **Publicar:** el panel no publica. Te da el texto listo para copiar y te lleva a la página de subida. TikTok no admite programas hechos solo para subir vídeos a tu propia cuenta.
- **TikTok desde Claude:** el conector de Higgsfield tiene herramientas para enviar un vídeo a TikTok o dejarlo en borradores. Necesita que conectes tu cuenta, y tú confirmas cada envío.
- **Vistas de YouTube:** se pueden leer solas con una clave gratuita. Pídele a Claude: «Ayúdame a poner la clave de YouTube». Va en `panel/.env.local`, que no se sube a GitHub. Los datos de TikTok e Instagram se apuntan a mano.

## Si algo falla

Abre Claude en esta carpeta y cuéntale qué ves. Si el panel avisa de un archivo que no se puede leer, pídele: «Pasa la comprobación y arregla lo que falle».
