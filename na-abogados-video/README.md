# NA ABOGADOS — video promocional (Remotion)

Composición `NAPromo`: 1080×1920, 30 fps, 411 frames (13.70 s). Render final: `out/NA_ABOGADOS_promo.mp4`.

## Escenas

Todos los tiempos salen de `src/data/beatmap.json` a través de `src/lib/timing.ts` (`CUTS`, `MOMENTS`). Ninguna escena tiene números de frame escritos a mano.

| # | Escena | Frames | Segundos | Momento musical | Golpe sincronizado |
|---|---|---|---|---|---|
| 1 | Oscuridad: barrido de luz, columnas de mármol negro, polvo dorado | 0–65 | 0.00–2.17 | Intro + frase 1 | f14: barrido de luz · pulsos en f32/f49/f57 |
| → | Iris de luz dorada | 51–65 | | | se abre en f65 (0.80) |
| 2 | Sabiduría: el búho sale de la sombra | 65–151 | 2.17–5.03 | Frase 2 | **f118 (0.88): se encienden los ojos** |
| → | Fundido a negro en el hueco musical | 145–151 | | hueco 4.85–5.05 s | |
| 3 | Justicia: balanza dorada | 151–202 | 5.03–6.73 | Frase 3 | **f186 (0.96): los platillos se equilibran** |
| → | Fundido a negro en el hueco musical | 196–202 | | hueco 6.55–6.75 s | |
| 4 | Autoridad: Temis en contrapicado, rayos volumétricos | 202–279 | 6.73–9.30 | Frase 4 (máxima) | **f211 (1.00): estallan los rayos** · f254 (0.86): brillo · la luz crece hacia el pico |
| 5 | Revelación: destello, onda de choque y el logo aparece | 279–300 | 9.30–10.00 | **Pico** | **f279: destello de 3 frames + logo** |
| 6 | Cierre: logo fijo, un brillo, partículas que caen, fundido | 300–411 | 10.00–13.70 | Cola | f339 (0.59): brillo sobre el logo |

El logo queda fijo y legible desde ~f295 hasta el final (unos 3.8 s).

## Elementos construidos en código (sustituibles por imágenes)

El búho, la balanza y Temis son grabados dorados en SVG (`src/engravings/`). Para cambiarlos por imágenes realistas, como PNG o WebP con transparencia generados con Higgsfield:

1. Copia la imagen a `public/assets/`, por ejemplo `public/assets/buho.png`.
2. En Studio, o en `src/Root.tsx`, pon la ruta en las props `owlSrc`, `scalesSrc` o `themisSrc` (ejemplo: `assets/buho.png`).

La escena conserva la cámara, la luz, las partículas y la sincronía, y solo cambia el sujeto. Ojo: con una imagen no hay efecto de dibujo de líneas ni brillo recorriendo el contorno.

También se hacen en código el mármol, las columnas, el polvo, el humo, los rayos y el grano.

## Marca

- El logo es `public/brand/logo_vertical_oscuro.jpg`, usado tal cual. Solo se animan la escala uniforme, la opacidad, una máscara y un brillo que pasa por encima. Verificado píxel a píxel contra el archivo original: diferencia media de 1.4/255, que se debe solo al reescalado.
- El JPEG tiene fondo `#111111`. La escena del logo usa ese mismo fondo con `mix-blend-mode: lighten`, para que el borde del rectángulo no se vea.
- Si tienes el logo en SVG o en PNG transparente, cambia `LOGO_SRC` en `src/scenes/Logo.tsx`.

## Cambiar la música y volver a renderizar

1. Extrae el audio sin recomprimir: `ffmpeg -i fuente.mp4 -vn -c:a copy public/audio/musica_full.m4a`.
2. Recórtalo si hace falta: `ffmpeg -i public/audio/musica_full.m4a -t <segundos> -c:a copy public/audio/musica.m4a`.
3. Vuelve a generar el beatmap con el análisis de la Fase 1 (RMS cada 100 ms, onsets por flujo espectral y graves, secciones por huecos). Los nombres de sección y huecos que espera `timing.ts` son `frase2`, `cierre_cola` y `breaks[2]`/`breaks[3]`; ajústalos en `CUTS` si la nueva canción tiene otra forma.
4. Revisa en Studio: `npm run dev`. Para ver las zonas seguras de TikTok y Reels, activa la prop `debug` (no aparece en el render).
5. Stills de revisión: `node scripts/stills.mjs 0.5 0 65 118 186 211 279`.
6. Render final:

```bash
npx remotion render NAPromo out/NA_ABOGADOS_promo.mp4 --codec=h264 --crf=16 --audio-bitrate=320k --pixel-format=yuv420p
```

## Notas técnicas

- `remotion.config.ts` usa el `chrome-headless-shell` preinstalado si existe. El Chromium completo de este contenedor produce frames fragmentados con las capas 3D.
- Los fotogramas intermedios se guardan en PNG: así los degradados salen limpios y la salida queda en `yuv420p` estándar.
- La aleatoriedad usa `random(seed)` y `@remotion/noise`, así que cada render es idéntico.
