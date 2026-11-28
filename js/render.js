import {
  DEPARTMENTS,
  state,
  fmt,
  esc,
  calcStockValue,
  saveLocalOnly
} from "./state.js";

export function renderSidebar(onNavigate) {
  const nav = document.getElementById("sidebar-nav");
  if (!nav) return;

  let html = "";

  DEPARTMENTS.forEach((dept) => {
    const isActive = state.activePage === dept.id;
    const linkClass = isActive
      ? "bg-royal-blue text-light-on-primary"
      : "text-light-inverse-on-surface hover:bg-navy-surface";

    html += `
      <a
        href="#${dept.id}"
        data-nav-id="${dept.id}"
        class="w-full flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded text-right transition-colors duration-state-change ${linkClass}"
      >
        <span class="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">${dept.icon}</span>
        <span class="font-label text-label-md flex-1 truncate">${esc(dept.shortName || dept.name)}</span>
      </a>
    `;

    // Insert Vodafone Cash expandable menu right after Mobile Sales
    if (dept.id === "mobiles_sales") {
      const isVfActive = state.activePage.startsWith("vf_");
      html += `
        <div class="flex flex-col gap-gutter-xs">
          <button
            type="button"
            id="vf-toggle-btn"
            class="w-full flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded text-right transition-colors duration-state-change ${
              isVfActive
                ? "bg-navy-surface text-light-inverse-primary border border-royal-blue"
                : "text-light-inverse-on-surface hover:bg-navy-surface"
            }"
          >
            <span class="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">account_balance_wallet</span>
            <span class="font-label text-label-md flex-1">فودافون كاش - 18 خط</span>
            <span class="material-symbols-outlined text-[18px] transition-transform duration-state-change ${
              state.vfMenuExpanded ? "rotate-180" : ""
            }">expand_more</span>
          </button>
          <div class="${
            state.vfMenuExpanded ? "flex" : "hidden"
          } flex-col gap-1 pr-gutter-md border-r border-navy-border mr-gutter-md max-h-64 overflow-y-auto">
            ${state.vodafoneLines
              .map((line) => {
                const activeLine = state.activePage === line.id;
                return `
                  <a
                    href="#${line.id}"
                    data-nav-id="${line.id}"
                    class="w-full flex items-center justify-between gap-gutter-xs px-gutter-sm py-1.5 rounded text-right transition-colors duration-state-change ${
                      activeLine
                        ? "bg-royal-blue text-light-on-primary"
                        : "text-light-inverse-on-surface hover:bg-navy-surface"
                    }"
                  >
                    <span class="font-label text-label-sm">${esc(line.name)}</span>
                    <span class="font-mono text-label-sm tabular-nums opacity-80">${Number(line.capital).toFixed(0)}</span>
                  </a>
                `;
              })
              .join("")}
          </div>
        </div>
      `;
    }
  });

  nav.innerHTML = html;

  nav.querySelectorAll("[data-nav-id]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      onNavigate(link.getAttribute("data-nav-id"));
    });
  });

  const vfBtn = document.getElementById("vf-toggle-btn");
  if (vfBtn) {
    vfBtn.addEventListener("click", () => {
      state.vfMenuExpanded = !state.vfMenuExpanded;
      saveLocalOnly();
      renderSidebar(onNavigate);
    });
  }
}

export function renderFinancialStrip(config) {
  return `
    <section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch">
      <article class="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm">
        <header class="flex items-center justify-between gap-gutter-sm">
          <h3 class="font-label text-label-md text-light-on-surface-variant">${esc(config.capitalLabel || "رأس مال القسم")}</h3>
          <span class="material-symbols-outlined text-royal-blue text-[20px]">account_balance</span>
        </header>
        <p class="font-headline text-headline-lg text-light-on-surface tabular-nums">${fmt(config.capital)}</p>
        <div class="pt-gutter-xs border-t border-light-outline-variant">
          <button type="button" data-action="edit-capital" data-entity-type="${config.entityType}" data-entity-id="${config.entityId}" class="inline-flex items-center gap-1 font-label text-label-sm text-royal-blue hover:underline">
            <span class="material-symbols-outlined text-[16px]">edit</span>
            <span>تعديل رأس المال</span>
          </button>
        </div>
      </article>

      <article class="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm">
        <header class="flex items-center justify-between gap-gutter-sm">
          <h3 class="font-label text-label-md text-light-on-surface-variant">${esc(config.secondaryLabel)}</h3>
          <span class="material-symbols-outlined text-light-secondary text-[20px]">inventory_2</span>
        </header>
        <p class="font-headline text-headline-lg text-light-on-surface tabular-nums">${fmt(config.secondaryValue)}</p>
        <p class="font-label text-label-sm text-light-on-surface-variant">${esc(config.secondaryHint || "محسوب تلقائياً")}</p>
      </article>

      <article class="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm">
        <header class="flex items-center justify-between gap-gutter-sm">
          <h3 class="font-label text-label-md text-light-on-surface-variant">${esc(config.drawerLabel || "درج النقدية المستقل")}</h3>
          <span class="material-symbols-outlined text-success text-[20px]">point_of_sale</span>
        </header>
        <p class="font-headline text-headline-lg text-light-on-surface tabular-nums">${fmt(config.drawer)}</p>
        <div class="pt-gutter-xs border-t border-light-outline-variant flex items-center justify-between gap-2">
          <button type="button" data-action="drawer-move" data-entity-type="${config.entityType}" data-entity-id="${config.entityId}" class="inline-flex items-center gap-1 font-label text-label-sm text-royal-blue hover:underline">
            <span class="material-symbols-outlined text-[16px]">swap_vert</span>
            <span>حركة الدرج - سحب/إيداع</span>
          </button>
          <button type="button" data-action="drawer-logs" data-entity-type="${config.entityType}" data-entity-id="${config.entityId}" class="font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface hover:underline">
            السجل
          </button>
        </div>
      </article>

      <article class="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm">
        <header class="flex items-center justify-between gap-gutter-sm">
          <h3 class="font-label text-label-md text-light-on-surface-variant">صافي الربح</h3>
          <span class="material-symbols-outlined text-success text-[20px]">trending_up</span>
        </header>
        <p class="font-headline text-headline-lg text-success tabular-nums">${fmt(config.profit)}</p>
        <p class="font-label text-label-sm text-light-on-surface-variant">خاص بهذا القسم فقط</p>
      </article>
    </section>
  `;
}

export function renderOverviewPage() {
  const deptOrder = [
    "accessories",
    "mobiles_sales",
    "chargers_cables",
    "headphones",
    "speakers",
    "screens"
  ];
  let totalCapital = 0;
  let totalStock = 0;
  let totalDrawer = 0;
  let totalProfit = 0;

  const rowsHtml = deptOrder
    .map((id) => {
      const meta = DEPARTMENTS.find((d) => d.id === id);
      const dept = state.departments[id];
      const stockVal = calcStockValue(id);
      totalCapital += Number(dept.capital) || 0;
      totalStock += stockVal;
      totalDrawer += Number(dept.drawer) || 0;
      totalProfit += Number(dept.profit) || 0;

      return `
        <tr class="hover:bg-light-surface-container-low transition-colors duration-state-change">
          <td class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface">
            <a href="#${id}" data-nav-id="${id}" class="inline-flex items-center gap-gutter-xs hover:text-royal-blue">
              <span class="material-symbols-outlined text-[18px] text-royal-blue">${meta.icon}</span>
              <span>${esc(meta.name)}</span>
            </a>
          </td>
          <td class="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface tabular-nums">${fmt(dept.capital)}</td>
          <td class="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface tabular-nums">${fmt(stockVal)}</td>
          <td class="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface tabular-nums font-semibold">${fmt(dept.drawer)}</td>
          <td class="px-gutter-md py-gutter-sm font-body text-body-md text-success tabular-nums">${fmt(dept.profit)}</td>
          <td class="px-gutter-md py-gutter-sm">
            <div class="flex flex-wrap items-center gap-gutter-xs">
              <button type="button" data-action="edit-capital" data-entity-type="dept" data-entity-id="${id}" class="px-2 py-1 rounded bg-royal-blue-tint text-royal-blue font-label text-label-sm hover:bg-light-secondary-container">تعديل رأس المال</button>
              <button type="button" data-action="drawer-move" data-entity-type="dept" data-entity-id="${id}" class="px-2 py-1 rounded bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:bg-light-surface-container">حركة الدرج</button>
              <button type="button" data-action="reset-drawer" data-entity-type="dept" data-entity-id="${id}" class="px-2 py-1 rounded bg-light-error-container text-light-on-error-container font-label text-label-sm hover:opacity-80">تصفير الدرج</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  let vfTotalWallet = 0;
  let vfTotalDrawer = 0;
  let vfTotalProfit = 0;
  state.vodafoneLines.forEach((l) => {
    vfTotalWallet += Number(l.capital) || 0;
    vfTotalDrawer += Number(l.drawer) || 0;
    vfTotalProfit += Number(l.profit) || 0;
  });

  const grandCapital = totalCapital + vfTotalWallet;
  const grandDrawer = totalDrawer + vfTotalDrawer;
  const grandProfit = totalProfit + vfTotalProfit;

  return `
    <!-- Grand Totals Strip -->
    <section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch">
      <article class="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-xs">
        <div class="flex items-center justify-between">
          <span class="font-label text-label-md text-light-on-surface-variant">إجمالي رأس المال (Omar Store)</span>
          <span class="material-symbols-outlined text-royal-blue">account_balance_wallet</span>
        </div>
        <p class="font-headline text-headline-lg text-light-on-surface tabular-nums">${fmt(grandCapital)}</p>
        <span class="font-label text-label-sm text-light-on-surface-variant">الأقسام + 18 خط فودافون كاش</span>
      </article>

      <article class="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-xs">
        <div class="flex items-center justify-between">
          <span class="font-label text-label-md text-light-on-surface-variant">إجمالي قيمة المخزون الحالي</span>
          <span class="material-symbols-outlined text-light-secondary">inventory</span>
        </div>
        <p class="font-headline text-headline-lg text-light-on-surface tabular-nums">${fmt(totalStock)}</p>
        <span class="font-label text-label-sm text-light-on-surface-variant">مقوّم بسعر الشراء</span>
      </article>

      <article class="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-xs">
        <div class="flex items-center justify-between">
          <span class="font-label text-label-md text-light-on-surface-variant">إجمالي النقدية في الأدراج</span>
          <span class="material-symbols-outlined text-success">point_of_sale</span>
        </div>
        <p class="font-headline text-headline-lg text-light-on-surface tabular-nums">${fmt(grandDrawer)}</p>
        <span class="font-label text-label-sm text-light-on-surface-variant">مجموع الأدراج المستقلة</span>
      </article>

      <article class="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-xs">
        <div class="flex items-center justify-between">
          <span class="font-label text-label-md text-light-on-surface-variant">إجمالي صافي الأرباح</span>
          <span class="material-symbols-outlined text-success">trending_up</span>
        </div>
        <p class="font-headline text-headline-lg text-success tabular-nums">${fmt(grandProfit)}</p>
        <span class="font-label text-label-sm text-light-on-surface-variant">صافي ربح المبيعات والتحويلات</span>
      </article>
    </section>

    <!-- Consolidated Comparison Table -->
    <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
      <div class="px-gutter-md py-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
        <div>
          <h3 class="font-headline text-title-lg text-light-on-surface">جدول مقارنة الأقسام والأرصدة المستقلة</h3>
          <p class="font-body text-body-md text-light-on-surface-variant">كل قسم يعمل برأس مال ودرج نقدية منفصل تماماً عن باقي الأقسام</p>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-right border-collapse">
          <thead class="bg-light-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">القسم</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">رأس المال المخصص</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">قيمة المخزون الحالي</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">درج النقدية المستقل</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">صافي الربح</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">مراجعة / إجراءات</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-light-outline-variant">
            ${rowsHtml}
            <tr class="hover:bg-light-surface-container-low transition-colors duration-state-change">
              <td class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface">
                <a href="#vf_1" id="overview-open-vf-btn" class="inline-flex items-center gap-gutter-xs hover:text-royal-blue">
                  <span class="material-symbols-outlined text-[18px] text-royal-blue">sim_card</span>
                  <span>فودافون كاش (إجمالي 18 خط)</span>
                </a>
              </td>
              <td class="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface tabular-nums">${fmt(vfTotalWallet)}</td>
              <td class="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface-variant tabular-nums">0.00 ج.م</td>
              <td class="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface tabular-nums font-semibold">${fmt(vfTotalDrawer)}</td>
              <td class="px-gutter-md py-gutter-sm font-body text-body-md text-success tabular-nums">${fmt(vfTotalProfit)}</td>
              <td class="px-gutter-md py-gutter-sm">
                <a href="#vf_1" id="overview-open-vf-link" class="inline-block px-2 py-1 rounded bg-royal-blue-tint text-royal-blue font-label text-label-sm hover:bg-light-secondary-container">عرض الخطوط (1 - 18)</a>
              </td>
            </tr>
          </tbody>
          <tfoot class="bg-navy-deep text-light-inverse-on-surface">
            <tr>
              <td class="px-gutter-md py-gutter-sm font-label text-label-lg">الإجمالي العام (Omar Store)</td>
              <td class="px-gutter-md py-gutter-sm font-label text-label-lg tabular-nums">${fmt(grandCapital)}</td>
              <td class="px-gutter-md py-gutter-sm font-label text-label-lg tabular-nums">${fmt(totalStock)}</td>
              <td class="px-gutter-md py-gutter-sm font-label text-label-lg tabular-nums">${fmt(grandDrawer)}</td>
              <td class="px-gutter-md py-gutter-sm font-label text-label-lg tabular-nums">${fmt(grandProfit)}</td>
              <td class="px-gutter-md py-gutter-sm font-label text-label-sm text-light-inverse-primary">محدّث لحظياً</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  `;
}

export function renderInventoryPage(meta) {
  const dept = state.departments[meta.id];
  const stockVal = calcStockValue(meta.id);
  const isTabbed = meta.type === "tabbed_inventory";
  const isMobiles = meta.type === "mobiles_inv";

  let items = dept.items || [];
  if (isTabbed && state.activeSubTab) {
    items = items.filter((i) => i.category === state.activeSubTab);
  }

  const stripHtml = renderFinancialStrip({
    entityType: "dept",
    entityId: meta.id,
    capitalLabel: `رأس مال ${meta.shortName || meta.name}`,
    capital: dept.capital,
    secondaryLabel: "قيمة المخزون الحالي",
    secondaryValue: stockVal,
    secondaryHint: `${dept.items.length} صنف مسجل`,
    drawerLabel: `درج نقدية ${meta.shortName || meta.name}`,
    drawer: dept.drawer,
    profit: dept.profit
  });

  const tabsHtml = isTabbed
    ? `
      <div class="flex flex-wrap items-center gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
        ${meta.tabs
          .map((tab) => {
            const active = state.activeSubTab === tab;
            return `
              <button
                type="button"
                data-subtab="${esc(tab)}"
                class="px-gutter-md py-gutter-xs rounded-full font-label text-label-md transition-colors duration-state-change ${
                  active
                    ? "bg-royal-blue text-light-on-primary"
                    : "bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low"
                }"
              >${esc(tab)}</button>
            `;
          })
          .join("")}
      </div>
    `
    : "";

  const tableRows =
    items.length === 0
      ? `
        <tr>
          <td colspan="${isMobiles ? 7 : 6}" class="px-gutter-md py-12 text-center">
            <div class="flex flex-col items-center gap-gutter-sm text-light-on-surface-variant">
              <span class="material-symbols-outlined text-[40px] text-light-outline">inventory_2</span>
              <p class="font-title text-title-md text-light-on-surface">لا توجد أصناف مسجلة حتى الآن</p>
              <p class="font-body text-body-md">اضغط على "+ إضافة جديد" أو امسح الباركود لإضافة أول صنف.</p>
            </div>
          </td>
        </tr>
      `
      : items
          .map(
            (item) => `
          <tr class="hover:bg-light-surface-container-low transition-colors duration-state-change">
            <td class="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface-variant">${esc(item.barcode || "---")}</td>
            <td class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface">${esc(item.name)}</td>
            ${isMobiles ? `<td class="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface-variant">${esc(item.specs || "---")}</td>` : ""}
            <td class="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface tabular-nums">${fmt(item.purchasePrice)}</td>
            <td class="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface tabular-nums font-semibold">${fmt(item.sellPrice)}</td>
            <td class="px-gutter-md py-gutter-sm font-body text-body-md tabular-nums">
              <span class="px-2 py-0.5 rounded-full font-label text-label-sm ${
                Number(item.qty) > 0
                  ? "bg-success-container text-on-success-container"
                  : "bg-light-error-container text-light-on-error-container"
              }">${Number(item.qty) || 0}</span>
            </td>
            <td class="px-gutter-md py-gutter-sm">
              <div class="flex items-center gap-gutter-xs">
                <button type="button" data-action="quick-sell-item" data-dept="${meta.id}" data-item-id="${item.id}" ${
                  Number(item.qty) <= 0 ? "disabled" : ""
                } class="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-royal-blue text-light-on-primary font-label text-label-sm hover:bg-light-primary disabled:opacity-40">
                  <span class="material-symbols-outlined text-[15px]">sell</span>
                  <span>بيع</span>
                </button>
                <button type="button" data-action="edit-item" data-dept="${meta.id}" data-item-id="${item.id}" class="inline-flex items-center gap-1 px-2 py-1 rounded bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:bg-light-surface-container">تعديل</button>
                <button type="button" data-action="delete-item" data-dept="${meta.id}" data-item-id="${item.id}" class="inline-flex items-center gap-1 px-2 py-1 rounded bg-light-error-container text-light-on-error-container font-label text-label-sm hover:opacity-80">حذف</button>
              </div>
            </td>
          </tr>
        `
          )
          .join("");

  return `
    ${stripHtml}
    ${tabsHtml}

    <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
      <div class="flex flex-wrap items-center gap-gutter-sm">
        <button type="button" data-action="add-item" data-dept="${meta.id}" class="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded bg-royal-blue text-light-on-primary hover:bg-light-primary font-label text-label-md">
          <span class="material-symbols-outlined text-[18px]">add</span>
          <span>+ إضافة جديد</span>
        </button>
        <button type="button" data-action="edit-capital" data-entity-type="dept" data-entity-id="${meta.id}" class="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md">
          <span class="material-symbols-outlined text-[18px]">edit</span>
          <span>تعديل رأس المال</span>
        </button>
        <button type="button" data-action="drawer-move" data-entity-type="dept" data-entity-id="${meta.id}" class="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md">
          <span class="material-symbols-outlined text-[18px]">swap_vert</span>
          <span>حركة الدرج - سحب/إيداع</span>
        </button>
      </div>

      <form id="dept-barcode-sell-form" data-dept="${meta.id}" class="flex items-center gap-gutter-xs w-full sm:w-auto">
        <input type="text" id="dept-barcode-sell-input" placeholder="بيع سريع بالباركود..." class="rounded border border-light-outline-variant bg-light-surface px-gutter-sm py-1.5 font-mono text-mono-md text-light-on-surface placeholder:text-light-outline focus:border-royal-blue focus:ring-1 focus:ring-royal-blue">
        <button type="button" data-action="camera-scan-dept" data-dept="${meta.id}" title="مسح بالكاميرا" class="px-2 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-royal-blue hover:bg-light-surface-container flex items-center justify-center">
          <span class="material-symbols-outlined text-[18px]">photo_camera</span>
        </button>
        <button type="submit" class="px-gutter-md py-1.5 rounded bg-navy-deep text-light-inverse-on-surface font-label text-label-md hover:bg-navy-surface">بيع بالباركود</button>
      </form>
    </section>

    <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-right border-collapse">
          <thead class="bg-light-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">${isMobiles ? "IMEI / الباركود" : "الباركود"}</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">${isMobiles ? "الماركة والموديل" : "اسم الصنف"}</th>
              ${isMobiles ? '<th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">المواصفات</th>' : ""}
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">سعر الشراء</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">سعر البيع</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">الكمية</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">الإجراءات</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-light-outline-variant">
            ${tableRows}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

export function renderMobileSalesPage() {
  const dept = state.departments.mobiles_sales;
  const totalSalesAmount = (dept.items || []).reduce((s, r) => s + (Number(r.salePrice) || 0), 0);

  const stripHtml = renderFinancialStrip({
    entityType: "dept",
    entityId: "mobiles_sales",
    capitalLabel: "رأس مال مبيعات التليفونات",
    capital: dept.capital,
    secondaryLabel: "إجمالي المبيعات المسجلة",
    secondaryValue: totalSalesAmount,
    secondaryHint: `${dept.items.length} عملية بيع`,
    drawerLabel: "درج مبيعات التليفونات",
    drawer: dept.drawer,
    profit: dept.profit
  });

  const rows =
    dept.items.length === 0
      ? `
        <tr>
          <td colspan="7" class="px-gutter-md py-12 text-center">
            <div class="flex flex-col items-center gap-gutter-sm text-light-on-surface-variant">
              <span class="material-symbols-outlined text-[40px] text-light-outline">point_of_sale</span>
              <p class="font-title text-title-md text-light-on-surface">لا توجد مبيعات هواتف مسجلة</p>
              <p class="font-body text-body-md">امسح باركود الهاتف أو اضغط "+ إضافة جديد" لتسجيل عملية بيع.</p>
            </div>
          </td>
        </tr>
      `
      : dept.items
          .map(
            (sale) => `
          <tr class="hover:bg-light-surface-container-low transition-colors duration-state-change">
            <td class="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface">${esc(sale.customer || "عميل نقدي")}</td>
            <td class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface">${esc(sale.deviceModel)}</td>
            <td class="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface-variant">${esc(sale.barcode || "---")}</td>
            <td class="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface tabular-nums font-semibold">${fmt(sale.salePrice)}</td>
            <td class="px-gutter-md py-gutter-sm font-label text-label-sm text-royal-blue">${esc(sale.paymentMethod || "نقدي")}</td>
            <td class="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface-variant">${esc(sale.date)}</td>
            <td class="px-gutter-md py-gutter-sm">
              <div class="flex items-center gap-gutter-xs">
                <button type="button" data-action="edit-mobile-sale" data-item-id="${sale.id}" class="px-2 py-1 rounded bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:bg-light-surface-container">تعديل</button>
                <button type="button" data-action="delete-item" data-dept="mobiles_sales" data-item-id="${sale.id}" class="px-2 py-1 rounded bg-light-error-container text-light-on-error-container font-label text-label-sm hover:opacity-80">حذف</button>
              </div>
            </td>
          </tr>
        `
          )
          .join("");

  return `
    ${stripHtml}

    <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
      <div class="flex flex-wrap items-center gap-gutter-sm">
        <button type="button" data-action="add-mobile-sale" class="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded bg-royal-blue text-light-on-primary hover:bg-light-primary font-label text-label-md">
          <span class="material-symbols-outlined text-[18px]">add</span>
          <span>+ إضافة جديد</span>
        </button>
        <button type="button" data-action="edit-capital" data-entity-type="dept" data-entity-id="mobiles_sales" class="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md">
          <span class="material-symbols-outlined text-[18px]">edit</span>
          <span>تعديل رأس المال</span>
        </button>
        <button type="button" data-action="drawer-move" data-entity-type="dept" data-entity-id="mobiles_sales" class="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md">
          <span class="material-symbols-outlined text-[18px]">swap_vert</span>
          <span>حركة الدرج - سحب/إيداع</span>
        </button>
      </div>

      <form id="mobile-sale-barcode-form" class="flex items-center gap-gutter-xs w-full sm:w-auto">
        <input type="text" id="mobile-sale-barcode-input" placeholder="امسح IMEI / باركود الهاتف..." class="rounded border border-light-outline-variant bg-light-surface px-gutter-sm py-1.5 font-mono text-mono-md text-light-on-surface placeholder:text-light-outline focus:border-royal-blue focus:ring-1 focus:ring-royal-blue">
        <button type="button" id="ms-camera-scan-btn-bar" title="مسح بالكاميرا" class="px-2 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-royal-blue hover:bg-light-surface-container flex items-center justify-center">
          <span class="material-symbols-outlined text-[18px]">photo_camera</span>
        </button>
        <button type="submit" class="px-gutter-md py-1.5 rounded bg-navy-deep text-light-inverse-on-surface font-label text-label-md hover:bg-navy-surface">بيع بالباركود</button>
      </form>
    </section>

    <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-right border-collapse">
          <thead class="bg-light-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">اسم / هاتف العميل</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">الموديل</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">IMEI / الباركود</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">سعر البيع</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">طريقة الدفع</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">التاريخ</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">الإجراءات</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-light-outline-variant">
            ${rows}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

export function renderVodafoneLinePage(meta) {
  const line = meta.line;
  const totalTxVolume = (line.transactions || []).reduce((s, t) => s + (Number(t.amount) || 0), 0);

  const stripHtml = renderFinancialStrip({
    entityType: "vf",
    entityId: line.id,
    capitalLabel: `رصيد المحفظة / رأس مال ${line.name}`,
    capital: line.capital,
    secondaryLabel: "إجمالي حجم العمليات",
    secondaryValue: totalTxVolume,
    secondaryHint: `${line.transactions.length} عملية مسجلة`,
    drawerLabel: `درج نقدية ${line.name}`,
    drawer: line.drawer,
    profit: line.profit
  });

  const rows =
    line.transactions.length === 0
      ? `
        <tr>
          <td colspan="7" class="px-gutter-md py-12 text-center">
            <div class="flex flex-col items-center gap-gutter-sm text-light-on-surface-variant">
              <span class="material-symbols-outlined text-[40px] text-light-outline">sim_card</span>
              <p class="font-title text-title-md text-light-on-surface">لا توجد عمليات مسجلة على ${esc(line.name)}</p>
              <p class="font-body text-body-md">ابدأ بتسجيل عملية "تحويل / إرسال" أو "استلام / سحب" أو اضغط "+ إضافة جديد".</p>
            </div>
          </td>
        </tr>
      `
      : line.transactions
          .map((tx) => {
            const isOut = tx.txType === "transfer";
            return `
              <tr class="hover:bg-light-surface-container-low transition-colors duration-state-change">
                <td class="px-gutter-md py-gutter-sm">
                  <span class="px-2 py-0.5 rounded-full font-label text-label-sm ${
                    isOut ? "bg-royal-blue-tint text-royal-blue" : "bg-success-container text-on-success-container"
                  }">
                    ${isOut ? "تحويل / إرسال" : "استلام / سحب"}
                  </span>
                </td>
                <td class="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface">${esc(tx.targetPhone || "---")}</td>
                <td class="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface tabular-nums font-semibold">${fmt(tx.amount)}</td>
                <td class="px-gutter-md py-gutter-sm font-body text-body-md text-success tabular-nums">${fmt(tx.fee)}</td>
                <td class="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface-variant">${esc(tx.notes || "---")}</td>
                <td class="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface-variant">${esc(tx.date)}</td>
                <td class="px-gutter-md py-gutter-sm">
                  <div class="flex items-center gap-gutter-xs">
                    <button type="button" data-action="edit-vf-tx" data-line-id="${line.id}" data-tx-id="${tx.id}" class="px-2 py-1 rounded bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:bg-light-surface-container">تعديل</button>
                    <button type="button" data-action="delete-vf-tx" data-line-id="${line.id}" data-tx-id="${tx.id}" class="px-2 py-1 rounded bg-light-error-container text-light-on-error-container font-label text-label-sm hover:opacity-80">حذف</button>
                  </div>
                </td>
              </tr>
            `;
          })
          .join("");

  return `
    ${stripHtml}

    <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
      <div class="flex flex-wrap items-center gap-gutter-sm">
        <button type="button" data-action="add-vf-tx" data-line-id="${line.id}" data-tx-type="transfer" class="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded bg-royal-blue text-light-on-primary hover:bg-light-primary font-label text-label-md">
          <span class="material-symbols-outlined text-[18px]">send</span>
          <span>تحويل / إرسال</span>
        </button>
        <button type="button" data-action="add-vf-tx" data-line-id="${line.id}" data-tx-type="receive" class="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded bg-success text-on-success hover:opacity-90 font-label text-label-md">
          <span class="material-symbols-outlined text-[18px]">call_received</span>
          <span>استلام / سحب</span>
        </button>
        <button type="button" data-action="add-vf-tx" data-line-id="${line.id}" data-tx-type="transfer" class="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md">
          <span class="material-symbols-outlined text-[18px]">add</span>
          <span>+ إضافة جديد</span>
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-gutter-sm">
        <button type="button" data-action="edit-vf-phone" data-line-id="${line.id}" class="inline-flex items-center gap-gutter-xs px-gutter-sm py-2 rounded bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:bg-light-surface-container">
          <span class="material-symbols-outlined text-[16px]">call</span>
          <span>${line.phoneNumber ? "تعديل الرقم: " + esc(line.phoneNumber) : "تعيين رقم الخط"}</span>
        </button>
        <button type="button" data-action="edit-capital" data-entity-type="vf" data-entity-id="${line.id}" class="inline-flex items-center gap-gutter-xs px-gutter-sm py-2 rounded bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:bg-light-surface-container">تعديل رأس المال</button>
        <button type="button" data-action="drawer-move" data-entity-type="vf" data-entity-id="${line.id}" class="inline-flex items-center gap-gutter-xs px-gutter-sm py-2 rounded bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:bg-light-surface-container">حركة الدرج - سحب/إيداع</button>
      </div>
    </section>

    <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-right border-collapse">
          <thead class="bg-light-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">نوع العملية</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">رقم العميل</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">المبلغ</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">العمولة / الربح</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">ملاحظات</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">التاريخ</th>
              <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">الإجراءات</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-light-outline-variant">
            ${rows}
          </tbody>
        </table>
      </div>
    </section>
  `;
}
