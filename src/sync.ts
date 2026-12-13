import { firebaseConfig } from './firebaseConfig';
import type { Summary } from './store';

export const syncEnabled = !!firebaseConfig;

type FB = {
  db: import('firebase/firestore').Firestore;
  uid: string;
  fs: typeof import('firebase/firestore');
};
let ready: Promise<FB> | null = null;

function init(): Promise<FB> {
  if (!firebaseConfig) return Promise.reject(new Error('Firebase sozlanmagan'));
  if (!ready) {
    ready = (async () => {
      const [{ initializeApp }, auth, fs] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')]);
      const app = initializeApp(firebaseConfig!);
      const a = auth.getAuth(app);
      const cred = a.currentUser ? { user: a.currentUser } : await new Promise<{ user: import('firebase/auth').User }>((res, rej) => {
        const off = auth.onAuthStateChanged(a, (u) => {
          off();
          if (u) res({ user: u });
          else auth.signInAnonymously(a).then(res, rej);
        });
      });
      return { db: fs.getFirestore(app), uid: cred.user.uid, fs };
    })();
    ready.catch(() => (ready = null));
  }
  return ready;
}

/** Student side: publish the progress summary under the share code. */
export async function pushSummary(code: string, summary: Summary): Promise<void> {
  const { db, uid, fs } = await init();
  await fs.setDoc(fs.doc(db, 'students', code), { ownerUid: uid, summary, updatedAt: fs.serverTimestamp() });
}

/** Parent side: live updates for one child code. Returns unsubscribe. */
export function watchSummary(code: string, cb: (s: Summary | null, err?: string) => void): () => void {
  let off = () => {};
  let cancelled = false;
  init()
    .then(({ db, fs }) => {
      if (cancelled) return;
      off = fs.onSnapshot(
        fs.doc(db, 'students', code),
        (snap) => cb(snap.exists() ? (snap.data().summary as Summary) : null),
        (e) => cb(null, e.message),
      );
    })
    .catch((e) => cb(null, String(e.message ?? e)));
  return () => {
    cancelled = true;
    off();
  };
}

// ---------- offline "report link" (works without Firebase) ----------
const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function pipe(bytes: Uint8Array<ArrayBuffer>, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

export async function encodeReport(s: Summary): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(s));
  if (typeof CompressionStream !== 'undefined') return 'z' + b64url(await pipe(json, new CompressionStream('deflate-raw')));
  return 'j' + b64url(json);
}
export async function decodeReport(data: string): Promise<Summary> {
  const bytes = fromB64url(data.slice(1)) as Uint8Array<ArrayBuffer>;
  const raw = data[0] === 'z' ? await pipe(bytes, new DecompressionStream('deflate-raw')) : bytes;
  return JSON.parse(new TextDecoder().decode(raw));
}
