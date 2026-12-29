# L'Olivereta: visita en 3D

Web estática. No hay que compilar nada ni necesita base de datos, y no pide nada a otros servidores.

- `public/` es la web. Se sube **entera** (32 MB, 125 archivos).
- `servidor/` son ejemplos de configuración. No se sube.

## Probarla en el ordenador

No funciona con doble clic en `index.html`: el navegador bloquea los archivos 3D. Con Node instalado, desde esta carpeta:

    node servidor/servidor.mjs

y abrir http://localhost:8080. También vale `npx serve public`.

Para verla en el móvil, con los dos en la misma wifi, se arranca así y se abre `http://IP-DEL-ORDENADOR:8080`:

    HOST=0.0.0.0 node servidor/servidor.mjs                 (Mac o Linux)
    $env:HOST="0.0.0.0"; node servidor/servidor.mjs         (Windows, PowerShell)

## Subirla

Vale cualquier alojamiento de archivos, en un dominio, un subdominio o una subcarpeta: las rutas son relativas.

| Dónde | Qué hacer |
|---|---|
| Alojamiento compartido (Apache) | Subir el contenido de `public/` y copiar dentro `servidor/apache.htaccess` como `.htaccess` |
| nginx | Partir de `servidor/nginx.conf` |
| Node | `servidor/servidor.mjs`, detrás de un proxy con HTTPS. Variables: `PUERTO`, `HOST`, `USUARIO` y `CLAVE` |
| Netlify, Cloudflare Pages, Vercel y similares | Publicar la carpeta `public/`, sin orden de compilación |

En una subcarpeta, la dirección tiene que acabar en barra (`/casa/`). Casi todos los servidores la añaden solos; `servidor.mjs` sirve la web en la raíz.

Si algo no carga, lo primero es mirar que el servidor entregue los `.js` como JavaScript (`text/javascript` o `application/javascript`).

## Privacidad

- Es el proyecto de una vivienda real: enseña la distribución y los accesos. Mejor **con contraseña** mientras no se decida otra cosa. Los tres ejemplos llevan cómo ponerla.
- Lleva `noindex` para que no salga en buscadores, pero eso no impide entrar a quien tenga la dirección. Para que se indexe, hay que quitar la línea `robots` de `index.html` y la cabecera `X-Robots-Tag` del servidor.
- Antes de hacerla pública conviene tener el permiso de la arquitecta: parte de sus planos.
- No usa cookies ni analítica. Solo recuerda en el navegador si el botón de información está activado.

## Imagen al compartir el enlace

Está preparada (`compartir.jpg`), pero necesita la dirección completa. Cuando se sepa el dominio, hay que quitar el comentario de la línea `og:image` en `index.html` y ponerlo. Con contraseña no se verá la imagen.

## Actualizarla

Cada versión nueva sustituye **toda** la carpeta `public/`. No mezclar archivos de dos versiones: la luz y la geometría van emparejadas.

## Navegadores

Chrome, Edge y Firefox recientes y Safari 16.4 o posterior, con aceleración gráfica. Probada en Chrome, en tamaño de ordenador y de móvil. Vista también en un iPhone real. **Falta verla en un Android.**

En móvil usa texturas más ligeras (`mat/m/`). Al cargar comprueba que cada una ha llegado bien a la gráfica y, si no, lo repite o lo corrige. Si algo se ve mal en un aparato concreto, cinco toques seguidos en el nombre abren una ficha técnica: basta con hacerle una captura.

Versión del 29 de diciembre de 2026. Licencias de terceros en `public/LICENCIAS.txt`.
