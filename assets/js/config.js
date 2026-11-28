/* =====================================================================
   ⚙️  CONFIGURACIÓN DEL SITIO  —  ESTE ES EL ÚNICO ARCHIVO QUE NECESITAS
       EDITAR PARA CAMBIAR TUS REDES SOCIALES Y AGREGAR ARCHIVOS.
   =====================================================================

   📁 ¿DÓNDE VAN LOS ARCHIVOS?
      archivos/unidad-1/presentaciones/   ← presentaciones de la Unidad 1
      archivos/unidad-1/practicas/        ← prácticas de la Unidad 1
      (lo mismo para unidad-2, unidad-3 y unidad-4)

   ➕ ¿CÓMO AGREGO UNO?
      1. Copia el archivo a la carpeta que corresponda.
      2. Agrega un bloque { ... } en la lista de esa unidad (abajo).
         Ejemplo:
         {
           titulo: "Práctica 1 · Simulador de ALU",
           descripcion: "Suma, resta y operaciones lógicas en Logisim.",
           archivo: "archivos/unidad-1/practicas/practica-1.pdf",
           tipo: "pdf",          // pdf | html | pptx | docx | xlsx | imagen | video | zip | link
           fecha: "2026-09-15"   // opcional (AAAA-MM-DD)
         },

   💡 Consejos
      • Evita espacios y acentos en los nombres de archivo (usa guiones).
      • "pptx", "docx" y "xlsx" se ven en línea con el visor de Office
        cuando la página ya está publicada en GitHub Pages.
      • tipo "link" sirve para enlazar algo externo (Drive, Canva, YouTube…).
   ===================================================================== */

window.SITIO = {
  /* 👤 Tu nombre como aparece en el pie de página */
  autor: "Dannie",

  /* 🔗 TUS REDES SOCIALES — pega aquí la URL completa de tu perfil.
        Si dejas una vacía (""), ese ícono se oculta automáticamente. */
  redes: {
    instagram: "https://www.instagram.com/like.dannie/",
    facebook:  "https://www.facebook.com/share/1AFphf4oVg/?mibextid=wwXIfr",
    linkedin:  "https://www.linkedin.com/in/daniel-gonzález-7269502b7?utm_source=share_via&utm_content=profile&utm_medium=member_ios"
  },

  /* 📚 ARCHIVOS POR UNIDAD */
  archivos: {

    /* ─────────────── UNIDAD 1 ─────────────── */
    "unidad-1": {
      presentaciones: [
        {
          titulo: "Unidad 1 · Arquitecturas de cómputo",
          descripcion: "Modelos clásicos, segmentados y de multiprocesamiento; CPU, ALU, registros, memoria, E/S, buses e interrupciones.",
          archivo: "archivos/unidad-1/presentaciones/unidad-1.pdf",
          tipo: "pdf"
        }
        /* ← agrega más presentaciones aquí */
      ],
      practicas: [
        /* ← agrega tus prácticas de la Unidad 1 aquí */
        {
          titulo: "Unidad 1 · Arquitecturas de cómputo",
          descripcion: "Mantenimiento de computadoras, ensamblado y desensamblado de equipo de cómputo",
          archivo: "archivos/unidad-1/practicas/unidad-1.pdf",
          tipo: "pdf"
        }
      ]
    },

    /* ─────────────── UNIDAD 2 ─────────────── */
    "unidad-2": {
      presentaciones: [
        {
          titulo: "Unidad 2 · Estructura y funciones de la CPU",
          descripcion: "Organización del procesador, registros, ciclo de instrucción, ISA, modos de direccionamiento y CPUs reales.",
          archivo: "archivos/unidad-2/presentaciones/unidad-2.pdf",
          tipo: "pdf"
        }
      ],
      practicas: [
        {
          titulo: "Unidad 2 · Practica 2 procesadores",
          descripcion: "Procesadores ",
          archivo: "archivos/unidad-2/practicas/unidad-2.pdf",
          tipo: "pdf"
        }
        /* ← agrega tus prácticas de la Unidad 2 aquí */
      ]
    },

    /* ─────────────── UNIDAD 3 ─────────────── */
    "unidad-3": {
      presentaciones: [
        {
          titulo: "Unidad 3 · Arquitectura de computadoras",
          descripcion: "Chipset y sus controladores, aplicaciones (E/S, almacenamiento, fuentes) y ambientes de servicio.",
          archivo: "archivos/unidad-3/presentaciones/unidad-3.pdf",
          tipo: "pdf"
        }
      ],
      practicas: [
        {
          titulo: "Unidad 3 · Practica 3 Arquitectura de computadoras",
          descripcion: "Cambio de memoria RAM ",
          archivo: "archivos/unidad-3/practicas/Unidad-3-Arquitectura-de-computadoras.pdf",
          tipo: "pdf"
        }
        /* ← agrega tus prácticas de la Unidad 3 aquí */
      ]
    },

    /* ─────────────── UNIDAD 4 ─────────────── */
    "unidad-4": {
      presentaciones: [
        {
          titulo: "Unidad 4 · Procesamiento paralelo (interactiva)",
          descripcion: "Presentación HTML con animaciones, calculadora de Amdahl y quiz. Usa ← → para avanzar.",
          archivo: "archivos/unidad-4/presentaciones/Procesamiento-Paralelo.html",
          tipo: "html"
        }
      ],
      practicas: [
        {
          titulo: "Unidad 4 · Practica 4",
          descripcion: " Desensamble y ensamble de equipo de cómputo",
          archivo: "archivos/unidad-4/practicas/practica-4.pdf",
          tipo: "pdf"
        }
      
        /* ← agrega tus prácticas de la Unidad 4 aquí */
      ]
    }
  }
};
