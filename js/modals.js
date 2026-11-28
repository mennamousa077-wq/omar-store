import {
  DEPARTMENTS,
  state,
  fmt,
  esc,
  uid,
  showToast,
  saveState,
  getCurrentDeptMeta
} from "./state.js";
import { openCameraScanner, playScanBeep } from "./barcode.js";

let rerenderCallback = () => {};

export function setModalRerender(cb) {
  rerenderCallback = cb;
}

export function openModal(title, bodyHtml, onMount) {
  const backdrop = document.getElementById("modal-backdrop");
  const panel = document.getElementById("modal-panel");
  if (!backdrop || !panel) return;

  panel.className =
    "bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-xl w-full max-w-lg overflow-hidden modal-enter";
  panel.innerHTML = `
    <header class="px-gutter-lg py-gutter-md bg-navy-deep text-light-inverse-on-surface flex items-center justify-between">
      <h3 class="font-headline text-title-lg">${esc(title)}</h3>
      <button type="button" id="modal-close-btn" class="w-8 h-8 rounded flex items-center justify-center hover:bg-navy-surface" aria-label="إغلاق">
        <span class="material-symbols-outlined text-[20px]">close</span>
      </button>
    </header>
    <div class="p-gutter-lg">${bodyHtml}</div>
  `;
  backdrop.classList.remove("hidden");
  document.getElementById("modal-close-btn").addEventListener("click", closeModal);
  if (onMount) onMount(panel);
}

export function closeModal() {
  const backdrop = document.getElementById("modal-backdrop");
  if (backdrop) backdrop.classList.add("hidden");
}

function getEntity(entityType, entityId) {
  if (entityType === "vf") {
    return state.vodafoneLines.find((l) => l.id === entityId);
  }
  return state.departments[entityId];
}

export function openEditCapitalModal(entityType, entityId) {
  const entity = getEntity(entityType, entityId);
  if (!entity) return;

  openModal(
    "تعديل رأس المال",
    `
      <form id="capital-form" class="flex flex-col gap-gutter-md">
        <label class="flex flex-col gap-gutter-xs">
          <span class="font-label text-label-md text-light-on-surface">رأس المال الحالي / المخصص (ج.م)</span>
          <input id="capital-input" type="number" step="0.01" min="0" value="${Number(entity.capital) || 0}" required class="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md tabular-nums focus:border-royal-blue focus:ring-1 focus:ring-royal-blue">
        </label>
        <div class="flex items-center justify-end gap-gutter-sm pt-gutter-sm">
          <button type="button" id="cancel-modal" class="px-gutter-md py-2 rounded border border-light-outline-variant font-label text-label-md">إلغاء</button>
          <button type="submit" class="px-gutter-md py-2 rounded bg-royal-blue text-light-on-primary font-label text-label-md">حفظ رأس المال</button>
        </div>
      </form>
    `,
    (panel) => {
      panel.querySelector("#cancel-modal").addEventListener("click", closeModal);
      panel.querySelector("#capital-form").addEventListener("submit", (e) => {
        e.preventDefault();
        entity.capital = parseFloat(panel.querySelector("#capital-input").value) || 0;
        saveState();
        closeModal();
        showToast("تم تحديث رأس المال بنجاح", "success");
        rerenderCallback();
      });
    }
  );
}

export function openDrawerMoveModal(entityType, entityId) {
  const entity = getEntity(entityType, entityId);
  if (!entity) return;

  openModal(
    "حركة الدرج - سحب / إيداع",
    `
      <form id="drawer-form" class="flex flex-col gap-gutter-md">
        <div class="p-gutter-sm rounded bg-light-surface-container-low flex items-center justify-between">
          <span class="font-label text-label-md text-light-on-surface-variant">الرصيد الحالي في الدرج:</span>
          <span class="font-headline text-title-md text-light-on-surface tabular-nums">${fmt(entity.drawer)}</span>
        </div>
        <label class="flex flex-col gap-gutter-xs">
          <span class="font-label text-label-md text-light-on-surface">نوع الحركة</span>
          <select id="drawer-type" class="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md">
            <option value="deposit">إيداع في الدرج (+)</option>
            <option value="withdraw">سحب / مصروفات من الدرج (-)</option>
          </select>
        </label>
        <label class="flex flex-col gap-gutter-xs">
          <span class="font-label text-label-md text-light-on-surface">المبلغ (ج.م)</span>
          <input id="drawer-amount" type="number" step="0.01" min="0.01" required placeholder="0.00" class="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md tabular-nums">
        </label>
        <label class="flex flex-col gap-gutter-xs">
          <span class="font-label text-label-md text-light-on-surface">البيان / الملاحظة</span>
          <input id="drawer-note" type="text" placeholder="مثال: مصروفات محل، توريد نقدية..." class="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md">
        </label>
        <div class="flex items-center justify-end gap-gutter-sm pt-gutter-sm">
          <button type="button" id="cancel-modal" class="px-gutter-md py-2 rounded border border-light-outline-variant font-label text-label-md">إلغاء</button>
          <button type="submit" class="px-gutter-md py-2 rounded bg-royal-blue text-light-on-primary font-label text-label-md">تنفيذ الحركة</button>
        </div>
      </form>
    `,
    (panel) => {
      panel.querySelector("#cancel-modal").addEventListener("click", closeModal);
      panel.querySelector("#drawer-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const moveType = panel.querySelector("#drawer-type").value;
        const amount = parseFloat(panel.querySelector("#drawer-amount").value) || 0;
        const note = panel.querySelector("#drawer-note").value.trim();
        if (moveType === "withdraw") {
          entity.drawer = (Number(entity.drawer) || 0) - amount;
        } else {
          entity.drawer = (Number(entity.drawer) || 0) + amount;
        }
        entity.drawerLogs = entity.drawerLogs || [];
        entity.drawerLogs.unshift({
          id: uid(),
          type: moveType,
          amount,
          note,
          date: new Date().toLocaleString("en-GB")
        });
        saveState();
        closeModal();
        showToast("تم تسجيل حركة الدرج بنجاح", "success");
        rerenderCallback();
      });
    }
  );
}

export function openDrawerLogsModal(entityType, entityId) {
  const entity = getEntity(entityType, entityId);
  if (!entity) return;
  const logs = entity.drawerLogs || [];

  const logsHtml =
    logs.length === 0
      ? `<p class="font-body text-body-md text-light-on-surface-variant text-center py-6">لا توجد حركات مسجلة في هذا الدرج حتى الآن.</p>`
      : `<div class="max-h-72 overflow-y-auto divide-y divide-light-outline-variant">
          ${logs
            .map(
              (log) => `
            <div class="py-2.5 flex items-center justify-between gap-2">
              <div>
                <span class="px-2 py-0.5 rounded-full font-label text-label-sm ${
                  log.type === "deposit"
                    ? "bg-success-container text-on-success-container"
                    : "bg-light-error-container text-light-on-error-container"
                }">${log.type === "deposit" ? "إيداع" : "سحب / مصروف"}</span>
                <p class="font-body text-body-md text-light-on-surface mt-1">${esc(log.note || "---")}</p>
                <span class="font-mono text-label-sm text-light-on-surface-variant">${esc(log.date)}</span>
              </div>
              <span class="font-headline text-title-md tabular-nums ${
                log.type === "deposit" ? "text-success" : "text-light-error"
              }">${log.type === "deposit" ? "+" : "-"}${fmt(log.amount)}</span>
            </div>
          `
            )
            .join("")}
        </div>`;

  openModal("سجل حركات الدرج", logsHtml, () => {});
}

export function openConfirmModal(title, message, onConfirm) {
  openModal(
    title,
    `
      <div class="flex flex-col gap-gutter-md">
        <p class="font-body text-body-lg text-light-on-surface">${esc(message)}</p>
        <div class="flex items-center justify-end gap-gutter-sm pt-gutter-sm">
          <button type="button" id="cancel-modal" class="px-gutter-md py-2 rounded border border-light-outline-variant font-label text-label-md">إلغاء</button>
          <button type="button" id="confirm-modal-btn" class="px-gutter-md py-2 rounded bg-light-error text-light-on-error font-label text-label-md">تأكيد الحذف / التنفيذ</button>
        </div>
      </div>
    `,
    (panel) => {
      panel.querySelector("#cancel-modal").addEventListener("click", closeModal);
      panel.querySelector("#confirm-modal-btn").addEventListener("click", () => {
        onConfirm();
        closeModal();
      });
    }
  );
}

export function openItemModal(deptId, existingItem = null, prefillBarcode = "") {
  const meta = DEPARTMENTS.find((d) => d.id === deptId);
  if (!meta) return;
  const isMobiles = meta.type === "mobiles_inv";
  const isTabbed = meta.type === "tabbed_inventory";

  openModal(
    existingItem ? "تعديل الصنف" : "إضافة صنف جديد",
    `
      <form id="item-form" class="flex flex-col gap-gutter-md">
        ${
          isTabbed
            ? `
          <label class="flex flex-col gap-gutter-xs">
            <span class="font-label text-label-md text-light-on-surface">التصنيف</span>
            <select id="item-category" class="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md">
              ${meta.tabs
                .map(
                  (t) =>
                    `<option value="${esc(t)}" ${
                      (existingItem ? existingItem.category === t : state.activeSubTab === t) ? "selected" : ""
                    }>${esc(t)}</option>`
                )
                .join("")}
            </select>
          </label>
        `
            : ""
        }
        <label class="flex flex-col gap-gutter-xs">
          <span class="font-label text-label-md text-light-on-surface">${isMobiles ? "IMEI / الباركود" : "الباركود"}</span>
          <div class="flex items-center gap-gutter-xs">
            <input id="item-barcode" type="text" value="${esc(existingItem ? existingItem.barcode : prefillBarcode)}" placeholder="امسح أو اكتب الباركود..." class="flex-1 rounded border border-light-outline-variant px-gutter-md py-2 font-mono text-mono-md">
            <button type="button" id="item-camera-scan-btn" title="مسح بالكاميرا" class="px-gutter-sm py-2 rounded border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container text-royal-blue flex items-center justify-center">
              <span class="material-symbols-outlined text-[20px]">photo_camera</span>
            </button>
          </div>
        </label>
        <label class="flex flex-col gap-gutter-xs">
          <span class="font-label text-label-md text-light-on-surface">${isMobiles ? "الماركة والموديل" : "اسم الصنف"}</span>
          <input id="item-name" type="text" required value="${esc(existingItem ? existingItem.name : "")}" placeholder="${
      isMobiles ? "مثال: Samsung A55 5G" : "أدخل اسم الصنف"
    }" class="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md">
        </label>
        ${
          isMobiles
            ? `
          <label class="flex flex-col gap-gutter-xs">
            <span class="font-label text-label-md text-light-on-surface">المواصفات (الذاكرة / اللون)</span>
            <input id="item-specs" type="text" value="${esc(existingItem ? existingItem.specs : "")}" placeholder="مثال: 256GB - أسود" class="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md">
          </label>
        `
            : ""
        }
        <div class="grid grid-cols-3 gap-gutter-sm">
          <label class="flex flex-col gap-gutter-xs">
            <span class="font-label text-label-sm text-light-on-surface">سعر الشراء</span>
            <input id="item-buy" type="number" step="0.01" min="0" required value="${
              existingItem ? existingItem.purchasePrice : ""
            }" placeholder="0.00" class="rounded border border-light-outline-variant px-gutter-sm py-2 font-body text-body-md tabular-nums">
          </label>
          <label class="flex flex-col gap-gutter-xs">
            <span class="font-label text-label-sm text-light-on-surface">سعر البيع</span>
            <input id="item-sell" type="number" step="0.01" min="0" required value="${
              existingItem ? existingItem.sellPrice : ""
            }" placeholder="0.00" class="rounded border border-light-outline-variant px-gutter-sm py-2 font-body text-body-md tabular-nums">
          </label>
          <label class="flex flex-col gap-gutter-xs">
            <span class="font-label text-label-sm text-light-on-surface">الكمية</span>
            <input id="item-qty" type="number" min="0" required value="${
              existingItem ? existingItem.qty : "1"
            }" class="rounded border border-light-outline-variant px-gutter-sm py-2 font-body text-body-md tabular-nums">
          </label>
        </div>
        <div class="flex items-center justify-end gap-gutter-sm pt-gutter-sm">
          <button type="button" id="cancel-modal" class="px-gutter-md py-2 rounded border border-light-outline-variant font-label text-label-md">إلغاء</button>
          <button type="submit" class="px-gutter-md py-2 rounded bg-royal-blue text-light-on-primary font-label text-label-md">${
            existingItem ? "حفظ التعديلات" : "إضافة للمخزون"
          }</button>
        </div>
      </form>
    `,
    (panel) => {
      panel.querySelector("#cancel-modal").addEventListener("click", closeModal);
      panel.querySelector("#item-camera-scan-btn")?.addEventListener("click", () => {
        openCameraScanner((code) => {
          const input = panel.querySelector("#item-barcode");
          if (input) input.value = code;
        });
      });
      panel.querySelector("#item-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const dept = state.departments[deptId];
        const payload = {
          id: existingItem ? existingItem.id : uid(),
          category: isTabbed ? panel.querySelector("#item-category").value : "",
          barcode: panel.querySelector("#item-barcode").value.trim(),
          name: panel.querySelector("#item-name").value.trim(),
          specs: isMobiles ? panel.querySelector("#item-specs").value.trim() : "",
          purchasePrice: parseFloat(panel.querySelector("#item-buy").value) || 0,
          sellPrice: parseFloat(panel.querySelector("#item-sell").value) || 0,
          qty: parseInt(panel.querySelector("#item-qty").value, 10) || 0
        };
        if (existingItem) {
          const idx = dept.items.findIndex((i) => i.id === existingItem.id);
          if (idx !== -1) dept.items[idx] = payload;
        } else {
          dept.items.unshift(payload);
        }
        saveState();
        closeModal();
        showToast(existingItem ? "تم تعديل الصنف" : "تمت إضافة الصنف بنجاح", "success");
        rerenderCallback();
      });
    }
  );
}

export function openMobileSaleModal(existingSale = null, prefill = {}) {
  openModal(
    existingSale ? "تعديل عملية بيع هاتف" : "تسجيل بيع هاتف جديد",
    `
      <form id="mobile-sale-form" class="flex flex-col gap-gutter-md">
        <label class="flex flex-col gap-gutter-xs">
          <span class="font-label text-label-md text-light-on-surface">اسم / هاتف العميل</span>
          <input id="ms-customer" type="text" value="${esc(
            existingSale ? existingSale.customer : ""
          )}" placeholder="اسم العميل أو رقم هاتفه" class="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md">
        </label>
        <label class="flex flex-col gap-gutter-xs">
          <span class="font-label text-label-md text-light-on-surface">IMEI / الباركود</span>
          <div class="flex items-center gap-gutter-xs">
            <input id="ms-barcode" type="text" value="${esc(
              existingSale ? existingSale.barcode : prefill.barcode || ""
            )}" placeholder="امسح IMEI أو الباركود" class="flex-1 rounded border border-light-outline-variant px-gutter-md py-2 font-mono text-mono-md">
            <button type="button" id="ms-camera-scan-btn" title="مسح بالكاميرا" class="px-gutter-sm py-2 rounded border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container text-royal-blue flex items-center justify-center">
              <span class="material-symbols-outlined text-[20px]">photo_camera</span>
            </button>
          </div>
        </label>
        <label class="flex flex-col gap-gutter-xs">
          <span class="font-label text-label-md text-light-on-surface">موديل الهاتف</span>
          <input id="ms-model" type="text" required value="${esc(
            existingSale ? existingSale.deviceModel : prefill.deviceModel || ""
          )}" placeholder="مثال: iPhone 15 Pro" class="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md">
        </label>
        <div class="grid grid-cols-2 gap-gutter-sm">
          <label class="flex flex-col gap-gutter-xs">
            <span class="font-label text-label-md text-light-on-surface">سعر البيع (ج.م)</span>
            <input id="ms-price" type="number" step="0.01" min="0" required value="${
              existingSale ? existingSale.salePrice : prefill.salePrice || ""
            }" class="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md tabular-nums">
          </label>
          <label class="flex flex-col gap-gutter-xs">
            <span class="font-label text-label-md text-light-on-surface">طريقة الدفع</span>
            <select id="ms-pay" class="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md">
              <option value="نقدي" ${existingSale && existingSale.paymentMethod === "نقدي" ? "selected" : ""}>نقدي (في الدرج)</option>
              <option value="تحويل بنكي / إنستاباي" ${
                existingSale && existingSale.paymentMethod === "تحويل بنكي / إنستاباي" ? "selected" : ""
              }>تحويل بنكي / إنستاباي</option>
              <option value="فودافون كاش" ${
                existingSale && existingSale.paymentMethod === "فودافون كاش" ? "selected" : ""
              }>فودافون كاش</option>
            </select>
          </label>
        </div>
        <div class="flex items-center justify-end gap-gutter-sm pt-gutter-sm">
          <button type="button" id="cancel-modal" class="px-gutter-md py-2 rounded border border-light-outline-variant font-label text-label-md">إلغاء</button>
          <button type="submit" class="px-gutter-md py-2 rounded bg-royal-blue text-light-on-primary font-label text-label-md">تأكيد وحفظ البيع</button>
        </div>
      </form>
    `,
    (panel) => {
      panel.querySelector("#cancel-modal").addEventListener("click", closeModal);
      panel.querySelector("#ms-camera-scan-btn")?.addEventListener("click", () => {
        openCameraScanner((code) => {
          const input = panel.querySelector("#ms-barcode");
          if (input) input.value = code;
        });
      });
      panel.querySelector("#mobile-sale-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const dept = state.departments.mobiles_sales;
        const salePrice = parseFloat(panel.querySelector("#ms-price").value) || 0;
        const payload = {
          id: existingSale ? existingSale.id : uid(),
          customer: panel.querySelector("#ms-customer").value.trim() || "عميل نقدي",
          barcode: panel.querySelector("#ms-barcode").value.trim(),
          deviceModel: panel.querySelector("#ms-model").value.trim(),
          salePrice,
          paymentMethod: panel.querySelector("#ms-pay").value,
          date: existingSale ? existingSale.date : new Date().toLocaleDateString("en-GB")
        };
        if (existingSale) {
          const idx = dept.items.findIndex((s) => s.id === existingSale.id);
          const diff = salePrice - (Number(existingSale.salePrice) || 0);
          dept.drawer = (Number(dept.drawer) || 0) + diff;
          if (idx !== -1) dept.items[idx] = payload;
        } else {
          dept.items.unshift(payload);
          dept.drawer = (Number(dept.drawer) || 0) + salePrice;
          if (prefill.purchasePrice !== undefined) {
            dept.profit = (Number(dept.profit) || 0) + (salePrice - (Number(prefill.purchasePrice) || 0));
          }
        }
        saveState();
        closeModal();
        showToast("تم تسجيل عملية البيع وإضافة المبلغ لدرج مبيعات التليفونات", "success");
        rerenderCallback();
      });
    }
  );
}

export function openVfTxModal(lineId, defaultType = "transfer", existingTx = null) {
  const line = state.vodafoneLines.find((l) => l.id === lineId);
  if (!line) return;
  const typeVal = existingTx ? existingTx.txType : defaultType;

  openModal(
    existingTx ? `تعديل عملية — ${line.name}` : `عملية جديدة — ${line.name}`,
    `
      <form id="vf-tx-form" class="flex flex-col gap-gutter-md">
        <label class="flex flex-col gap-gutter-xs">
          <span class="font-label text-label-md text-light-on-surface">نوع العملية</span>
          <select id="vf-tx-type" class="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md">
            <option value="transfer" ${typeVal === "transfer" ? "selected" : ""}>تحويل / إرسال (خصم من المحفظة + إضافة للدرج)</option>
            <option value="receive" ${typeVal === "receive" ? "selected" : ""}>استلام / سحب (إضافة للمحفظة + خصم من الدرج)</option>
          </select>
        </label>
        <label class="flex flex-col gap-gutter-xs">
          <span class="font-label text-label-md text-light-on-surface">رقم العميل</span>
          <input id="vf-tx-phone" type="tel" value="${esc(
            existingTx ? existingTx.targetPhone : ""
          )}" placeholder="010xxxxxxxx" class="rounded border border-light-outline-variant px-gutter-md py-2 font-mono text-mono-md">
        </label>
        <div class="grid grid-cols-2 gap-gutter-sm">
          <label class="flex flex-col gap-gutter-xs">
            <span class="font-label text-label-md text-light-on-surface">المبلغ (ج.م)</span>
            <input id="vf-tx-amount" type="number" step="0.01" min="0.01" required value="${
              existingTx ? existingTx.amount : ""
            }" class="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md tabular-nums">
          </label>
          <label class="flex flex-col gap-gutter-xs">
            <span class="font-label text-label-md text-light-on-surface">العمولة / الربح (ج.م)</span>
            <input id="vf-tx-fee" type="number" step="0.01" min="0" value="${
              existingTx ? existingTx.fee : "0"
            }" class="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md tabular-nums">
          </label>
        </div>
        <label class="flex flex-col gap-gutter-xs">
          <span class="font-label text-label-md text-light-on-surface">ملاحظات</span>
          <input id="vf-tx-notes" type="text" value="${esc(
            existingTx ? existingTx.notes : ""
          )}" placeholder="اختياري" class="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md">
        </label>
        <div class="flex items-center justify-end gap-gutter-sm pt-gutter-sm">
          <button type="button" id="cancel-modal" class="px-gutter-md py-2 rounded border border-light-outline-variant font-label text-label-md">إلغاء</button>
          <button type="submit" class="px-gutter-md py-2 rounded bg-royal-blue text-light-on-primary font-label text-label-md">حفظ العملية</button>
        </div>
      </form>
    `,
    (panel) => {
      panel.querySelector("#cancel-modal").addEventListener("click", closeModal);
      panel.querySelector("#vf-tx-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const txType = panel.querySelector("#vf-tx-type").value;
        const amount = parseFloat(panel.querySelector("#vf-tx-amount").value) || 0;
        const fee = parseFloat(panel.querySelector("#vf-tx-fee").value) || 0;
        const payload = {
          id: existingTx ? existingTx.id : uid(),
          txType,
          targetPhone: panel.querySelector("#vf-tx-phone").value.trim(),
          amount,
          fee,
          notes: panel.querySelector("#vf-tx-notes").value.trim(),
          date: existingTx ? existingTx.date : new Date().toLocaleString("en-GB")
        };

        if (!existingTx) {
          if (txType === "transfer") {
            line.capital = (Number(line.capital) || 0) - amount;
            line.drawer = (Number(line.drawer) || 0) + amount + fee;
          } else {
            line.capital = (Number(line.capital) || 0) + amount;
            line.drawer = (Number(line.drawer) || 0) - amount + fee;
          }
          line.profit = (Number(line.profit) || 0) + fee;
          line.transactions.unshift(payload);
        } else {
          const idx = line.transactions.findIndex((t) => t.id === existingTx.id);
          if (idx !== -1) line.transactions[idx] = payload;
        }
        saveState();
        closeModal();
        showToast(`تم تسجيل العملية في ${line.name}`, "success");
        rerenderCallback();
      });
    }
  );
}

export function openVfPhoneModal(lineId) {
  const line = state.vodafoneLines.find((l) => l.id === lineId);
  if (!line) return;

  openModal(
    `تعيين رقم ${line.name}`,
    `
      <form id="vf-phone-form" class="flex flex-col gap-gutter-md">
        <label class="flex flex-col gap-gutter-xs">
          <span class="font-label text-label-md text-light-on-surface">رقم الهاتف</span>
          <input id="vf-phone-input" type="tel" value="${esc(
            line.phoneNumber
          )}" placeholder="010xxxxxxxx" class="rounded border border-light-outline-variant px-gutter-md py-2 font-mono text-mono-md">
        </label>
        <div class="flex items-center justify-end gap-gutter-sm">
          <button type="button" id="cancel-modal" class="px-gutter-md py-2 rounded border border-light-outline-variant font-label text-label-md">إلغاء</button>
          <button type="submit" class="px-gutter-md py-2 rounded bg-royal-blue text-light-on-primary font-label text-label-md">حفظ الرقم</button>
        </div>
      </form>
    `,
    (panel) => {
      panel.querySelector("#cancel-modal").addEventListener("click", closeModal);
      panel.querySelector("#vf-phone-form").addEventListener("submit", (e) => {
        e.preventDefault();
        line.phoneNumber = panel.querySelector("#vf-phone-input").value.trim();
        saveState();
        closeModal();
        showToast("تم حفظ رقم الخط", "success");
        rerenderCallback();
      });
    }
  );
}

export function executeQuickSell(deptId, itemId) {
  const dept = state.departments[deptId];
  if (!dept) return;
  const item = dept.items.find((i) => i.id === itemId);
  if (!item || Number(item.qty) <= 0) {
    showToast("الكمية غير متوفرة في المخزون", "error");
    return;
  }
  item.qty = Number(item.qty) - 1;
  const sell = Number(item.sellPrice) || 0;
  const buy = Number(item.purchasePrice) || 0;
  dept.drawer = (Number(dept.drawer) || 0) + sell;
  dept.profit = (Number(dept.profit) || 0) + (sell - buy);
  saveState();
  playScanBeep(true);
  showToast(`تم بيع "${item.name}" وإضافة ${fmt(sell)} إلى درج القسم`, "success");
  rerenderCallback();
}

export function handleBarcodeScan(code, targetDeptId = null) {
  const trimmed = (code || "").trim();
  if (!trimmed) return;

  const searchDepts = targetDeptId
    ? [targetDeptId]
    : ["accessories", "chargers_cables", "headphones", "speakers", "screens"];

  for (const dId of searchDepts) {
    const dept = state.departments[dId];
    if (!dept || !dept.items) continue;
    const found = dept.items.find(
      (i) => i.barcode && i.barcode.toLowerCase() === trimmed.toLowerCase()
    );
    if (found) {
      executeQuickSell(dId, found.id);
      return;
    }
  }

  const currentMeta = getCurrentDeptMeta();
  if (["inventory", "mobiles_inv", "tabbed_inventory"].includes(currentMeta.type)) {
    openItemModal(currentMeta.id, null, trimmed);
  } else if (currentMeta.type === "mobiles_sales") {
    openMobileSaleModal(null, { barcode: trimmed });
  } else {
    playScanBeep(false);
    showToast(`لم يتم العثور على باركود: ${trimmed}`, "error");
  }
}
