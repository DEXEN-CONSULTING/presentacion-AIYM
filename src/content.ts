// Contenido de la presentación. Cada tema es una tarjeta del carrusel; cada vista, una "pantalla" dentro del tema.
// Las vistas de tipo "quote" marcadas con `draft: true` son pensamientos en borrador: Arturo los ajusta con sus palabras.
// Fuentes: docs/multideporte/aiym.md y docs/funcionalidades.md (Atleta-progress-manager, rama multideporte).
// Lo marcado "por confirmar" no tiene medición documentada: hay que validarlo con el cliente antes de presentarlo como hecho.

export type Tone = "evergreen" | "offwhite" | "grass" | "aqua";

export type View =
  | { k: "statement"; lines: string[]; accent?: number[]; serif?: boolean; eyebrow?: string; ctx?: string }
  | { k: "type"; code: string; caption: string; ctx?: string }
  | { k: "stream"; lines: string[]; accent?: number[]; ctx?: string }
  | { k: "number"; value: number; prefix?: string; suffix?: string; label: string; sub?: string; ctx?: string }
  | { k: "stats"; eyebrow?: string; items: { value: number; prefix?: string; suffix?: string; label: string }[]; ctx?: string }
  | { k: "compare"; eyebrow?: string; rows: { label: string; before: string; after: string }[]; ctx?: string }
  | { k: "chart"; eyebrow: string; points: { w: number; v: number }[]; ctx?: string }
  | { k: "merge"; apps: string[]; into: string; caption: string; ctx?: string }
  | { k: "chips"; eyebrow?: string; title: string; items: string[]; foot?: string; ctx?: string }
  | { k: "steps"; eyebrow?: string; title: string; steps: { t: string; d: string }[]; ctx?: string }
  | { k: "quote"; text: string; draft?: boolean; ctx?: string }
  | { k: "phones"; title: string; apps: string[]; ctx?: string }
  | { k: "versus"; eyebrow?: string; title: string; note: string; before: { src: string; poster: string; label: string }; after: { src: string; poster: string; label: string }; ctx?: string }
  | { k: "fin"; ctx?: string };

export type Topic = {
  id: string;
  title: string;
  tag: string;
  tone: Tone;
  views: View[];
};

export const TOPICS: Topic[] = [
  {
    id: "portada",
    title: "Atleta Multideporte",
    tag: "propuesta · 9 dic 2026",
    tone: "evergreen",
    views: [
      {
        k: "stream",
        lines: ["El mismo rigor,", "un producto moderno."],
        accent: [1],
        ctx: "Apertura: la tesis en una frase. AIYM tiene un método con base científica; lo que falla es la ejecución del producto. Atleta ofrece ese mismo rigor con un producto moderno.",
      },
      {
        k: "type",
        code: "create_routine({\n  discipline: \"swim\",\n  endurance: { steps: [\n    { dist: 400, zone: 1 },\n    { rep: 10, dist: 100, zone: 4 },\n  ]},\n})",
        caption: "Sesiones estructuradas, no texto abreviado.",
        ctx: "En Atleta, la sesión de resistencia se arma por bloques con zona y descanso; el sistema calcula volumen y carga solo. En AIYM la prescripción se lee como texto abreviado.",
      },
      {
        k: "statement",
        lines: ["Atleta Multideporte", "para All In Your Mind."],
        accent: [1],
        serif: true,
        ctx: "Portada formal: quién presenta, a quién y para qué. Arturo Gómez, DEXEN Consulting, 9 de diciembre de 2026.",
      },
    ],
  },
  {
    id: "hallazgos",
    title: "Lo que encontramos",
    tag: "diagnóstico · dic 2026",
    tone: "offwhite",
    views: [
      {
        k: "number",
        value: 0,
        label: "cuentas individuales por filial",
        sub: "Un solo acceso compartido: sin auditoría, sin saber quién cambió qué, sin poder revocar a una persona.",
        ctx: "Demo con el cliente (24-nov-2026) y recorrido de solo lectura del panel (7-dic-2026). Es el hallazgo de seguridad más grave: la identidad no existe por persona.",
      },
      {
        k: "stats",
        eyebrow: "la biblioteca que hay que migrar",
        items: [
          { value: 1074, label: "sesiones en la biblioteca" },
          { value: 138, label: "mesociclos" },
          { value: 7, label: "macrociclos" },
          { value: 597, label: "ejercicios en 27 carpetas" },
        ],
        ctx: "Volumen visible en la cuenta revisada el 7 de diciembre de 2026. Hay mucho contenido valioso: la migración tiene que cuidarlo, no tirarlo.",
      },
      {
        k: "chips",
        eyebrow: "limitaciones observadas",
        title: "El producto, no el método.",
        items: ["Acceso compartido", "Sin auditoría", "Códigos crípticos", "Solo escritorio", "Errores de cálculo en zonas", "Errores del servidor exponen datos", "PHP Yii, sin API pública", "Depende de Strava y Garmin"],
        foot: "recorrido del panel · 7 dic 2026",
        ctx: "Las 8 limitaciones del análisis: seguridad e identidad, multi-tenencia improvisada, prescripción poco legible, interfaz densa de escritorio, errores de cálculo y de servidor, tecnología antigua y dependencia de integraciones.",
      },
      {
        k: "statement",
        eyebrow: "por confirmar",
        lines: ["Tiempos de carga altos", "y errores 500."],
        accent: [1],
        ctx: "Síntomas reportados por el cliente, sin medición documentada en el análisis. Antes de presentarlos como hechos hay que medirlos; si se confirman, son el argumento más directo para migrar.",
      },
    ],
  },
  {
    id: "metodo",
    title: "El método vale oro",
    tag: "ECOs · zonas · trifásico",
    tone: "grass",
    views: [
      {
        k: "statement",
        lines: ["El método es la fortaleza.", "La ejecución, la debilidad."],
        accent: [1],
        ctx: "El método está validado en publicaciones y se usó para preparar a un triatleta olímpico (Tokio 2020). Eso es lo que hay que conservar intacto.",
      },
      {
        k: "type",
        code: "ECOs = Σ minutos(zona) × puntos(zona)\n       × factor(deporte)\n// carrera 1.0 · natación 0.75 · ciclismo 0.5",
        caption: "La carga, en una sola unidad para los tres deportes.",
        ctx: "ECOs, de Cejuela y Esteve-Lanao (2011). Las pausas no suman. En Atleta, ECOs es el método de carga por defecto del equipo.",
      },
      {
        k: "stats",
        eyebrow: "la escala",
        items: [
          { value: 1186, label: "ECOs por semana, promedio de un triatleta de clase mundial" },
          { value: 8, label: "zonas por deporte, con RPE 1–10 asociado" },
          { value: 3, label: "fases del modelo trifásico" },
        ],
        ctx: "Referencias de escala de la publicación de Tokio 2020. El modelo trifásico sirve para ver si la semana fue polarizada o piramidal.",
      },
      {
        k: "compare",
        eyebrow: "zonas 7–10",
        rows: [
          { label: "criterios de Z7 a Z10", before: "sin deducir", after: "deducidos e implementados" },
          { label: "errores de cálculo", before: "ciclismo y natación", after: "corregidos en el generador" },
        ],
        ctx: "Los criterios se dedujeron probando el formulario de AIYM y ya están implementados en Atleta como método de zonas por equipo (aiymZones). Los errores de AIYM —% RPA en ciclismo y % marca en natación— no se copian.",
      },
    ],
  },
  {
    id: "propuesta",
    title: "Nuestra propuesta",
    tag: "atleta multideporte",
    tone: "evergreen",
    views: [
      {
        k: "merge",
        apps: ["Natación", "Ciclismo", "Carrera", "Fuerza"],
        into: "Atleta Multideporte",
        caption: "Un solo sistema. El método, sin los códigos.",
        ctx: "Cuatro disciplinas en un solo sistema, con la metodología AIYM dentro: ECOs, zonas por umbrales y distribución trifásica. Sin códigos crípticos: plantillas con atributos y filtros.",
      },
      {
        k: "chips",
        eyebrow: "arquitectura nueva",
        title: "Stack moderno, tipado de punta a punta.",
        items: ["Next.js 15 + TypeScript", "Fastify 5 + tRPC", "PostgreSQL 16 + Drizzle", "better-auth", "Expo · Android", "Railway + Vercel"],
        foot: "monorepo · pnpm workspaces",
        ctx: "Frente a PHP con Yii, sin API pública visible ni MCP/IA. tRPC da tipado end-to-end entre web y API; el conector MCP abre la puerta a Claude y ChatGPT.",
      },
      {
        k: "compare",
        eyebrow: "qué cambia",
        rows: [
          { label: "acceso", before: "compartido por filial", after: "por persona, con roles" },
          { label: "multi-tenencia", before: "regla improvisada", after: "organización y equipos" },
          { label: "API e IA", before: "sin API pública", after: "tRPC + MCP" },
        ],
        ctx: "Tres cambios estructurales: identidad por persona con auditoría, tenencia real por organización y equipos, y una API con la que se puede integrar y automatizar.",
      },
      {
        k: "statement",
        lines: ["El mismo rigor metodológico.", "Un producto moderno."],
        accent: [1],
        serif: true,
        ctx: "Cierre del tema: la propuesta en una frase. No se trata de cambiar el método, sino de darle un producto a su altura.",
      },
    ],
  },
  {
    id: "funciona",
    title: "Lo que ya funciona",
    tag: "hoy en atleta",
    tone: "offwhite",
    views: [
      {
        k: "steps",
        eyebrow: "fase 1 · hecha",
        title: "De la sesión al mesociclo.",
        steps: [
          { t: "Sesiones", d: "natación, ciclismo y carrera en pasos estructurados" },
          { t: "Zonas", d: "por atleta y deporte, con historial y método AIYM" },
          { t: "Planes", d: "mesociclos de 1 a 16 semanas, con atributos" },
          { t: "Semana", d: "programado vs. real, RPE y ECS del atleta" },
        ],
        ctx: "Fase 1 de multideporte completada en código: modelo, zonas, rutinas y asignación, lecturas con estimate, cierre con RPE y comentario, semana del atleta y MCP completo.",
      },
      {
        k: "chips",
        eyebrow: "también disponible",
        title: "Y además.",
        items: ["Builder de fuerza", "Calendario del coach", "App móvil Android", "Conector MCP", "IA que genera rutinas", "Temporadas y eventos", "Evaluaciones y progreso", "Notificaciones push"],
        foot: "ver docs/funcionalidades.md",
        ctx: "Funcionalidades disponibles en Atleta hoy, documentadas en docs/funcionalidades.md. La fuerza es donde Atleta ya es fuerte: AIYM la trata como algo secundario.",
      },
      {
        k: "stats",
        eyebrow: "los números del sistema",
        items: [
          { value: 4, label: "disciplinas: natación, ciclismo, carrera y fuerza" },
          { value: 10, label: "zonas por deporte" },
          { value: 16, label: "semanas por plan, como máximo" },
        ],
        ctx: "Límites y estructura reales del sistema: cuatro disciplinas, hasta diez zonas por deporte y planes de 1 a 16 semanas.",
      },
      {
        k: "quote",
        text: "La IA propone el mesociclo. El coach decide.",
        ctx: "El conector MCP trae prompts para planificar mesociclos de resistencia, revisar la semana y ajustar el siguiente bloque. AIYM no tiene nada de esto.",
      },
    ],
  },
  {
    id: "riesgos",
    title: "Riesgos, con plan B",
    tag: "integraciones",
    tone: "aqua",
    views: [
      {
        k: "statement",
        lines: ["No construir lo real", "sobre integraciones ajenas."],
        accent: [1],
        ctx: "La lección del análisis de mercado: lo real —lo que el atleta hizo de verdad— no puede depender de APIs que se cierran.",
      },
      {
        k: "compare",
        eyebrow: "lo real, sin depender de nadie",
        rows: [
          { label: "Strava", before: "el coach veía los datos", after: "solo para el atleta" },
          { label: "Garmin", before: "solicitudes en pausa", after: "archivos .FIT" },
          { label: "TrainingPeaks", before: "comprado por Garmin", after: "nuestro propio sistema" },
        ],
        ctx: "Strava restringió su API en nov-2024; Garmin pausó la aprobación de nuevas solicitudes en 2026 y compró TrainingPeaks y TrainHeroic. El plan B es el archivo que exporta cualquier reloj.",
      },
      {
        k: "chips",
        eyebrow: "plan B",
        title: "El atleta sube su archivo.",
        items: [".FIT", ".GPX", ".TCX"],
        foot: "formatos abiertos de todos los relojes",
        ctx: "Formatos abiertos que exportan todos los relojes. Sin depender de aprobaciones ni de acuerdos de API.",
      },
    ],
  },
  {
    id: "siguiente",
    title: "Siguientes pasos",
    tag: "cierre",
    tone: "evergreen",
    views: [
      {
        k: "steps",
        eyebrow: "esta semana",
        title: "Cuatro pasos.",
        steps: [
          { t: "Medir", d: "tiempos de carga y errores 500 del sistema actual" },
          { t: "Confirmar", d: "tabla ECOs de zona 4+, códigos y niveles" },
          { t: "Migrar", d: "atletas, plantillas e historial" },
          { t: "Piloto", d: "una filial, con el método intacto" },
        ],
        ctx: "Los dos primeros pasos son de confirmación con el cliente; los dos últimos, de ejecución. El piloto es con una sola filial para validar antes de escalar.",
      },
      {
        k: "quote",
        text: "El mismo rigor. Un producto moderno.",
        draft: true,
        ctx: "Cierre: la frase que resume la propuesta. Arturo la ajusta con sus palabras.",
      },
      { k: "fin" },
    ],
  },
];
