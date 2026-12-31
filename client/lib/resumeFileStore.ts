const DB_NAME = 'skillkwiz_resume_store';
const STORE_NAME = 'resumes';
const DB_VERSION = 1;
const MAX_RESUME_BYTES = 5 * 1024 * 1024;

export interface StoredResumeFile {
  blob: Blob;
  fileName: string;
  mimeType: string;
}

interface ResumeDbRecord {
  id: string;
  blob: Blob;
  fileName: string;
  mimeType: string;
  savedAt: number;
}

export function generateResumeId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  return `res-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function isIndexedDbAvailable(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  if (!window.indexedDB) {
    return false;
  }
  return true;
}

function openResumeDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error || new Error('Failed to open resume database.'));
    };
  });
}

export async function saveResumeFile(
  resumeId: string,
  file: File
): Promise<boolean> {
  if (!isIndexedDbAvailable()) {
    return false;
  }
  if (!resumeId || !file || file.size <= 0) {
    return false;
  }
  if (file.size > MAX_RESUME_BYTES) {
    return false;
  }

  try {
    const db = await openResumeDatabase();
    return await new Promise<boolean>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const record: ResumeDbRecord = {
        id: resumeId,
        blob: file,
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        savedAt: Date.now(),
      };
      const putRequest = store.put(record);

      putRequest.onsuccess = () => {
        resolve(true);
      };
      putRequest.onerror = () => {
        resolve(false);
      };
      tx.oncomplete = () => {
        db.close();
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    });
  } catch {
    return false;
  }
}

export async function getResumeFile(
  resumeId: string
): Promise<StoredResumeFile | null> {
  if (!isIndexedDbAvailable() || !resumeId) {
    return null;
  }

  try {
    const db = await openResumeDatabase();
    return await new Promise<StoredResumeFile | null>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const getRequest = store.get(resumeId);

      getRequest.onsuccess = () => {
        const result = getRequest.result as ResumeDbRecord | undefined;
        if (!result || !result.blob) {
          resolve(null);
          return;
        }
        resolve({
          blob: result.blob,
          fileName: result.fileName || 'resume',
          mimeType: result.mimeType || 'application/octet-stream',
        });
      };

      getRequest.onerror = () => {
        resolve(null);
      };
      tx.oncomplete = () => {
        db.close();
      };
      tx.onerror = () => {
        db.close();
        resolve(null);
      };
    });
  } catch {
    return null;
  }
}

export async function clearAllResumeFiles(): Promise<void> {
  if (!isIndexedDbAvailable()) {
    return;
  }

  try {
    const db = await openResumeDatabase();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const clearRequest = store.clear();

      clearRequest.onsuccess = () => {
        resolve();
      };
      clearRequest.onerror = () => {
        resolve();
      };
      tx.oncomplete = () => {
        db.close();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // Ignore IndexedDB cleanup errors
  }
}
