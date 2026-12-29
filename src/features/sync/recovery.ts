import type { AppState } from "../../types";
export interface RecoveryCopy {
  id: string;
  owner: string;
  reason: string;
  createdAt: string;
  data: AppState;
}
function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("becoming-recovery-v1", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore("copies", { keyPath: "id" });
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}
export async function archive(owner: string, reason: string, data: AppState) {
  const copy: RecoveryCopy = {
    id: crypto.randomUUID(),
    owner,
    reason,
    createdAt: new Date().toISOString(),
    data,
  };
  // A failed backup blocks a destructive replacement. No automatic pruning.
  try {
    const db = await database();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("copies", "readwrite");
      tx.objectStore("copies").add(copy);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onabort = tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    localStorage.setItem(
      `becoming.recovery.${owner}.${copy.id}`,
      JSON.stringify(copy),
    );
  }
}
export async function recoveryCopies(owner: string): Promise<RecoveryCopy[]> {
  let copies: RecoveryCopy[] = [];
  try {
    const db = await database();
    copies = await new Promise<RecoveryCopy[]>((resolve, reject) => {
      const tx = db.transaction("copies", "readonly");
      const request = tx.objectStore("copies").getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    /* localStorage fallback remains available */
  }
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)!;
    if (key.startsWith(`becoming.recovery.${owner}.`))
      copies.push(JSON.parse(localStorage.getItem(key)!));
  }
  return copies
    .filter((c) => c.owner === owner)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export function exportData(
  data: AppState,
  name = "becoming-device-backup.json",
) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
