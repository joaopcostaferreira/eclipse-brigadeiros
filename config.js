// Endereço do Firebase deste app. Não é senha: quem protege os dados são o login Google e as regras (firestore.rules).
// Quem pode entrar fica só no Firebase, na coleção "permitidos", e não aqui no código público.
export const firebaseConfig = {
  apiKey: 'AIzaSyAT4LEQWgUAyUCpZxHwR6oSQjFsqUmAZQU',
  authDomain: 'eclipse-brigadeiros.firebaseapp.com',
  projectId: 'eclipse-brigadeiros',
  storageBucket: 'eclipse-brigadeiros.firebasestorage.app',
  messagingSenderId: '1018907495499',
  appId: '1:1018907495499:web:ac63ea3ba25bf89e5511ce',
};
