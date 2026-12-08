import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db } from '../firebase';
import { handleFirestoreError, OperationType } from './firestoreTasks';
import {
  createGlowupId,
  generateDemoProducts,
  generateDemoRoutineSteps,
  type JournalEntry,
  type JournalInput,
  type ProductInput,
  type RoutineStep,
  type RoutineStepInput,
  type SkincareProduct,
  type SkinType,
  validateJournalInput,
  validateProductInput,
  validateRoutineStepInput,
} from '../utils/glowupUtils';

export async function fetchUserSkinType(uid: string): Promise<SkinType> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    const raw = snap.data()?.skinType;
    if (
      raw === 'Normal' ||
      raw === 'Dry' ||
      raw === 'Oily' ||
      raw === 'Combination' ||
      raw === 'Sensitive'
    ) {
      return raw;
    }
    return 'Combination';
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateUserProfileDetails(
  user: User,
  displayName: string,
  skinType: SkinType,
): Promise<string> {
  const cleanName = displayName.trim().slice(0, 80);
  if (!cleanName) {
    throw new Error('Display name is required.');
  }
  const { updateProfile } = await import('firebase/auth');
  await updateProfile(user, { displayName: cleanName });

  const path = `users/${user.uid}`;
  try {
    await updateDoc(doc(db, 'users', user.uid), {
      displayName: cleanName,
      email: (user.email || 'unknown@example.com').trim().slice(0, 160),
      skinType,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
  return cleanName;
}

export function subscribeToRoutineSteps(
  uid: string,
  onData: (steps: RoutineStep[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = `users/${uid}/routineSteps`;
  const q = query(collection(db, 'users', uid, 'routineSteps'), where('ownerId', '==', uid), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: RoutineStep[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id || docSnap.id),
          ownerId: String(d.ownerId || uid),
          timeOfDay: d.timeOfDay === 'night' ? 'night' : 'morning',
          stepOrder: Number(d.stepOrder || 1),
          category: d.category || 'Cleanser',
          title: String(d.title || ''),
          note: String(d.note || ''),
          completed: Boolean(d.completed),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export function subscribeToProducts(
  uid: string,
  onData: (products: SkincareProduct[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = `users/${uid}/products`;
  const q = query(collection(db, 'users', uid, 'products'), where('ownerId', '==', uid), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: SkincareProduct[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id || docSnap.id),
          ownerId: String(d.ownerId || uid),
          name: String(d.name || ''),
          brand: String(d.brand || ''),
          category: d.category || 'Serum',
          addedToRoutine: Boolean(d.addedToRoutine),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export function subscribeToJournalEntries(
  uid: string,
  onData: (entries: JournalEntry[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = `users/${uid}/journalEntries`;
  const q = query(
    collection(db, 'users', uid, 'journalEntries'),
    where('ownerId', '==', uid),
    limit(100),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: JournalEntry[] = snapshot.docs
        .map((docSnap) => {
          const d = docSnap.data();
          return {
            id: String(d.id || docSnap.id),
            ownerId: String(d.ownerId || uid),
            dateIso: String(d.dateIso || ''),
            mood: d.mood || 'Glowing',
            hydration: Number(d.hydration || 4),
            note: String(d.note || ''),
          };
        })
        .sort((a, b) => b.dateIso.localeCompare(a.dateIso));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function createRoutineStepInFirestore(
  uid: string,
  input: RoutineStepInput,
  stepOrder: number,
): Promise<void> {
  const validation = validateRoutineStepInput(input);
  if (!validation.valid) {
    throw new Error(Object.values(validation.errors)[0] || 'Invalid routine step.');
  }
  const stepId = createGlowupId('step');
  const path = `users/${uid}/routineSteps/${stepId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'routineSteps', stepId), {
      id: stepId,
      ownerId: uid,
      timeOfDay: validation.sanitized.timeOfDay,
      stepOrder: Math.min(50, Math.max(1, stepOrder)),
      category: validation.sanitized.category,
      title: validation.sanitized.title,
      note: validation.sanitized.note,
      completed: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleRoutineStepInFirestore(
  uid: string,
  stepId: string,
  completed: boolean,
): Promise<void> {
  const path = `users/${uid}/routineSteps/${stepId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'routineSteps', stepId), {
      completed,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteRoutineStepInFirestore(uid: string, stepId: string): Promise<void> {
  const path = `users/${uid}/routineSteps/${stepId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'routineSteps', stepId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createProductInFirestore(uid: string, input: ProductInput): Promise<void> {
  const validation = validateProductInput(input);
  if (!validation.valid) {
    throw new Error(Object.values(validation.errors)[0] || 'Invalid product.');
  }
  const productId = createGlowupId('prod');
  const path = `users/${uid}/products/${productId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'products', productId), {
      id: productId,
      ownerId: uid,
      name: validation.sanitized.name,
      brand: validation.sanitized.brand,
      category: validation.sanitized.category,
      addedToRoutine: validation.sanitized.addedToRoutine,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleProductInRoutineInFirestore(
  uid: string,
  productId: string,
  addedToRoutine: boolean,
): Promise<void> {
  const path = `users/${uid}/products/${productId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'products', productId), {
      addedToRoutine,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductInFirestore(uid: string, productId: string): Promise<void> {
  const path = `users/${uid}/products/${productId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createJournalEntryInFirestore(
  uid: string,
  input: JournalInput,
): Promise<void> {
  const validation = validateJournalInput(input);
  if (!validation.valid) {
    throw new Error(Object.values(validation.errors)[0] || 'Invalid journal entry.');
  }
  const entryId = createGlowupId('journal');
  const path = `users/${uid}/journalEntries/${entryId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'journalEntries', entryId), {
      id: entryId,
      ownerId: uid,
      dateIso: validation.sanitized.dateIso,
      mood: validation.sanitized.mood,
      hydration: validation.sanitized.hydration,
      note: validation.sanitized.note,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteJournalEntryInFirestore(uid: string, entryId: string): Promise<void> {
  const path = `users/${uid}/journalEntries/${entryId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'journalEntries', entryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterGlowupInFirestore(uid: string): Promise<void> {
  const batch = writeBatch(db);
  const demoSteps = generateDemoRoutineSteps().slice(0, 6);
  const demoProducts = generateDemoProducts();

  for (const step of demoSteps) {
    const id = createGlowupId('step');
    batch.set(doc(db, 'users', uid, 'routineSteps', id), {
      id,
      ownerId: uid,
      timeOfDay: step.timeOfDay,
      stepOrder: step.stepOrder,
      category: step.category,
      title: step.title,
      note: step.note,
      completed: step.completed,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const prod of demoProducts) {
    const id = createGlowupId('prod');
    batch.set(doc(db, 'users', uid, 'products', id), {
      id,
      ownerId: uid,
      name: prod.name,
      brand: prod.brand,
      category: prod.category,
      addedToRoutine: prod.addedToRoutine,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/starterBatch`);
  }
}
