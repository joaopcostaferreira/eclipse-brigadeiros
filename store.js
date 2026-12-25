// Camada de dados: mesma interface para o Firebase (nuvem) e para o modo teste (só neste aparelho).
// Toda gravação passa por gravar([{ op, c, id, d }]): ou entra tudo, ou não entra nada.
import { firebaseConfig } from './config.js';

export const COLECOES = ['clientes', 'categorias', 'sabores', 'encomendas', 'caixinhas', 'produtos', 'lotes', 'movimentos', 'config'];
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
export const MODO_NUVEM = !!firebaseConfig.apiKey && !(LOCAL && new URLSearchParams(location.search).has('teste'));

export const novoId = () => { const b = crypto.getRandomValues(new Uint8Array(15)); return [...b].map((x) => 'abcdefghijklmnopqrstuvwxyz0123456789'[x % 36]).join('') + Date.now().toString(36).slice(-5); };
// Id que não seja só letra, número, _ ou - não entra no app (evita código escondido num id).
export const idOk = (id) => /^[\w-]{1,80}$/.test(String(id));
// Soma num campo sem ler antes: dois aparelhos podem mexer no mesmo estoque ao mesmo tempo.
export const somar = (n) => ({ __soma: n });
const limpar = (o) => JSON.parse(JSON.stringify(o)); // tira undefined

const LIMPAR = 'eclipse-limpar-offline';
const guardar = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch {} };
const ler = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
export const limparAparelho = () => { try { Object.keys(localStorage).filter((k) => k.startsWith('eclipse-') && k !== 'eclipse-tema' && k !== LIMPAR).forEach((k) => localStorage.removeItem(k)); } catch {} };

/* ---------- Modo teste (localStorage) ---------- */
function storeLocal() {
  const CHAVE = 'eclipse-dados-v1';
  let dados; try { dados = JSON.parse(ler(CHAVE)) || {}; } catch { dados = {}; }
  COLECOES.forEach((c) => { dados[c] = dados[c] || {}; });
  const ouvintes = {};
  const avisar = (c) => { const l = Object.entries(dados[c]).map(([id, d]) => ({ ...limpar(d), id })); (ouvintes[c] || []).forEach((fn) => fn(l)); };
  const eu = { email: 'modo-teste', displayName: 'Carolyne Teste' };
  return {
    async entrar() {}, async sair() {}, acesso: async () => true,
    aoMudarUsuario(fn) { setTimeout(() => fn(eu), 0); },
    ouvir(c, fn) { (ouvintes[c] = ouvintes[c] || []).push(fn); setTimeout(() => avisar(c), 0); return () => {}; },
    async gravar(ops) {
      const mudou = new Set();
      for (const { op, c, id, d } of ops) {
        mudou.add(c);
        if (op === 'apagar') { delete dados[c][id]; continue; }
        if (op === 'mudar' && !dados[c][id]) throw new Error(`não existe ${c}/${id}`);
        const base = op === 'mudar' ? { ...dados[c][id] } : {};
        for (const [k, v] of Object.entries(limpar(d))) base[k] = v && typeof v === 'object' && '__soma' in v ? (Number(base[k]) || 0) + v.__soma : v;
        dados[c][id] = base;
      }
      guardar(CHAVE, JSON.stringify(dados));
      mudou.forEach(avisar);
    },
  };
}

/* ---------- Nuvem (Firebase) ---------- */
async function storeNuvem() {
  const V = 'https://www.gstatic.com/firebasejs/12.19.0'; // a trava do index.html (CSP) cita esta versão
  const [P, A, F] = await Promise.all([import(`${V}/firebase-app.js`), import(`${V}/firebase-auth.js`), import(`${V}/firebase-firestore.js`)]);
  const app = P.initializeApp(firebaseConfig);
  const auth = A.getAuth(app); auth.languageCode = 'pt-BR';
  let db;
  try { db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }); } catch { db = F.getFirestore(app); }
  if (ler(LIMPAR)) { // a última saída não conseguiu apagar a cópia deste aparelho: apaga agora
    try { await auth.authStateReady(); if (!auth.currentUser) { await F.clearIndexedDbPersistence(db); guardar(LIMPAR, null); } } catch {}
  }
  const prov = new A.GoogleAuthProvider(); prov.setCustomParameters({ prompt: 'select_account' });
  const valores = (d) => Object.fromEntries(Object.entries(limpar(d)).map(([k, v]) => [k, v && typeof v === 'object' && '__soma' in v ? F.increment(v.__soma) : v]));
  return {
    async entrar() {
      try { await A.signInWithPopup(auth, prov); } catch (e) {
        if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment'].includes(e.code)) { await A.signInWithRedirect(auth, prov); return; }
        if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) throw e;
      }
    },
    aoMudarUsuario: (fn) => A.onAuthStateChanged(auth, fn),
    // A lista de quem pode entrar fica só no Firebase (coleção "permitidos"), não no código do site.
    async acesso(email) {
      try { return (await F.getDoc(F.doc(db, 'permitidos', String(email).toLowerCase()))).exists(); }
      catch (e) { if (e.code === 'permission-denied') return false; throw e; }
    },
    // Sair apaga a cópia offline, para os dados não ficarem no aparelho.
    async sair(negado = false) {
      await A.signOut(auth); if (negado) return; limparAparelho();
      let ok = false;
      try { await F.terminate(db); await F.clearIndexedDbPersistence(db); ok = true; } catch {}
      guardar(LIMPAR, ok ? null : '1');
      location.replace(location.pathname);
    },
    // Avisa também quando a resposta da nuvem confirma a cópia do aparelho (a migração só roda com dados confirmados).
    ouvir(c, fn, erro) {
      let primeira = true;
      return F.onSnapshot(F.collection(db, c), { includeMetadataChanges: true }, (s) => {
        const mudou = primeira || s.docChanges().length > 0; primeira = false;
        fn(mudou ? s.docs.filter((d) => idOk(d.id)).map((d) => ({ ...d.data(), id: d.id })) : null, s.metadata.fromCache);
      }, erro);
    },
    // Sem internet a gravação fica guardada no aparelho e sobe depois; por isso não espera mais que 1,5 s.
    async gravar(ops, aoFalhar) {
      const lote = F.writeBatch(db);
      if (ops.length > 480) throw new Error('gravação grande demais');
      ops.forEach(({ op, c, id, d }) => {
        const ref = F.doc(db, c, id);
        if (op === 'apagar') lote.delete(ref); else if (op === 'mudar') lote.update(ref, valores(d)); else lote.set(ref, valores(d));
      });
      let passou = false;
      const p = lote.commit().catch((e) => { if (passou) aoFalhar?.(e); else throw e; });
      await Promise.race([p, new Promise((r) => setTimeout(r, 1500))]);
      passou = true;
    },
  };
}
export const abrirStore = async () => (MODO_NUVEM ? storeNuvem() : storeLocal());
