# NA ABOGADOS — video promocional (Remotion)

Composición `NAPromo`: 1080×1920, 30 fps, 411 frames (13.70 s). Render final: `out/NA_ABOGADOS_promo.mp4`.

## Escenas (versión 3D)

Todos los tiempos salen de `src/data/beatmap.json` a través de `src/lib/timing.ts` (`CUTS`, `MOMENTS`). Las escenas 1 a 4 son 3D real (`src/scenes3d/`, con `@remotion/three`), y la 5 es el logo en 2D.

| # | Escena | Segundos | Momento musical | Cámara | Golpe sincronizado |
|---|---|---|---|---|---|
| 1 | Oscuridad: columnata de mármol negro | 0.00–2.17 | Intro y frase 1 | Dolly, 50 mm | 0.47 s: entra la luz rasante |
| 2 | Sabiduría: sello de mármol negro con el búho en relieve de oro | 1.90–5.03 | Frase 2 | Acercamiento y giro leve, 85 mm | **3.93 s: una luz cruza el relieve y se encienden los ojos** |
| 3 | Justicia: balanza de oro | 4.77–6.73 | Frase 3 | Órbita corta, 50 mm | **6.20 s: el brazo se asienta y aparece un brillo** |
| 4 | Autoridad: estela de mármol blanco con Temis en relieve de oro | 6.47–9.30 | Frase 4 | Contrapicado y acercamiento, 50 mm | **7.03 s: crece la luz de contorno** · 8.47 s: brilla la espada · la luz sube hasta el pico |
| 5 | Logo | 9.30–13.70 | Pico y cola | Fija | **9.30 s: único destello (3 frames)**; un barrido de luz revela el logo y queda quieto |

Las escenas 1 a 4 se enlazan con fundidos a negro de 8 frames que terminan justo en el golpe.

**Look común** (`src/three/Stage.tsx`):
- **Render:** tone mapping ACES Filmic y salida sRGB.
- **Environment:** de estudio, con softboxes generados en código y baja intensidad, para que el fondo quede negro.
- **Postprocesado:** profundidad de campo, bloom solo en los brillos (umbral alto), aberración cromática mínima en los bordes, una gradación común y viñeta.
- **Encima de todo:** grano fino constante en CSS.

**Luces:** principal cálida y suave, contorno dorado fuerte desde atrás y relleno mínimo.

**Materiales** (`src/three/materials.tsx`):
- Oro: `#c9a24a`, metalness 1, rugosidad 0.22–0.26 con micro-variación.
- Mármol negro y mármol blanco con veta procedural.
- Acero satinado.

## Sustituir por modelos reales y HDRI

Todo lo que hoy está hecho en código se puede reemplazar por archivos, sin tocar las escenas. Las rutas van relativas a `public/` y se ponen en las props de `NAPromo` (en Studio o en `src/Root.tsx`):

| Prop | Ejemplo | Efecto |
|---|---|---|
| `hdri` | `hdri/estudio.hdr` | Environment real en lugar de los softboxes |
| `owlModel` | `models/buho.glb` | Sustituye el sello del búho (material oro) |
| `scalesModel` | `models/balanza.glb` | Sustituye la balanza modelada en código (material oro) |
| `themisModel` | `models/temis.glb` | Sustituye la estela (material mármol blanco) |

Los modelos se normalizan solos en altura y posición.

## Marca

- El logo es `public/brand/logo_vertical_oscuro.jpg`, usado tal cual. Solo se animan la escala uniforme, la opacidad, una máscara y un brillo que pasa por encima. Verificado píxel a píxel contra el archivo original: diferencia media de 1.4/255, que se debe solo al reescalado.
- El JPEG tiene fondo `#111111`. La escena del logo usa ese mismo fondo con `mix-blend-mode: lighten`, para que el borde del rectángulo no se vea.
- Si tienes el logo en SVG o en PNG transparente, cambia `LOGO_SRC` en `src/scenes/Logo.tsx`.

## Cambiar la música y volver a renderizar

1. Extrae el audio sin recomprimir: `ffmpeg -i fuente.mp4 -vn -c:a copy public/audio/musica_full.m4a`.
2. Recórtalo si hace falta: `ffmpeg -i public/audio/musica_full.m4a -t <segundos> -c:a copy public/audio/musica.m4a`.
3. Vuelve a generar el beatmap con el análisis de la Fase 1 (RMS cada 100 ms, onsets por flujo espectral y graves, secciones por huecos). Los nombres de sección y huecos que espera `timing.ts` son `frase2`, `cierre_cola` y `breaks[2]`/`breaks[3]`; ajústalos en `CUTS` si la nueva canción tiene otra forma.
4. Revisa en Studio: `npm run dev`. Para ver las zonas seguras de TikTok y Reels, activa la prop `debug` (no aparece en el render).
5. Stills de revisión: `node scripts/stills.mjs 0.5 45 125 192 240 300 360`.
6. Render final:

```bash
npx remotion render NAPromo out/NA_ABOGADOS_promo.mp4 --codec=h264 --crf=16 --audio-bitrate=320k --pixel-format=yuv420p
```

## Notas técnicas

- **WebGL por software:** en este contenedor el WebGL corre con ANGLE por software (`Config.setChromiumOpenGlRenderer("angle")`). Por eso el render 3D es lento.
- **`SettleRender`** (`src/three/SettleRender.tsx`) vuelve a avanzar el canvas cuando el postprocesado y el environment ya están montados. Sin él, los frames salen en negro.
- **Texturas procedurales:** se generan con ruido simplex con semilla, una sola vez por pestaña.

- `remotion.config.ts` usa el `chrome-headless-shell` preinstalado si existe. El Chromium completo de este contenedor produce frames fragmentados con las capas 3D.
- Los fotogramas intermedios se guardan en PNG: así los degradados salen limpios y la salida queda en `yuv420p` estándar.
- La aleatoriedad usa `random(seed)` y `@remotion/noise`, así que cada render es idéntico.
