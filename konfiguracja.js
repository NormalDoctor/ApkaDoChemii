// Baza do synchronizacji urządzeń: obiekt firebaseConfig z konsoli Firebase (Settings > General > Your apps).
// Te wartości nie są tajne, klucz tylko wskazuje projekt. Danych pilnują reguły z pliku firestore.rules i długi kod synchronizacji.
export const firebaseConfig = {
  apiKey: 'AIzaSyApZKmMuJjVvwZVJa2Voj1N542jXlSlEDA',
  authDomain: 'apkadochemii.firebaseapp.com',
  projectId: 'apkadochemii',
  storageBucket: 'apkadochemii.firebasestorage.app',
  messagingSenderId: '732271243769',
  appId: '1:732271243769:web:ae3c7ebb7e76bf8fb0cd28',
};

// Data i godzina etapu rejonowego
export const KONKURS = new Date(2027, 0, 12, 11, 0);
export const PROG = 34;      // punktów z 40, czyli 85%
export const MAKS = 40;
export const CZAS_MIN = 90;
