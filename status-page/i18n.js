// Textos de la página de estado en inglés (por defecto) y español. El idioma elegido se recuerda en el navegador.
const STRINGS = {
  en: {
    contact: "Contact support", other: "ES", otherLabel: "Ver en español",
    checking: "Checking our systems…", loading: "Loading the latest checks.",
    allUp: "We’re fully operational", allUpText: "We’re not aware of any issues affecting our systems.",
    someDown: "Some systems are down", someSlow: "Some systems are slower than usual",
    affected: "We’re looking into an issue affecting: {list}.",
    unavailable: "Status data unavailable", unavailableText: "We couldn’t load the latest checks. Please try again in a few minutes.",
    systemStatus: "System status", viewHistory: "View history", uptime: "{pct}% uptime", noData: "No data yet",
    daysAgo: "{n} days ago", today: "Today", noDowntime: "No downtime", downtime: "{m} min of downtime", noDataDay: "No data",
    footer: "Checked every 5 minutes from outside Recaut's servers",
    official: "Recaut’s official status page",
    history: "History", all: "All", incidents: "Incidents", maintenance: "Maintenance", notices: "Notices",
    filter: "Filter components", loadingList: "Loading…",
    emptyAll: "No incidents, maintenance or notices in this period.", emptyIncident: "No incidents in this period.",
    emptyMaintenance: "No scheduled maintenance in this period.", emptyNotice: "No notices in this period.",
    resolved: "All affected services are operating normally again. We’re sorry for the disruption, and we appreciate your patience.",
    ongoing: "We’re aware of the issue and working on it. We’ll update this page as soon as it’s resolved.",
    wasDown: "{name} was unavailable", isDown: "{name} is unavailable", wasSlow: "{name} was slower than usual", isSlow: "{name} is slower than usual",
    done: "Completed.", scheduled: "Scheduled.",
    sites: { "Website": "Website", "Customer dashboard": "Customer dashboard", "API": "API", "Phone calls": "Phone calls", "Reminders": "Reminders" },
    months: ["January","February","March","April","May","June","July","August","September","October","November","December"],
    short: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
    week: ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], locale: "en-US",
  },
  es: {
    contact: "Contactar con soporte", other: "EN", otherLabel: "View in English",
    checking: "Comprobando nuestros sistemas…", loading: "Cargando las últimas comprobaciones.",
    allUp: "Todo funciona con normalidad", allUpText: "No tenemos constancia de ningún problema que afecte a nuestros sistemas.",
    someDown: "Algunos sistemas no funcionan", someSlow: "Algunos sistemas van más lentos de lo normal",
    affected: "Estamos revisando un problema que afecta a: {list}.",
    unavailable: "Datos de estado no disponibles", unavailableText: "No hemos podido cargar las últimas comprobaciones. Vuelve a intentarlo en unos minutos.",
    systemStatus: "Estado de los sistemas", viewHistory: "Ver historial", uptime: "{pct} % disponible", noData: "Aún sin datos",
    daysAgo: "Hace {n} días", today: "Hoy", noDowntime: "Sin caídas", downtime: "{m} min sin servicio", noDataDay: "Sin datos",
    footer: "Comprobado cada 5 minutos desde fuera de los servidores de Recaut",
    official: "Página de estado oficial de Recaut",
    history: "Historial", all: "Todo", incidents: "Incidencias", maintenance: "Mantenimiento", notices: "Avisos",
    filter: "Filtrar servicios", loadingList: "Cargando…",
    emptyAll: "No hay incidencias, mantenimientos ni avisos en este periodo.", emptyIncident: "No hay incidencias en este periodo.",
    emptyMaintenance: "No hay mantenimientos programados en este periodo.", emptyNotice: "No hay avisos en este periodo.",
    resolved: "Todos los servicios afectados vuelven a funcionar con normalidad. Sentimos las molestias y gracias por tu paciencia.",
    ongoing: "Sabemos que hay un problema y estamos trabajando en ello. Actualizaremos esta página en cuanto esté resuelto.",
    wasDown: "{name} no estuvo disponible", isDown: "{name} no está disponible", wasSlow: "{name} fue más lento de lo normal", isSlow: "{name} va más lento de lo normal",
    done: "Completado.", scheduled: "Programado.",
    sites: { "Website": "Web", "Customer dashboard": "Panel de clientes", "API": "API", "Phone calls": "Llamadas", "Reminders": "Recordatorios" },
    months: ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"],
    short: ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"],
    week: ["dom","lun","mar","mié","jue","vie","sáb"], locale: "es-ES",
  },
};

let LANG = "en";
try { if (localStorage.getItem("recaut-status-lang") === "es") LANG = "es"; } catch {}

function t(key, vars = {}) {
  const value = STRINGS[LANG][key] ?? STRINGS.en[key] ?? key;
  return typeof value === "string" ? value.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "") : value;
}
const siteName = (name) => (STRINGS[LANG].sites[name] || name);

function applyStatic() {
  document.documentElement.lang = LANG;
  document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = t(el.dataset.t); });
  const toggle = document.getElementById("langToggle");
  if (toggle) { toggle.textContent = t("other"); toggle.title = t("otherLabel"); toggle.setAttribute("aria-label", t("otherLabel")); }
}

function setupLanguage(onChange) {
  applyStatic();
  const toggle = document.getElementById("langToggle");
  if (toggle) toggle.onclick = () => {
    LANG = LANG === "en" ? "es" : "en";
    try { localStorage.setItem("recaut-status-lang", LANG); } catch {}
    applyStatic();
    onChange();
  };
}
