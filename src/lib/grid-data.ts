export type SolutionKey = "eleventa" | "pos" | "gym" | "medida";

export type LeadStage =
  | "por_contactar"
  | "video_enviado"
  | "diagnostico"
  | "cotizacion"
  | "cliente";

export interface Lead {
  id: string;
  businessName: string;
  contactName: string;
  phone: string;
  city: string;
  solution: SolutionKey;
  stage: LeadStage;
  estimatedValue: number;
  notes: string;
  nextFollowUp: string;
  createdAt: string;
}

export type ReelStatus = "guion" | "grabado" | "editado" | "publicado";

export interface ReelItem {
  id: string;
  number: number;
  title: string;
  solution: SolutionKey;
  hook: string;
  demo: string;
  cta: string;
  keyword: string;
  status: ReelStatus;
}

export interface HighlightItem {
  id: string;
  name: string;
  description: string;
  done: boolean;
}

export interface QuoteItem {
  id: string;
  concept: string;
  detail: string;
  price: number;
}

export interface SavedQuote {
  id: string;
  folio: string;
  clientBusiness: string;
  clientContact: string;
  solution: SolutionKey;
  deliveryTime: string;
  validDays: number;
  notes: string;
  items: QuoteItem[];
  createdAt: string;
}

export interface GridOSState {
  weeklyOutreachGoal: number;
  weeklyOutreachCount: number;
  leads: Lead[];
  reels: ReelItem[];
  highlights: HighlightItem[];
  quotes: SavedQuote[];
}

export const SOLUTIONS: Record<
  SolutionKey,
  {
    label: string;
    shortLabel: string;
    badgeClass: string;
    defaultPrice: number;
    defaultDelivery: string;
    defaultItems: Omit<QuoteItem, "id">[];
  }
> = {
  eleventa: {
    label: "Auditor de Inventario (Eleventa)",
    shortLabel: "Auditor Eleventa",
    badgeClass: "bg-emerald-500/12 text-emerald-300 border-emerald-500/30",
    defaultPrice: 3500,
    defaultDelivery: "Instalación en 24 horas",
    defaultItems: [
      {
        concept: "Licencia e instalación de Auditor de Inventario para Eleventa",
        detail:
          "Sincronización directa con catálogo Eleventa en PC y conteo simultáneo multi-celular mediante código QR en red local.",
        price: 2800,
      },
      {
        concept: "Capacitación operativa al equipo y primera auditoría guiada",
        detail:
          "Sesión práctica para escaneo por código de barras, detección de faltantes y ajuste de existencias sin cerrar la tienda.",
        price: 700,
      },
    ],
  },
  pos: {
    label: "Grid POS (Offline-First)",
    shortLabel: "Grid POS",
    badgeClass: "bg-sky-500/12 text-sky-300 border-sky-500/30",
    defaultPrice: 6800,
    defaultDelivery: "2 a 3 días hábiles",
    defaultItems: [
      {
        concept: "Implementación de Grid POS Desktop (100% Offline-First)",
        detail:
          "Punto de venta de alta velocidad sin dependencia de internet: multicaja, hasta 5 tickets simultáneos, control de fiado/abonos y cortes de caja.",
        price: 5500,
      },
      {
        concept: "Carga inicial de catálogo, configuración de impresora y capacitación",
        detail:
          "Importación de productos, personalización de ticket con logo del negocio y entrenamiento a cajeros.",
        price: 1300,
      },
    ],
  },
  gym: {
    label: "GymDesk (Control para Gimnasios)",
    shortLabel: "GymDesk",
    badgeClass: "bg-amber-500/12 text-amber-300 border-amber-500/30",
    defaultPrice: 5200,
    defaultDelivery: "48 horas",
    defaultItems: [
      {
        concept: "Licencia e implementación de sistema GymDesk",
        detail:
          "Control de membresías, alertas visuales de vencimiento automático, historial de pagos y registro de accesos en recepción.",
        price: 4200,
      },
      {
        concept: "Migración de socios activos y capacitación en recepción",
        detail:
          "Carga inicial de socios vigentes desde libreta o Excel y puesta en marcha con personal del gimnasio.",
        price: 1000,
      },
    ],
  },
  medida: {
    label: "Consultoría y Sistema a la Medida",
    shortLabel: "Sistema a la Medida",
    badgeClass: "bg-purple-500/12 text-purple-300 border-purple-500/30",
    defaultPrice: 24000,
    defaultDelivery: "3 a 5 semanas",
    defaultItems: [
      {
        concept: "Diagnóstico operativo y arquitectura de software a la medida",
        detail:
          "Levantamiento de procesos actuales en Excel/papel, diseño de base de datos y flujos de control operativo.",
        price: 4500,
      },
      {
        concept: "Desarrollo, despliegue y puesta en producción de plataforma",
        detail:
          "Construcción de módulos operativos, panel administrativo, control de permisos y capacitación integral.",
        price: 19500,
      },
    ],
  },
};

export const STAGES: { key: LeadStage; label: string; hint: string }[] = [
  { key: "por_contactar", label: "Por contactar", hint: "Listos para primer mensaje" },
  { key: "video_enviado", label: "Video enviado", hint: "Vieron demo de 40 seg" },
  { key: "diagnostico", label: "Diagnóstico", hint: "Llamada/visita de 10 min" },
  { key: "cotizacion", label: "Cotización", hint: "Propuesta PDF enviada" },
  { key: "cliente", label: "Cliente cerrado", hint: "En implementación o activo" },
];

export function buildWhatsAppUrl(lead: Lead): string {
  const digits = lead.phone.replace(/\D/g, "");
  const cleanPhone = digits.startsWith("52")
    ? digits
    : digits.length === 10
    ? `52${digits}`
    : digits;

  const greeting = lead.contactName
    ? `Hola ${lead.contactName}, buen día 👋`
    : `Hola, buen día 👋`;

  let body = "";
  if (lead.solution === "eleventa") {
    body = `${greeting} Soy Carlos Olaya de Grid.mx (Consultoría Tecnológica aquí en ${lead.city || "Tehuacán"}). Una pregunta rápida para ${lead.businessName}: ¿actualmente usan Eleventa o algún punto de venta? Desarrollamos una herramienta que conecta celulares por QR para hacer el inventario físico en minutos en vez de tardar días a mano. Si gusta le mando un video de 40 segundos sin compromiso.`;
  } else if (lead.solution === "gym") {
    body = `${greeting} Soy Carlos Olaya de Grid.mx. Vi ${lead.businessName} y quería preguntarle rápido: ¿hoy llevan el control de mensualidades y vencimientos en libreta/Excel o ya usan sistema? Implementamos GymDesk para avisar automático quién ya venció y evitar fugas. ¿Le paso un video de 40 segundos para que vea cómo funciona?`;
  } else if (lead.solution === "pos") {
    body = `${greeting} Soy Carlos Olaya de Grid.mx (Consultoría Tecnológica). Vi ${lead.businessName} y quería preguntarle cómo llevan hoy sus cortes de caja, inventario y fiados. Implementamos un Punto de Venta que trabaja 100% sin internet y calcula cuánto dinero real tiene en mercancía. ¿Gusta que le comparta un video de 40 segundos?`;
  } else {
    body = `${greeting} Soy Carlos Olaya, fundador de Grid.mx (somos los desarrolladores detrás de sistemas operativos en Tehuacán como OLT Envíos). Ofrecemos un diagnóstico tecnológico gratuito de 10 minutos para negocios cuya operación ya rebasó el Excel. ¿Le gustaría agendar una llamada breve esta semana para ${lead.businessName}?`;
  }

  const encoded = encodeURIComponent(body);
  return cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

export const OFFICIAL_INSTAGRAM_BIO = `Grid.mx | Consultoría Tecnológica
Consultoría tecnológica y software para negocios 💻
Quitamos libretas, Excels y fugas de dinero 📈
📦 Inventarios (Eleventa) · 🛒 POS sin internet · 🏋️ Gimnasios
👇 Agenda un diagnóstico gratis por WhatsApp`;

export const BRAND_COLORS = [
  { name: "Negro Base", hex: "#0A0A0A", usage: "Fondo principal de marca, web y Reels" },
  { name: "Superficie", hex: "#131517", usage: "Paneles, tarjetas operativas y documentos" },
  { name: "Verde Grid", hex: "#4ADE80", usage: "Acento oficial (>_ , .mx y botones primarios)" },
  { name: "Verde Profundo", hex: "#22C55E", usage: "Estados activos, bordes de confirmación y hover" },
  { name: "Blanco Puro", hex: "#FFFFFF", usage: "Tipografía principal e isotipo hexagonal G" },
];

export const INITIAL_STATE: GridOSState = {
  weeklyOutreachGoal: 50,
  weeklyOutreachCount: 4,
  leads: [
    {
      id: "lead-1",
      businessName: "Abarrotes y Mayorista El Sol",
      contactName: "Don Roberto",
      phone: "2381234567",
      city: "Tehuacán",
      solution: "eleventa",
      stage: "por_contactar",
      estimatedValue: 3500,
      notes: "Usan Eleventa en 2 cajas; cierran domingo para contar bodega.",
      nextFollowUp: "2026-12-09",
      createdAt: "2026-12-08",
    },
    {
      id: "lead-2",
      businessName: "Iron Temple Gym Centro",
      contactName: "Coach Miguel",
      phone: "2389876543",
      city: "Tehuacán",
      solution: "gym",
      stage: "video_enviado",
      estimatedValue: 5200,
      notes: "Anotan mensualidades en libreta en recepción. Pidió ver demo.",
      nextFollowUp: "2026-12-10",
      createdAt: "2026-12-08",
    },
    {
      id: "lead-3",
      businessName: "Ferretería San Lorenzo",
      contactName: "Ing. Arturo",
      phone: "2384567890",
      city: "Tehuacán",
      solution: "pos",
      stage: "diagnostico",
      estimatedValue: 6800,
      notes: "Se les cae el internet seguido y manejan crédito/fiado a maestros de obra.",
      nextFollowUp: "2026-12-11",
      createdAt: "2026-12-08",
    },
    {
      id: "lead-4",
      businessName: "Operador Logístico Tehuacán (OLT)",
      contactName: "Dirección Operativa",
      phone: "2380000000",
      city: "Tehuacán",
      solution: "medida",
      stage: "cliente",
      estimatedValue: 28000,
      notes: "Caso estrella en producción. Regla estricta: confidencialidad interna.",
      nextFollowUp: "2026-12-15",
      createdAt: "2026-11-01",
    },
  ],
  reels: [
    {
      id: "reel-1",
      number: 1,
      title: "Inventario Eleventa en minutos por QR",
      solution: "eleventa",
      hook: "¿Usas Eleventa en tu tienda y odias hacer inventario porque te tardas 2 días?",
      demo: "Mostrar el código QR en la PC, escanearlo con el iPhone y escanear 3 productos reales viendo cómo suben en tiempo real.",
      cta: "Comenta ELEVENTA y agenda un diagnóstico gratis para probarlo en tu negocio.",
      keyword: "ELEVENTA",
      status: "guion",
    },
    {
      id: "reel-2",
      number: 2,
      title: "Se va el internet con la fila llena",
      solution: "pos",
      hook: "Se va el internet en tu tienda… y tu punto de venta te deja colgado con la fila llena.",
      demo: "Desconectar el Wi-Fi en vivo, cobrar en Grid POS, abrir un segundo ticket simultáneo y sacar el corte de caja.",
      cta: "Grid POS trabaja 100% sin internet. Comenta POS y te muestro una demo.",
      keyword: "POS",
      status: "guion",
    },
    {
      id: "reel-3",
      number: 3,
      title: "Cuánto dinero real tienes parado en bodega",
      solution: "pos",
      hook: "¿Sabes exactamente cuánto dinero tienes invertido hoy en tu mercancía?",
      demo: "Mostrar en pantalla la valuación financiera del inventario en Grid POS y alertas de productos por surtir.",
      cta: "Deja de adivinar con libretas. Mándanos DM con la palabra POS.",
      keyword: "POS",
      status: "guion",
    },
    {
      id: "reel-4",
      number: 4,
      title: "5 personas entrenando gratis en tu gimnasio",
      solution: "gym",
      hook: "Si tienes un gimnasio y anotas mensualidades en libreta, mínimo 5 personas están entrenando gratis cada mes.",
      demo: "Mostrar cómo GymDesk marca en rojo al socio vencido al instante y registra su renovación en 2 clics.",
      cta: "Comenta GYM y agendamos un diagnóstico rápido de 10 minutos.",
      keyword: "GYM",
      status: "guion",
    },
    {
      id: "reel-5",
      number: 5,
      title: "Ingeniería real operando en Tehuacán",
      solution: "medida",
      hook: "No vendemos plantillas bajadas de internet. Somos consultores e ingenieros creando software que ya opera todos los días en Tehuacán.",
      demo: "Cortes dinámicos de Grid POS, Auditor Eleventa y GymDesk en operación + mención de respaldo OLT Envíos (solo logo público).",
      cta: "Agenda un diagnóstico tecnológico sin costo en el enlace del perfil.",
      keyword: "SISTEMA",
      status: "guion",
    },
  ],
  highlights: [
    {
      id: "hl-1",
      name: "Eleventa",
      description: "3 historias mostrando el escaneo multi-celular con QR en red local.",
      done: false,
    },
    {
      id: "hl-2",
      name: "POS",
      description: "Cobro sin internet, tickets simultáneos, fiado (F10) y corte de caja.",
      done: false,
    },
    {
      id: "hl-3",
      name: "GymDesk",
      description: "Alerta de socios vencidos y control de recepción sin libreta.",
      done: false,
    },
    {
      id: "hl-4",
      name: "Diagnóstico",
      description: "Cómo funciona la sesión gratuita de 10 min + enlace directo a WhatsApp.",
      done: false,
    },
  ],
  quotes: [],
};

export const STORAGE_KEY = "grid_os_state_v1";

export function formatMXN(amount: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}
