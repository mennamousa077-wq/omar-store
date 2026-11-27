import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-analytics.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDzegt9JmAFfvnR9T_El3JIsOM1-S1JIu4",
  authDomain: "omarstore-2b6dc.firebaseapp.com",
  projectId: "omarstore-2b6dc",
  storageBucket: "omarstore-2b6dc.firebasestorage.app",
  messagingSenderId: "235941931233",
  appId: "1:235941931233:web:f4afa5d1d6f17271826fa0",
  measurementId: "G-NW51QHKDTH"
};

const app = initializeApp(firebaseConfig);

let analytics = null;
try {
  analytics = getAnalytics(app);
} catch {
  // Analytics may be unavailable in restricted/localhost environments
}

const db = getFirestore(app);
const STORE_DOC_REF = doc(db, "omar_store", "pos_data_v1");

let isLocalWriting = false;

/**
 * Subscribe to real-time Firestore updates for Omar Store POS data.
 * @param {(data: object) => void} onRemoteData
 * @param {(status: 'connected'|'syncing'|'offline', message?: string) => void} onStatusChange
 * @param {() => object} getInitialData
 */
export function initFirebaseSync(onRemoteData, onStatusChange, getInitialData) {
  onStatusChange("syncing", "جاري الاتصال بـ Firebase...");

  getDoc(STORE_DOC_REF)
    .then(async (snap) => {
      if (!snap.exists()) {
        const initial = getInitialData();
        await setDoc(STORE_DOC_REF, {
          departments: initial.departments,
          vodafoneLines: initial.vodafoneLines,
          updatedAt: Date.now()
        });
      }
    })
    .catch((err) => {
      console.warn("Firebase initial read warning:", err);
    });

  return onSnapshot(
    STORE_DOC_REF,
    (snap) => {
      if (snap.exists() && !isLocalWriting) {
        const data = snap.data();
        if (data && data.departments && Array.isArray(data.vodafoneLines)) {
          onRemoteData({
            departments: data.departments,
            vodafoneLines: data.vodafoneLines
          });
        }
      }
      onStatusChange("connected", "متصل بـ Firebase");
    },
    (error) => {
      console.warn("Firebase snapshot error:", error);
      onStatusChange("offline", "وضع محلي (تعذر الاتصال)");
    }
  );
}

/**
 * Save Omar Store departments and Vodafone Cash lines to Firestore.
 * @param {{ departments: object, vodafoneLines: Array }} payload
 * @param {(status: 'connected'|'syncing'|'offline', message?: string) => void} onStatusChange
 */
export async function saveToFirebase(payload, onStatusChange) {
  isLocalWriting = true;
  if (onStatusChange) onStatusChange("syncing", "جاري الحفظ...");
  try {
    await setDoc(STORE_DOC_REF, {
      departments: payload.departments,
      vodafoneLines: payload.vodafoneLines,
      updatedAt: Date.now()
    });
    if (onStatusChange) onStatusChange("connected", "متصل بـ Firebase");
  } catch (err) {
    console.warn("Firebase save error:", err);
    if (onStatusChange) onStatusChange("offline", "محفوظ محلياً فقط");
  } finally {
    setTimeout(() => {
      isLocalWriting = false;
    }, 300);
  }
}

export { app, analytics, db };
