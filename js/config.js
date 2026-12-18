export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDjnQwsk7jYQfvMyGW1tS4jWLxbcRAyofQ",
  authDomain: "cat-skd-2026.firebaseapp.com",
  projectId: "cat-skd-2026",
  storageBucket: "cat-skd-2026.firebasestorage.app",
  messagingSenderId: "813537092609",
  appId: "1:813537092609:web:72f77737917a9cd9260c00"
};

export const FIREBASE_READY = Object.values(FIREBASE_CONFIG).every(Boolean);

export const DEFAULTS = {
  cash: 0,
  monthlyIncome: 0,
  monthlyExpense: 0,
  netWorthTarget: 1000000000
};
