// Configuração pública do app web do Firebase.
// Enquanto apiKey estiver vazia, o app roda em "modo teste": os dados ficam só neste aparelho (localStorage).
// Pode ficar pública: quem protege os dados são as regras do Firestore (firestore.rules).
export const firebaseConfig = {
  apiKey: "AIzaSyAT4LEQWgUAyUCpZxHwR6oSQjFsqUmAZQU",
  authDomain: "eclipse-brigadeiros.firebaseapp.com",
  projectId: "eclipse-brigadeiros",
  storageBucket: "eclipse-brigadeiros.firebasestorage.app",
  messagingSenderId: "1018907495499",
  appId: "1:1018907495499:web:ac63ea3ba25bf89e5511ce"
};

// Quem pode entrar e mexer nos dados (login com Google). Repetir a lista em firestore.rules.
export const PERMITIDOS = [
  'joaopcostaferreira@gmail.com',
  'carolynesilva.ap@gmail.com'
];
