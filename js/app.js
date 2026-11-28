import {
  state,
  createInitialData,
  saveState,
  saveLocalOnly,
  applyRemoteData,
  updateSyncBadge,
  getCurrentDeptMeta,
  isValidPageId,
  showToast
} from "./state.js";
import {
  renderSidebar,
  renderOverviewPage,
  renderInventoryPage,
  renderMobileSalesPage,
  renderVodafoneLinePage
} from "./render.js";
import {
  setModalRerender,
  openEditCapitalModal,
  openDrawerMoveModal,
  openDrawerLogsModal,
  openConfirmModal,
  openItemModal,
  openMobileSaleModal,
  openVfTxModal,
  openVfPhoneModal,
  executeQuickSell,
  handleBarcodeScan
} from "./modals.js";
import { initFirebaseSync } from "./firebase-service.js";
import { initHardwareScannerListener, openCameraScanner } from "./barcode.js";

function syncSubTabForPage(meta) {
  if (meta && meta.tabs && meta.tabs.length > 0) {
    if (!meta.tabs.includes(state.activeSubTab)) {
      state.activeSubTab = meta.tabs[0];
    }
  } else {
    state.activeSubTab = "";
  }
}

export function navigateTo(pageId, updateHash = true) {
  if (!isValidPageId(pageId)) pageId = "overview";
  state.activePage = pageId;
  if (pageId.startsWith("vf_")) {
    state.vfMenuExpanded = true;
  }
  const meta = getCurrentDeptMeta();
  syncSubTabForPage(meta);
  saveLocalOnly();

  if (updateHash && window.location.hash !== `#${pageId}`) {
    window.location.hash = `#${pageId}`;
  }
  render();
}

function attachEvents() {
  const main = document.getElementById("main-content");
  if (!main) return;

  main.querySelectorAll("[data-nav-id]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      navigateTo(el.getAttribute("data-nav-id"));
    });
  });

  const openVfBtn = main.querySelector("#overview-open-vf-btn");
  const openVfLink = main.querySelector("#overview-open-vf-link");
  [openVfBtn, openVfLink].forEach((el) => {
    if (el) {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        state.vfMenuExpanded = true;
        navigateTo("vf_1");
      });
    }
  });

  main.querySelectorAll("[data-subtab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeSubTab = btn.getAttribute("data-subtab");
      saveLocalOnly();
      render();
    });
  });

  main.querySelectorAll('[data-action="edit-capital"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      openEditCapitalModal(btn.getAttribute("data-entity-type"), btn.getAttribute("data-entity-id"));
    });
  });

  main.querySelectorAll('[data-action="drawer-move"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      openDrawerMoveModal(btn.getAttribute("data-entity-type"), btn.getAttribute("data-entity-id"));
    });
  });

  main.querySelectorAll('[data-action="drawer-logs"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      openDrawerLogsModal(btn.getAttribute("data-entity-type"), btn.getAttribute("data-entity-id"));
    });
  });

  main.querySelectorAll('[data-action="reset-drawer"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-entity-id");
      openConfirmModal(
        "تصفير درج النقدية",
        "هل أنت متأكد من تصفير رصيد درج النقدية لهذا القسم إلى 0.00 ج.م؟",
        () => {
          state.departments[id].drawer = 0;
          saveState();
          showToast("تم تصفير الدرج بنجاح", "success");
          render();
        }
      );
    });
  });

  main.querySelectorAll('[data-action="add-item"]').forEach((btn) => {
    btn.addEventListener("click", () => openItemModal(btn.getAttribute("data-dept")));
  });

  main.querySelectorAll('[data-action="edit-item"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      const deptId = btn.getAttribute("data-dept");
      const itemId = btn.getAttribute("data-item-id");
      const item = state.departments[deptId].items.find((i) => i.id === itemId);
      if (item) openItemModal(deptId, item);
    });
  });

  main.querySelectorAll('[data-action="delete-item"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      const deptId = btn.getAttribute("data-dept");
      const itemId = btn.getAttribute("data-item-id");
      openConfirmModal("تأكيد الحذف", "هل أنت متأكد من حذف هذا السجل نهائياً؟", () => {
        state.departments[deptId].items = state.departments[deptId].items.filter((i) => i.id !== itemId);
        saveState();
        showToast("تم الحذف بنجاح", "success");
        render();
      });
    });
  });

  main.querySelectorAll('[data-action="quick-sell-item"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      executeQuickSell(btn.getAttribute("data-dept"), btn.getAttribute("data-item-id"));
    });
  });

  const deptBarcodeForm = main.querySelector("#dept-barcode-sell-form");
  if (deptBarcodeForm) {
    deptBarcodeForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = main.querySelector("#dept-barcode-sell-input");
      handleBarcodeScan(input.value, deptBarcodeForm.getAttribute("data-dept"));
      input.value = "";
    });
  }

  main.querySelectorAll('[data-action="camera-scan-dept"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      const deptId = btn.getAttribute("data-dept");
      openCameraScanner((code) => handleBarcodeScan(code, deptId));
    });
  });

  main.querySelectorAll('[data-action="add-mobile-sale"]').forEach((btn) => {
    btn.addEventListener("click", () => openMobileSaleModal());
  });

  main.querySelectorAll('[data-action="edit-mobile-sale"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      const itemId = btn.getAttribute("data-item-id");
      const sale = state.departments.mobiles_sales.items.find((s) => s.id === itemId);
      if (sale) openMobileSaleModal(sale);
    });
  });

  const msBarcodeForm = main.querySelector("#mobile-sale-barcode-form");
  if (msBarcodeForm) {
    msBarcodeForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = main.querySelector("#mobile-sale-barcode-input");
      const code = input.value.trim();
      if (code) {
        openMobileSaleModal(null, { barcode: code });
        input.value = "";
      }
    });
  }

  const msCamBtn = main.querySelector("#ms-camera-scan-btn-bar");
  if (msCamBtn) {
    msCamBtn.addEventListener("click", () => {
      openCameraScanner((code) => openMobileSaleModal(null, { barcode: code }));
    });
  }

  main.querySelectorAll('[data-action="add-vf-tx"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      openVfTxModal(btn.getAttribute("data-line-id"), btn.getAttribute("data-tx-type"));
    });
  });

  main.querySelectorAll('[data-action="edit-vf-tx"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      const lineId = btn.getAttribute("data-line-id");
      const txId = btn.getAttribute("data-tx-id");
      const line = state.vodafoneLines.find((l) => l.id === lineId);
      const tx = line.transactions.find((t) => t.id === txId);
      if (tx) openVfTxModal(lineId, tx.txType, tx);
    });
  });

  main.querySelectorAll('[data-action="delete-vf-tx"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      const lineId = btn.getAttribute("data-line-id");
      const txId = btn.getAttribute("data-tx-id");
      openConfirmModal("تأكيد حذف العملية", "هل تريد حذف هذه العملية من سجل الخط؟", () => {
        const line = state.vodafoneLines.find((l) => l.id === lineId);
        line.transactions = line.transactions.filter((t) => t.id !== txId);
        saveState();
        showToast("تم حذف العملية بنجاح", "success");
        render();
      });
    });
  });

  main.querySelectorAll('[data-action="edit-vf-phone"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      openVfPhoneModal(btn.getAttribute("data-line-id"));
    });
  });
}

export function render() {
  renderSidebar(navigateTo);
  const meta = getCurrentDeptMeta();
  syncSubTabForPage(meta);

  document.getElementById("header-dept-icon").textContent = meta.icon;
  document.getElementById("header-dept-title").textContent = meta.name;
  document.getElementById("header-dept-subtitle").textContent = meta.subtitle;

  const main = document.getElementById("main-content");
  if (meta.type === "overview") {
    main.innerHTML = renderOverviewPage();
  } else if (meta.type === "mobiles_sales") {
    main.innerHTML = renderMobileSalesPage();
  } else if (meta.type === "vodafone_line") {
    main.innerHTML = renderVodafoneLinePage(meta);
  } else {
    main.innerHTML = renderInventoryPage(meta);
  }

  attachEvents();
}

function bootstrap() {
  setModalRerender(render);

  // Hash routing support so all pages are directly linkable
  const initialHash = window.location.hash.replace(/^#/, "");
  if (isValidPageId(initialHash)) {
    state.activePage = initialHash;
    if (initialHash.startsWith("vf_")) state.vfMenuExpanded = true;
  }

  window.addEventListener("hashchange", () => {
    const hashPage = window.location.hash.replace(/^#/, "");
    if (isValidPageId(hashPage) && hashPage !== state.activePage) {
      navigateTo(hashPage, false);
    }
  });

  const globalBarcodeForm = document.getElementById("global-barcode-form");
  if (globalBarcodeForm) {
    globalBarcodeForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("global-barcode-input");
      handleBarcodeScan(input.value);
      input.value = "";
    });
  }

  const globalCamBtn = document.getElementById("global-camera-scan-btn");
  if (globalCamBtn) {
    globalCamBtn.addEventListener("click", () => {
      openCameraScanner((code) => handleBarcodeScan(code));
    });
  }

  initHardwareScannerListener((code) => handleBarcodeScan(code));

  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", () => {
      document.getElementById("sidebar-nav").classList.toggle("hidden");
    });
  }

  render();

  // Connect to Firebase Firestore for real-time persistence
  initFirebaseSync(
    (remoteData) => {
      applyRemoteData(remoteData);
      render();
    },
    updateSyncBadge,
    createInitialData
  );
}

bootstrap();
