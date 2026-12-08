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
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { auth, db } from '../firebase';
import { createTaskId, type TaskFormInput, type TodoTask, validateTaskInput } from '../utils/taskUtils';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const inFlightProfileSync = new Map<string, Promise<void>>();

export async function ensureUserProfile(user: User, overrideName?: string): Promise<void> {
  const previous = inFlightProfileSync.get(user.uid) ?? Promise.resolve();
  const task = previous
    .catch(() => {})
    .then(async () => {
      const userPath = `users/${user.uid}`;
      const userRef = doc(db, 'users', user.uid);
      try {
        const existing = await getDoc(userRef);
        const sanitizedName = (
          overrideName ||
          user.displayName ||
          user.email?.split('@')[0] ||
          'User'
        )
          .trim()
          .slice(0, 80) || 'User';
        const email = (user.email || 'unknown@example.com').trim().slice(0, 160);

        if (existing.exists()) {
          const data = existing.data();
          if (overrideName && data.displayName !== sanitizedName) {
            await updateDoc(userRef, {
              displayName: sanitizedName,
              email,
            });
          }
          return;
        }

        await setDoc(userRef, {
          uid: user.uid,
          displayName: sanitizedName,
          email,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, userPath);
      }
    });

  inFlightProfileSync.set(user.uid, task);
  try {
    await task;
  } finally {
    if (inFlightProfileSync.get(user.uid) === task) {
      inFlightProfileSync.delete(user.uid);
    }
  }
}

export function subscribeToUserTasks(
  uid: string,
  onTasks: (tasks: TodoTask[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const tasksPath = `users/${uid}/tasks`;
  const tasksQuery = query(
    collection(db, 'users', uid, 'tasks'),
    where('ownerId', '==', uid),
    limit(100),
  );

  return onSnapshot(
    tasksQuery,
    (snapshot) => {
      const items: TodoTask[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: String(data.id || docSnap.id),
          ownerId: String(data.ownerId || uid),
          title: String(data.title || ''),
          description: String(data.description || ''),
          dueDate: String(data.dueDate || ''),
          dueTime: String(data.dueTime || ''),
          priority:
            data.priority === 'High' || data.priority === 'Medium' || data.priority === 'Low'
              ? data.priority
              : 'Medium',
          completed: Boolean(data.completed),
        };
      });
      onTasks(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, tasksPath);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function createTaskInFirestore(uid: string, input: TaskFormInput): Promise<void> {
  const validation = validateTaskInput(input);
  if (!validation.valid) {
    throw new Error(Object.values(validation.errors)[0] || 'Invalid task input.');
  }

  const taskId = createTaskId();
  const path = `users/${uid}/tasks/${taskId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'tasks', taskId), {
      id: taskId,
      ownerId: uid,
      title: validation.sanitized.title,
      description: validation.sanitized.description,
      dueDate: validation.sanitized.dueDate,
      dueTime: validation.sanitized.dueTime,
      priority: validation.sanitized.priority,
      completed: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleTaskCompletionInFirestore(
  uid: string,
  taskId: string,
  completed: boolean,
): Promise<void> {
  const path = `users/${uid}/tasks/${taskId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'tasks', taskId), {
      completed,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateTaskInFirestore(
  uid: string,
  taskId: string,
  input: TaskFormInput,
  completed: boolean,
): Promise<void> {
  const validation = validateTaskInput(input);
  if (!validation.valid) {
    throw new Error(Object.values(validation.errors)[0] || 'Invalid task input.');
  }
  const path = `users/${uid}/tasks/${taskId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'tasks', taskId), {
      title: validation.sanitized.title,
      description: validation.sanitized.description,
      dueDate: validation.sanitized.dueDate,
      dueTime: validation.sanitized.dueTime,
      priority: validation.sanitized.priority,
      completed,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserDisplayNameInFirestore(
  user: User,
  newName: string,
): Promise<string> {
  const cleanName = newName.trim().slice(0, 80);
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
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
  return cleanName;
}

export async function deleteTaskInFirestore(uid: string, taskId: string): Promise<void> {
  const path = `users/${uid}/tasks/${taskId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'tasks', taskId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
