import { saveToFirebase } from "./firebase-service.js";

export const STORAGE_KEY = "omar_store_pos_v1";

export const DEPARTMENTS = [
  {
    id: "overview",
    name: "الإدارة",
    subtitle: "الملخص التنفيذي ومقارنة الأقسام",
    icon: "analytics",
    type: "overview"
  },
  {
    id: "accessories",
    name: "الإكسسوارات",
    subtitle: "مخزون ومبيعات الإكسسوارات العامة",
    icon: "devices_other",
    type: "inventory"
  },
  {
    id: "mobiles_inventory",
    name: "الموبايلات",
    subtitle: "مخزون الأجهزة والهواتف الذكية",
    icon: "phone_android",
    type: "mobiles_inv"
  },
  {
    id: "mobiles_sales",
    name: "مبيعات التليفونات",
    subtitle: "سجل وفواتير مبيعات الهواتف",
    icon: "point_of_sale",
    type: "mobiles_sales"
  },
  {
    id: "chargers_cables",
    name: "تسجيل البضاعة - الشواحن والوصلات",
    shortName: "الشواحن والوصلات",
    subtitle: "إدارة مخزون ومبيعات الشواحن والوصلات",
    icon: "cable",
    type: "tabbed_inventory",
    tabs: ["شاحن", "رأس شاحن", "وصلة شحن عريضة", "وصلة شحن عادية", "وصلة شحن رفيعة"]
  },
  {
    id: "headphones",
    name: "قسم السماعات",
    subtitle: "إدارة مخزون ومبيعات السماعات",
    icon: "headphones",
    type: "tabbed_inventory",
    tabs: ["سماعة جلدة", "سماعة عضم", "سماعة بلوتوث"]
  },
  {
    id: "speakers",
    name: "قسم الصبات",
    subtitle: "إدارة مخزون ومبيعات الصبات والسماعات الكبيرة",
    icon: "speaker",
    type: "tabbed_inventory",
    tabs: ["صب صغير", "صب وسط", "صب كبير"]
  },
  {
    id: "screens",
    name: "قسم الاسكرينات",
    shortName: "الاسكرينات",
    subtitle: "إدارة مخزون ومبيعات اسكرينات الحماية",
    icon: "smartphone",
    type: "inventory"
  }
];

export const DEPT_IDS = [
  "accessories",
  "mobiles_inventory",
  "mobiles_sales",
  "chargers_cables",
  "headphones",
  "speakers",
  "screens"
];

export function createInitialData() {
  const departments = {};
  DEPT_IDS.forEach((id) => {
    departments[id] = {
      capital: 0,
      drawer: 0,
      profit: 0,
      items: [],
      drawerLogs: []
    };
  });

  const vodafoneLines = [];
  for (let i = 1; i <= 18; i++) {
    vodafoneLines.push({
      id: "vf_" + i,
      index: i,
      name: "خط رقم " + i,
      phoneNumber: "",
      capital: 0,
      drawer: 0,
      profit: 0,
      transactions: [],
      drawerLogs: []
    });
  }

  return { departments, vodafoneLines };
}

export function createInitialState() {
  const data = createInitialData();
  return {
    activePage: "overview",
    activeSubTab: "",
    vfMenuExpanded: false,
    departments: data.departments,
    vodafoneLines: data.vodafoneLines
  };
}

function loadLocalState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        parsed.departments &&
        Array.isArray(parsed.vodafoneLines) &&
        parsed.vodafoneLines.length === 18
      ) {
        DEPT_IDS.forEach((id) => {
          if (!parsed.departments[id]) {
            parsed.departments[id] = {
              capital: 0,
              drawer: 0,
              profit: 0,
              items: [],
              drawerLogs: []
            };
          }
        });
        return parsed;
      }
    }
  } catch {
    // Fallback to clean empty state
  }
  return createInitialState();
}

export const state = loadLocalState();

let statusCallback = null;

export function setSyncStatusCallback(cb) {
  statusCallback = cb;
}

export function updateSyncBadge(status, text) {
  const dot = document.getElementById("sync-status-dot");
  const label = document.getElementById("sync-status-text");
  if (!dot || !label) return;

  label.textContent = text || "متصل بـ Firebase";
  dot.className = "w-2 h-2 rounded-full ";
  if (status === "connected") {
    dot.className += "bg-emerald-400";
  } else if (status === "syncing") {
    dot.className += "bg-amber-400 animate-pulse";
  } else {
    dot.className += "bg-slate-400";
  }

  if (statusCallback) statusCallback(status, text);
}

export function saveLocalOnly() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / sandbox errors
  }
}

export function saveState(syncRemote = true) {
  saveLocalOnly();
  if (syncRemote) {
    saveToFirebase(
      {
        departments: state.departments,
        vodafoneLines: state.vodafoneLines
      },
      updateSyncBadge
    );
  }
}

export function applyRemoteData(remote) {
  if (!remote) return;
  if (remote.departments) {
    DEPT_IDS.forEach((id) => {
      if (remote.departments[id]) {
        state.departments[id] = {
          capital: Number(remote.departments[id].capital) || 0,
          drawer: Number(remote.departments[id].drawer) || 0,
          profit: Number(remote.departments[id].profit) || 0,
          items: Array.isArray(remote.departments[id].items) ? remote.departments[id].items : [],
          drawerLogs: Array.isArray(remote.departments[id].drawerLogs) ? remote.departments[id].drawerLogs : []
        };
      }
    });
  }
  if (Array.isArray(remote.vodafoneLines) && remote.vodafoneLines.length === 18) {
    state.vodafoneLines = remote.vodafoneLines.map((line, idx) => ({
      id: line.id || "vf_" + (idx + 1),
      index: line.index || idx + 1,
      name: line.name || "خط رقم " + (idx + 1),
      phoneNumber: line.phoneNumber || "",
      capital: Number(line.capital) || 0,
      drawer: Number(line.drawer) || 0,
      profit: Number(line.profit) || 0,
      transactions: Array.isArray(line.transactions) ? line.transactions : [],
      drawerLogs: Array.isArray(line.drawerLogs) ? line.drawerLogs : []
    }));
  }
  saveLocalOnly();
}

export function fmt(num) {
  const n = Number(num) || 0;
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " ج.م";
}

export function esc(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function uid() {
  return "id_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
}

export function showToast(message, tone = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const el = document.createElement("div");
  const bgClass =
    tone === "success"
      ? "bg-success text-on-success"
      : tone === "error"
      ? "bg-light-error text-light-on-error"
      : "bg-navy-deep text-light-inverse-on-surface border border-navy-border";
  el.className = `pointer-events-auto px-gutter-md py-gutter-sm rounded-md shadow-lg font-label text-label-md flex items-center gap-gutter-sm ${bgClass}`;
  el.innerHTML = `<span class="material-symbols-outlined text-[18px]">${
    tone === "success" ? "check_circle" : tone === "error" ? "error" : "info"
  }</span><span>${esc(message)}</span>`;
  container.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3200);
}

export function calcStockValue(deptId) {
  const dept = state.departments[deptId];
  if (!dept || !Array.isArray(dept.items)) return 0;
  if (deptId === "mobiles_sales") return 0;
  return dept.items.reduce(
    (sum, item) => sum + (Number(item.purchasePrice) || 0) * (Number(item.qty) || 0),
    0
  );
}

export function isValidPageId(pageId) {
  if (!pageId) return false;
  if (DEPARTMENTS.some((d) => d.id === pageId)) return true;
  if (pageId.startsWith("vf_") && state.vodafoneLines.some((l) => l.id === pageId)) return true;
  return false;
}

export function getCurrentDeptMeta() {
  if (state.activePage.startsWith("vf_")) {
    const line = state.vodafoneLines.find((l) => l.id === state.activePage) || state.vodafoneLines[0];
    return {
      id: line.id,
      name: `فودافون كاش — ${line.name}`,
      subtitle: line.phoneNumber ? `رقم الخط: ${line.phoneNumber}` : "خط مستقل برصيد محفظة ودرج نقدية منفصل",
      icon: "sim_card",
      type: "vodafone_line",
      line
    };
  }
  return DEPARTMENTS.find((d) => d.id === state.activePage) || DEPARTMENTS[0];
}
