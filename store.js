// Camada de dados: mesma interface para o Firebase (nuvem) e para o modo teste (localStorage).
// Coleções: clientes, categorias, sabores, encomendas.
import { firebaseConfig, PERMITIDOS } from './config.js';

export const COLECOES = ['clientes', 'categorias', 'sabores', 'encomendas'];
export const MODO_NUVEM = !!firebaseConfig.apiKey;

const novoId = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/-/g, '').slice(0, 20);
const limpar = (o) => JSON.parse(JSON.stringify(o)); // tira undefined

/* ---------- Modo teste (localStorage) ---------- */
function storeLocal() {
  const CHAVE = 'eclipse-dados-v1';
  let dados;
  try { dados = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { dados = {}; }
  COLECOES.forEach(c => { dados[c] = dados[c] || {}; });
  const ouvintes = {};
  const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch {} };
  const avisar = (c) => {
    const lista = Object.entries(dados[c]).map(([id, d]) => ({ ...d, id }));
    (ouvintes[c] || []).forEach(fn => fn(lista));
  };
  return {
    async entrar() { return { email: 'modo-teste', displayName: 'Modo teste' }; },
    aoMudarUsuario(fn) { setTimeout(() => fn({ email: 'modo-teste', displayName: 'Modo teste' }), 0); },
    async sair() {},
    ouvir(c, fn) { (ouvintes[c] = ouvintes[c] || []).push(fn); setTimeout(() => avisar(c), 0); return () => {}; },
    async criar(c, d) { const id = novoId(); dados[c][id] = { ...limpar(d), criadoEm: new Date().toISOString() }; salvar(); avisar(c); return id; },
    async atualizar(c, id, d) { dados[c][id] = { ...dados[c][id], ...limpar(d), editadoEm: new Date().toISOString() }; salvar(); avisar(c); },
    async apagar(c, id) { delete dados[c][id]; salvar(); avisar(c); },
    async criarVarios(lista) { lista.forEach(({ c, id, d }) => { dados[c][id || novoId()] = { ...limpar(d), criadoEm: new Date().toISOString() }; }); salvar(); COLECOES.forEach(avisar); },
    novoId,
  };
}

/* ---------- Nuvem (Firebase) ---------- */
async function storeNuvem() {
  const V = '10.12.2';
  const { initializeApp } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
  const A = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`);
  const F = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
  const app = initializeApp(firebaseConfig);
  const auth = A.getAuth(app);
  let db;
  try {
    db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  } catch { db = F.getFirestore(app); }
  const prov = new A.GoogleAuthProvider();
  prov.setCustomParameters({ prompt: 'select_account' });
  return {
    async entrar() {
      try { await A.signInWithPopup(auth, prov); }
      catch (e) {
        if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') { await A.signInWithRedirect(auth, prov); return; }
        if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') throw e;
      }
    },
    aoMudarUsuario(fn) {
      A.onAuthStateChanged(auth, (u) => {
        if (u && !PERMITIDOS.includes((u.email || '').toLowerCase())) { fn({ negado: true, email: u.email }); return; }
        fn(u);
      });
    },
    sair: () => A.signOut(auth),
    ouvir(c, fn, erro) {
      return F.onSnapshot(F.collection(db, c), (snap) => fn(snap.docs.map(d => ({ ...d.data(), id: d.id }))), erro);
    },
    async criar(c, d) { const r = await F.addDoc(F.collection(db, c), { ...limpar(d), criadoEm: new Date().toISOString() }); return r.id; },
    async atualizar(c, id, d) { await F.updateDoc(F.doc(db, c, id), { ...limpar(d), editadoEm: new Date().toISOString() }); },
    async apagar(c, id) { await F.deleteDoc(F.doc(db, c, id)); },
    async criarVarios(lista) {
      for (let i = 0; i < lista.length; i += 400) {
        const b = F.writeBatch(db);
        lista.slice(i, i + 400).forEach(({ c, id, d }) => b.set(F.doc(db, c, id || novoId()), { ...limpar(d), criadoEm: new Date().toISOString() }));
        await b.commit();
      }
    },
    novoId,
  };
}

export async function abrirStore() {
  return MODO_NUVEM ? storeNuvem() : storeLocal();
}
