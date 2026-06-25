import { initializeApp, getApps, deleteApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';
import { getFirestore, doc, setDoc, getDocs, collection, deleteDoc, Firestore, query, limit } from 'firebase/firestore';

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId?: string;
}

/**
 * Dynamically initializes a Firebase App and returns its Firestore instance.
 * Cleans up any existing apps to allow config changes to take effect immediately.
 */
export async function initializeFirebase(config: FirebaseConfig): Promise<Firestore> {
  const apps = getApps();
  if (apps.length > 0) {
    for (const app of apps) {
      try {
        await deleteApp(app);
      } catch (err) {
        console.warn('Error deleting existing Firebase app:', err);
      }
    }
  }
  const app = initializeApp(config);
  if (config.measurementId && typeof window !== 'undefined') {
    try {
      getAnalytics(app);
    } catch (err) {
      console.warn('Firebase Analytics initialization failed:', err);
    }
  }
  return getFirestore(app);
}

/**
 * Tests the connection to Firebase Firestore using the provided configuration.
 * Resolves to true if successful, false otherwise.
 */
export async function testFirebaseConnection(config: FirebaseConfig): Promise<boolean> {
  try {
    const db = await initializeFirebase(config);
    // Perform a quick query on a system collection to check connectivity and auth permissions
    const q = query(collection(db, '_connection_test_'), limit(1));
    await getDocs(q);
    return true;
  } catch (error) {
    console.error('Firebase connection test failed:', error);
    return false;
  }
}

/**
 * Uploads a document to a specific collection in Firestore.
 */
export async function uploadToFirestore(db: Firestore, collectionName: string, docId: string, data: any): Promise<void> {
  const docRef = doc(db, collectionName, docId);
  await setDoc(docRef, data);
}

/**
 * Deletes a document from a specific collection in Firestore.
 */
export async function deleteFromFirestore(db: Firestore, collectionName: string, docId: string): Promise<void> {
  const docRef = doc(db, collectionName, docId);
  await deleteDoc(docRef);
}

/**
 * Fetches all documents from a specific collection in Firestore.
 */
export async function fetchFromFirestore(db: Firestore, collectionName: string): Promise<any[]> {
  const colRef = collection(db, collectionName);
  const snapshot = await getDocs(colRef);
  return snapshot.docs.map(doc => {
    // If the document has an 'id' field inside the data, use it, otherwise attach the document ID
    const data = doc.data();
    return {
      id: doc.id,
      ...data
    };
  });
}
