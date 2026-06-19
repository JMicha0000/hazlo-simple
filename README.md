# Hazlo Simple — Web premium cinematográfica

Sitio estático listo para subir directamente a un hosting tradicional. No necesita compilación, Node.js ni base de datos.

## Archivos principales

- `index.html`: landing principal.
- `menu.html`: catálogo visual con filtros.
- `css/styles.css`: diseño responsive y animaciones.
- `js/app.js`: menú, preloader, cursor, carrusel, vídeo, filtros y accesibilidad.
- `assets/images/`: logo, fotografías reales optimizadas, portadas y Open Graph.
- `assets/video/`: vídeo promocional.
- `assets/illustrations/`: recursos heredados que ya no son la imagen principal de los productos.
- `favicon/`: iconos del sitio.
- `robots.txt` y `sitemap.xml`: SEO técnico básico.

## Publicación

1. Descomprime el ZIP.
2. Sube **todo el contenido de la carpeta** a `public_html` o a la carpeta del dominio.
3. Abre `index.html` desde el navegador.
4. Activa HTTPS desde el panel del hosting.

## Datos que deben confirmarse antes de publicar

El diseño evita inventar precios, ingredientes y horarios. Revisa estos puntos:

- Dirección exacta del local.
- Menú vigente, precios e ingredientes.
- Horarios.
- Enlace real de pedidos o WhatsApp.
- Confirmación final de las fotografías y créditos indicados en `MEDIA-SOURCES.md`.
- Dominio definitivo si no se utilizará `hazlosimplerd.net`.

## Cómo cambiar textos

Abre `index.html` o `menu.html` en un editor de código y busca el texto que deseas sustituir. Los contenidos están escritos directamente en HTML para facilitar la edición.

## Cómo reemplazar imágenes

- Logo: `assets/images/logo-hazlo-simple-cropped.png`
- Portada del vídeo: `assets/images/video-poster.jpg`
- Imagen para compartir: `assets/images/og-hazlo-simple.jpg`
- Fotografías reales: `assets/images/real-*.webp`

Las imágenes reales ya están conectadas en `index.html` y `menu.html`. Para reemplazarlas, conserva el nombre del archivo o actualiza la ruta del atributo `src`. Se recomiendan WebP o AVIF de 1200–1600 px y menos de 250 KB.

## Cómo cambiar el vídeo

Reemplaza `assets/video/hazlo-simple-experiencia.mp4` conservando el nombre. Formato recomendado: MP4 H.264, sin superar 6–8 MB para una pieza corta.

## Cómo cambiar colores

Los colores principales están al inicio de `css/styles.css`:

```css
--yellow: #ffd300;
--ink: #0f100d;
--cream: #fff8e8;
--red: #e94232;
--green: #31a45b;
--coffee: #40271d;
```

## Pedidos en línea

Actualmente los CTA llaman al local porque no se entregó una integración real de pedidos. Cuando exista una URL oficial, cambia los enlaces `tel:+18092763330` de los botones de pedido por esa URL.

## Instagram

La web muestra una selección local de fotografías reales y enlaza al perfil oficial. No simula un feed en tiempo real; para actualización automática se requiere una integración oficial.

## Accesibilidad y rendimiento

- Navegación por teclado.
- Menú móvil con control de foco.
- Estados `focus-visible`.
- Compatibilidad con `prefers-reduced-motion`.
- Vídeo pausado fuera del viewport.
- Imágenes locales optimizadas en WebP y sin hotlinking.
- Se validaron las referencias locales, la estructura HTML y la sintaxis JavaScript. Las pruebas visuales finales deben repetirse en los navegadores del entorno de publicación.

## Licencias y recursos

- Logo y vídeos principales: suministrados por el usuario/negocio.
- Fotografías reales: fuentes públicas detalladas en `MEDIA-SOURCES.md`, almacenadas localmente con la autorización declarada por el negocio.
- Código HTML, CSS y JavaScript: adaptación original para Hazlo Simple.
- No se cargan fuentes, librerías, iconos ni scripts de terceros en tiempo de ejecución.


### Iconos sociales
Los iconos de Instagram y Facebook se guardan localmente en `assets/icons/social/` y se muestran mediante máscaras SVG para poder cambiar su color con CSS sin depender de hotlinking.


### Efecto WebGL / GLSL del inicio
El hero incluye un canvas WebGL procedural sin dependencias externas. Reacciona al cursor y al progreso del scroll, y agrega movimiento inercial a las letras y al video sin sustituir las animaciones previas. En dispositivos con movimiento reducido se utiliza el fondo CSS de respaldo.
