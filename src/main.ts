/* === IMPORT === */

import './style.css'



/** FIREBASE CONFIG */
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries
import { getFirestore, collection, addDoc, getDocs } from "firebase/firestore";
// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCF8ZYl4l-VAuyZKx7pmxIixN8no6gYz_Q",
  authDomain: "innlogging-f887d.firebaseapp.com",
  projectId: "innlogging-f887d",
  storageBucket: "innlogging-f887d.firebasestorage.app",
  messagingSenderId: "564444532257",
  appId: "1:564444532257:web:a0434e221d343348245d60"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// Initialize Cloud Firestore and get a reference to the service
const db = getFirestore(app);

/* === UI === */
/* == UI - DOM-ELEMENTER == */
const loggedOutView = document.querySelector<HTMLDivElement>("#logged-out-view")
const loggedInView = document.querySelector<HTMLDivElement>("#logged-in-view")

const emailInput = document.querySelector<HTMLInputElement>("#email-input")
const passwordInput = document.querySelector<HTMLInputElement>("#password-input")
const signInBtn = document.querySelector<HTMLButtonElement>("#sign-in-btn")
const registerBtn = document.querySelector<HTMLButtonElement>("#register-btn")

/* == UI - HENDELSESLYTTERE == */
signInBtn?.addEventListener("click", authSignInWithEmail)
registerBtn?.addEventListener("click", authRegisterWithEmail)



/* === HOVEDPROGRAM / KJØREKODE === */
showLoggedOutView()



/* === FUNKSJONER === */

/* == AUTENTISERINGSFUNKSJONER == */
function authSignInWithEmail() {
  console.log("Signed in with email!")
}

function authRegisterWithEmail() {
  console.log("Registered with email!")
}


/* == UI-FUNKSJONER == */
function showLoggedOutView(){
  if(loggedOutView) {
    loggedOutView.style.display = "flex"
  }
  if(loggedInView) {
    loggedInView.style.display = "none"
  }
}


function showLoggedInView(){
  if(loggedOutView) {
    loggedOutView.style.display = "none"
  }
  if(loggedInView) {
    loggedInView.style.display = "flex"
  }
}


// await addDoc(collection(db, "users"), {
//   firstName: "Iril",
//   lastName: "Straumbotn",
//   noOfDogs: 0
// })

const firstNameInp = document.querySelector<HTMLInputElement>("#first-name-inp")
const lastNameInp = document.querySelector<HTMLInputElement>("#last-name-inp")
const noOfDogsInp = document.querySelector<HTMLInputElement>("#no-of-dogs-inp")
const addToDbBtn = document.querySelector<HTMLButtonElement>("#add-to-db-btn")
const userList = document.querySelector<HTMLDivElement>("#user-list")
userList.innerHTML = ""
addToDbBtn?.addEventListener("click", addToDb)

const snapshot = await getDocs(collection(db, "users"));

snapshot.forEach(
  (doc) => {
    userList.innerHTML += `<li>${doc.data().firstName} ${doc.data().lastName} har ${doc.data().noOfDogs} hunder.</li>`
  }
)

async function addToDb() {
  const firstName: string = firstNameInp.value
  const lastName: string = lastNameInp.value
  const noOfDogs: number = Number(noOfDogsInp.value)

  await addDoc(collection(db, "users"), {
    firstName: firstName,
    lastName: lastName,
    noOfDogs: noOfDogs
  })

}

vdgdfd.gdfefef