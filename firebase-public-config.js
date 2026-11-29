// The Firebase web config this extension starts with, so anyone can run the on-device demo
// without a Firebase project of their own.
//
// A Firebase web config is public by design: every Firebase web app ships it to the browser.
// It names the project; it does not grant access. The refaktor-hybrid project enforces App
// Check, so a cloud call without a registered token is refused. No App Check debug token is
// ever in this repo. With this config alone, Did I Ask? runs every step that reads your words
// ONLY_ON_DEVICE through the Firebase AI Logic SDK, which makes no network call.
//
// To run your own project instead, or to use the cloud side of Compare options, paste your
// config and an App Check debug token under On-device setup in the panel.
//
// From Firebase console → Project settings → Your apps → Web app → SDK setup and
// configuration → Config. Set it to null to require setup in the panel instead.
export const PUBLIC_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyD3p9LEPGLtjFM-MDQli6jhDoUYlvAQ1GQ',
  authDomain: 'refaktor-hybrid.firebaseapp.com',
  projectId: 'refaktor-hybrid',
  storageBucket: 'refaktor-hybrid.firebasestorage.app',
  messagingSenderId: '913635580752',
  appId: '1:913635580752:web:467da15c40f3b1c828ea55'
};
