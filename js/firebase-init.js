import {FIREBASE_CONFIG,FIREBASE_READY} from './config.js';
let auth=null,db=null,user=null;let remoteReady=false;let fb=null;
export const firebaseStatus={configured:FIREBASE_READY,loaded:false,remoteReady:false,user:null};
export async function initFirebase(onChange=()=>{}){if(!FIREBASE_READY)return {configured:false,remoteReady:false};try{const [app,authMod,firestore]=await Promise.all([import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'),import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js')]);fb={...app,...authMod,...firestore};const appInstance=fb.initializeApp(FIREBASE_CONFIG);auth=fb.getAuth(appInstance);db=fb.getFirestore(appInstance);fb.onAuthStateChanged(auth,u=>{user=u;firebaseStatus.user=u;onChange(u)});firebaseStatus.loaded=true;return {configured:true,remoteReady:false}}catch(error){console.warn('Firebase unavailable; running local-only.',error);return {configured:true,remoteReady:false,error}}}
export async function signIn(){if(!auth)return null;return fb.signInWithPopup(auth,new fb.GoogleAuthProvider())}
export async function signOut(){if(auth)return fb.signOut(auth)}
export function currentUser(){return user}
export async function loadRemote(){if(!db||!user)return null;const snap=await fb.getDoc(fb.doc(db,'users',user.uid,'data','wealth'));remoteReady=true;firebaseStatus.remoteReady=true;return snap.exists()?snap.data():null}
export async function saveRemote(data){if(!remoteReady||!db||!user)return false;await fb.setDoc(fb.doc(db,'users',user.uid,'data','wealth'),data);return true}
export function canSaveRemote(){return remoteReady}
