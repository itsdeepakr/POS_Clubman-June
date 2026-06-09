import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, signInAnonymously, type Auth, type User } from "firebase/auth";
import {
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
  collection,
  addDoc,
  deleteDoc,
  query,
  where,
  runTransaction,
  type Firestore,
  type Unsubscribe,
  type DocumentData,
  type QueryConstraint,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const tenantId = import.meta.env.VITE_RAKTIX_TENANT_ID || "demo";

type FirebaseServices = { app: FirebaseApp; auth: Auth; db: Firestore; user: User };

let servicesPromise: Promise<FirebaseServices | null> | null = null;

export function isFirebaseConfigured() {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
}

async function getServices(): Promise<FirebaseServices | null> {
  if (typeof window === "undefined" || !isFirebaseConfigured()) return null;
  if (!servicesPromise) {
    servicesPromise = (async () => {
      const app = getApps()[0] ?? initializeApp(firebaseConfig);
      const auth = getAuth(app);
      const db = getFirestore(app);
      const credential = auth.currentUser
        ? { user: auth.currentUser }
        : await signInAnonymously(auth);
      return { app, auth, db, user: credential.user };
    })().catch((error) => {
      console.warn("Firebase initialization failed; falling back to localStorage.", error);
      servicesPromise = null;
      return null;
    });
  }
  return servicesPromise;
}

function stateDoc(db: Firestore, appName: "pos" | "club") {
  return doc(db, "tenants", tenantId, "apps", appName);
}

export async function syncFirebaseState<T>(
  appName: "pos" | "club",
  initialState: T,
  onRemoteState: (state: T) => void,
  onReady: () => void,
  onError?: (error: unknown) => void,
): Promise<Unsubscribe | null> {
  const services = await getServices();
  if (!services) {
    onReady();
    return null;
  }

  const ref = stateDoc(services.db, appName);
  try {
    const snapshot = await getDoc(ref);
    if (!snapshot.exists()) {
      await setDoc(ref, {
        state: initialState,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: services.user.uid,
      });
    }
  } catch (error) {
    onError?.(error);
  }

  const unsubscribe = onSnapshot(
    ref,
    (snapshot) => {
      const state = snapshot.data()?.state as T | undefined;
      if (state) onRemoteState(state);
      onReady();
    },
    (error) => {
      onError?.(error);
      onReady();
    },
  );

  return unsubscribe;
}

export async function saveFirebaseState<T>(appName: "pos" | "club", state: T) {
  const services = await getServices();
  if (!services) return;
  await setDoc(
    stateDoc(services.db, appName),
    {
      state,
      updatedAt: serverTimestamp(),
      updatedBy: services.user.uid,
    },
    { merge: true },
  );
}

// =============================================================
// PRODUCTION NORMALIZED COLLECTION HELPER OPERATIONS
// =============================================================

export async function getCollectionRef(subcollectionName: string) {
  const services = await getServices();
  if (!services) return null;
  return collection(services.db, "tenants", tenantId, subcollectionName);
}

export async function dbAddDoc(subcollectionName: string, data: any): Promise<string | null> {
  const services = await getServices();
  if (!services) return null;
  const colRef = collection(services.db, "tenants", tenantId, subcollectionName);
  const docRef = await addDoc(colRef, {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: services.user.uid,
  });
  return docRef.id;
}

export async function dbSetDoc(
  subcollectionName: string,
  docId: string,
  data: any,
): Promise<boolean> {
  const services = await getServices();
  if (!services) return false;
  const docRef = doc(services.db, "tenants", tenantId, subcollectionName, docId);
  await setDoc(
    docRef,
    {
      ...data,
      updatedAt: serverTimestamp(),
      updatedBy: services.user.uid,
    },
    { merge: true },
  );
  return true;
}

export async function dbGetDoc(
  subcollectionName: string,
  docId: string,
): Promise<DocumentData | null> {
  const services = await getServices();
  if (!services) return null;
  const docRef = doc(services.db, "tenants", tenantId, subcollectionName, docId);
  const snapshot = await getDoc(docRef);
  return snapshot.exists() ? snapshot.data() : null;
}

export async function dbDeleteDoc(subcollectionName: string, docId: string): Promise<boolean> {
  const services = await getServices();
  if (!services) return false;
  const docRef = doc(services.db, "tenants", tenantId, subcollectionName, docId);
  await deleteDoc(docRef);
  return true;
}

export async function dbSyncCollection(
  subcollectionName: string,
  onUpdate: (docs: any[]) => void,
  constraints: QueryConstraint[] = [],
): Promise<Unsubscribe | null> {
  const services = await getServices();
  if (!services) return null;
  const colRef = collection(services.db, "tenants", tenantId, subcollectionName);
  const q = query(colRef, ...constraints);
  return onSnapshot(q, (snapshot) => {
    const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    onUpdate(list);
  });
}

export async function dbRunTransaction<T>(
  action: (db: Firestore, services: FirebaseServices) => Promise<T>,
): Promise<T | null> {
  const services = await getServices();
  if (!services) return null;
  return runTransaction(services.db, async () => {
    return action(services.db, services);
  });
}
