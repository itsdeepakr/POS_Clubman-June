import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, signInAnonymously, type Auth, type User } from "firebase/auth";
import { doc, getDoc, getFirestore, onSnapshot, serverTimestamp, setDoc, type Firestore, type Unsubscribe } from "firebase/firestore";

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
      const credential = auth.currentUser ? { user: auth.currentUser } : await signInAnonymously(auth);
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
