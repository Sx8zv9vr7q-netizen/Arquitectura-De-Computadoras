# Arquitectura de Computadoras · Instituto Tecnológico de Saltillo

Página web del portafolio de la materia (4 unidades, cada una con las pestañas **Información**, **Presentación** y **Prácticas**).

## Estructura

```
index.html              ← página principal (tarjetas de las 4 unidades)
unidad-1.html … unidad-4.html
assets/css/styles.css   ← estilos (tema claro/oscuro, liquid glass, rainbow)
assets/js/config.js     ← ✏️ TUS REDES SOCIALES Y TUS ARCHIVOS (lo único que editas)
assets/js/main.js       ← animaciones, pestañas, visor y simuladores
archivos/unidad-N/presentaciones/   ← 📁 aquí van las presentaciones
archivos/unidad-N/practicas/        ← 📁 aquí van las prácticas
```

## Agregar una presentación o práctica

1. Copia el archivo a `archivos/unidad-N/presentaciones/` o `archivos/unidad-N/practicas/` (sin espacios ni acentos en el nombre).
2. Abre `assets/js/config.js` y agrega un bloque en la lista correspondiente:

```js
{
  titulo: "Práctica 1 · Simulador de ALU",
  descripcion: "Descripción corta.",
  archivo: "archivos/unidad-1/practicas/practica-1.pdf",
  tipo: "pdf",          // pdf | html | pptx | docx | xlsx | imagen | video | zip | link
  fecha: "2026-09-15"   // opcional
},
```

## Cambiar tus redes sociales

En `assets/js/config.js` → `redes`, pega la URL completa de cada perfil. Si dejas una vacía (`""`), su ícono se oculta.

## Publicar en GitHub Pages

1. Crea un repositorio en GitHub y sube **todo el contenido** de esta carpeta (con `index.html` en la raíz).
2. En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, rama `main`, carpeta `/ (root)` → **Save**.
3. En 1–2 minutos tu página estará en `https://TU_USUARIO.github.io/NOMBRE_DEL_REPO/`.

> Nota: el PDF de la Unidad 1 pesa ~30 MB. GitHub acepta archivos de hasta 100 MB, pero si quieres que cargue más rápido puedes comprimirlo (por ejemplo, con iLovePDF).
