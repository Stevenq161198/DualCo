# DUALco

Sitio estático en HTML, CSS y JavaScript. Para verlo desde esta carpeta ejecuta
`python3 -m http.server 8080 --bind 127.0.0.1` y abre http://127.0.0.1:8080/.
La carga del JSON requiere HTTP. Para publicar, sirve la carpeta en un alojamiento estático.

## Contenido

- Edita `data/sitio.json` para cambiar los textos, servicios, datos de contacto e imágenes.
- Copia fotos en `assets/galeria/` y agrega objetos a `galeria.imagenes` con los campos `archivo`, `titulo` y `alt`. El nombre de archivo incluye la extensión. La primera imagen también es la portada y el fondo de contacto.
- Las tres imágenes iniciales son ilustraciones generadas. Actualiza `galeria.nota` cuando sustituyas todas por obras reales.
- El trazado SVG en `js/plano.js` sigue la perspectiva de villa.jpg. Si cambias la portada, ajusta sus coordenadas o usa un fondo opaco en #plano para mostrarlo como plano independiente.
- La marca viene de https://www.facebook.com/dualconsultores.cr/. Para usar un logotipo horizontal transparente, guárdalo en `assets/marca/`, cambia `empresa.logo` y establece `logoDePerfil` en false.

## WhatsApp

El destino de WhatsApp es +506 8342 1854. Para cambiarlo, edita `empresa.whatsapp` con el código de país y solo dígitos. El enlace abre WhatsApp con los campos del formulario. La persona decide si envía el mensaje. El sitio no almacena consultas.

## SEO y publicación

Después de editar el JSON, ejecuta `python3 tools/seo.py` desde la carpeta del proyecto. Actualiza los textos visibles sin JavaScript, enlaces, títulos, descripciones, datos estructurados y etiquetas sociales en ambas páginas. No requiere paquetes externos. El contenido interactivo sigue leyendo el JSON directamente.

Cuando tengas el dominio, escribe la dirección pública completa con HTTPS en `seo.urlBase` (incluye la subcarpeta si aplica) y vuelve a ejecutar el comando. Genera `sitemap.xml`, añade su ubicación a `robots.txt` y completa las URL canónicas y las imágenes para compartir. Sin dominio, usa enlaces canónicos relativos y omite el mapa y las URL sociales absolutas. Publica el HTML actualizado junto con los recursos, el JSON y los archivos de rastreo. Tras publicar, registra el sitio y envía el mapa en Google Search Console.

Las medidas de `js/plano.js` y el dibujo de `assets/planta.svg` son ilustrativos. La transición se omite con la preferencia de movimiento reducido.
