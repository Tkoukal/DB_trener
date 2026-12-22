/* Adresa Firebase Realtime Database pro ukládání postupu k účtu, např.
   https://nazev-default-rtdb.europe-west1.firebasedatabase.app
   Prázdná hodnota = účty jsou vypnuté a postup zůstává jen v prohlížeči.
   Adresa není tajná, přístup hlídají pravidla v database.rules.json. */
export const CLOUD_URL = import.meta.env?.VITE_CLOUD_URL ?? 'https://dbtrener-default-rtdb.europe-west1.firebasedatabase.app';
