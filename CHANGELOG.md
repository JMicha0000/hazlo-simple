# Registro de cambios

## 1.0.0 — 17 de junio de 2026

- Adaptación completa de la referencia visual a la marca Hazlo Simple.
- Nueva identidad amarillo, negro, crema y rojo.
- Hero cinematográfico con hamburguesa explotada y reacción al cursor.
- Preloader de marca.
- Header adaptable al scroll y menú móvil accesible.
- Sección de productos destacados y carrusel arrastrable.
- Integración del vídeo proporcionado con reproducción, pausa y sonido.
- Página independiente de menú con filtros.
- Sección de Tostado, ubicación, redes y CTA final.
- Barra inferior de acciones para móvil.
- Metadatos SEO, Open Graph, JSON-LD, robots y sitemap.
- Diseño responsive y soporte para movimiento reducido.


## Edición con contenido real — 18 de junio de 2026
- Se eliminó la dependencia visual principal de hamburguesas ilustradas.
- El hero usa el vídeo real de La Toyosa en un panel editorial rectangular controlado por scroll.
- Se incorporaron fotografías reales en productos destacados, carrusel, página del menú, ubicación y sección social.
- Se creó una galería cinematográfica con imágenes reales del queso, hamburguesas, papas y bebidas.
- Se generaron versiones WebP locales y una nueva imagen Open Graph.
- Se añadió `MEDIA-SOURCES.md` con la procedencia del material.

## Corrección puntual de ubicación — 18 de junio de 2026
- Se restauró únicamente el mapa gráfico amarillo de la sección “Ubicación”.
- Se conservaron sin cambios el video de La Toyosa, las fotografías reales, la galería, las animaciones cinematográficas, el menú y el resto de la web.


## Redes sociales en el footer
- Se reemplazaron los enlaces de texto simples por botones visuales para Instagram y Facebook.
- Se añadieron iconos SVG locales, microanimaciones y estados hover/focus adaptados a la identidad amarilla y negra.
- Se mantuvieron los enlaces oficiales existentes y la accesibilidad mediante etiquetas descriptivas.


## Iconos sociales manuales
- Se sustituyeron los iconos generados anteriormente por los archivos PNG de Facebook e Instagram suministrados por el usuario.
- Los logotipos se guardaron localmente y se integraron manualmente en el footer de la página principal y la página del menú.


## Ajuste de redes sociales
- Se retiraron todos los textos y flechas de los enlaces sociales del footer.
- Instagram y Facebook aparecen únicamente como iconos funcionales, alineados uno al lado del otro.


## Reveal Images en categorías del menú
- Se añadió a las seis categorías el efecto de imágenes apiladas que aparecen al pasar el mouse o enfocar con teclado, inspirado en Animata / 21st.dev.
- Se mantuvieron intactos el desplazamiento lateral, el cambio de fondo y la animación de flecha que ya tenía cada fila.
- Las imágenes usan recursos reales locales del negocio y el efecto se desactiva en pantallas táctiles pequeñas para conservar la navegación.


## WebGL / GLSL hero enhancement
- Se agregó un fondo procedural WebGL con shader GLSL reactivo al cursor y al scroll.
- Se añadió parallax inercial sutil en el video real de La Toyosa y en los titulares, sin reemplazar las animaciones existentes.
- El shader se pausa fuera del viewport, limita la resolución en móviles y conserva un fallback CSS.
