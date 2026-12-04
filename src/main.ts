/* === IMPORT === */

import './style.css'

import { initializeApp } from "firebase/app";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "firebase/auth";

import {
  getFirestore,
  doc,
  setDoc,
  collection,
  addDoc,
  getDocs
} from "firebase/firestore";

/* === FIREBASE CONFIG === */

const firebaseConfig = {
  apiKey: "AIzaSyCKmZ8BT0-COwreQxOeC3SPKioXjoLgFcM",
  authDomain: "innlogging-644e4.firebaseapp.com",
  projectId: "innlogging-644e4",
  storageBucket: "innlogging-644e4.firebasestorage.app",
  messagingSenderId: "1048241710827",
  appId: "1:1048241710827:web:32895c32594d9fc57fc0ae"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);


/* === UI === */

// DOM-elementer
const loggedOutView = document.querySelector<HTMLDivElement>("#logged-out-view");
const loggedInView = document.querySelector<HTMLDivElement>("#logged-in-view");

const emailInput = document.querySelector<HTMLInputElement>("#email-input");
const passwordInput = document.querySelector<HTMLInputElement>("#password-input");

const signInBtn = document.querySelector<HTMLButtonElement>("#sign-in-btn");
const registerBtn = document.querySelector<HTMLButtonElement>("#register-btn");
const logOutBtn = document.querySelector<HTMLButtonElement>("#log-out-btn");

const errorMessage = document.querySelector<HTMLParagraphElement>("#error-message");
const userEmail = document.querySelector<HTMLParagraphElement>("#user-email");

const firstNameInput = document.querySelector<HTMLInputElement>("#first-name-input");
const lastNameInput = document.querySelector<HTMLInputElement>("#last-name-input");

const dogNameInput = document.querySelector<HTMLInputElement>("#dog-name-input");
const dogAgeInput = document.querySelector<HTMLInputElement>("#dog-age-input");
const dogBreedInput = document.querySelector<HTMLInputElement>("#dog-breed-input");

const addDogBtn = document.querySelector<HTMLButtonElement>("#add-dog-btn");
const dogList = document.querySelector<HTMLUListElement>("#dog-list");
const dogMessage = document.querySelector<HTMLParagraphElement>("#dog-message");

// Hendelseslyttere
signInBtn?.addEventListener("click", authSignInWithEmail);
registerBtn?.addEventListener("click", authRegisterWithEmail);
logOutBtn?.addEventListener("click", authLogOut);
addDogBtn?.addEventListener("click", addDog);

/* === HOVEDPROGRAM === */

// Sjekker om brukeren er logget inn
onAuthStateChanged(auth, (user) => {

  if (user) {
  showLoggedInView();

  if (userEmail) {
    userEmail.innerText = "Du er logget inn som: " + user.email;
  }

  loadDogs();

} else {
  showLoggedOutView();

  if (dogList) {
    dogList.innerHTML = "";
  }
}
});


/* === AUTENTISERINGSFUNKSJONER === */

// Registrerer en ny bruker
async function authRegisterWithEmail() {

  const email = emailInput?.value.trim();
  const password = passwordInput?.value;
  const firstName = firstNameInput?.value.trim();
  const lastName = lastNameInput?.value.trim();

  if (!email || !password || !firstName || !lastName) {
    if (errorMessage) {
      errorMessage.innerText = "Fyll inn alle feltene.";
    }
    return;
  }

  try {

    const userCredential = await createUserWithEmailAndPassword(auth, email, password);

    const user = userCredential.user;

    await setDoc(doc(db, "users", user.uid), {
      firstName: firstName,
      lastName: lastName,
      email: email
    });

    if (errorMessage) {
      errorMessage.innerText = "";
    }

  } catch (error) {

    if (error instanceof Error && errorMessage) {
      errorMessage.innerText = error.message;
    }

  }

}


// Logger inn en bruker
async function authSignInWithEmail() {

  const email = emailInput?.value.trim();
  const password = passwordInput?.value;

  if (!email || !password) {
    if (errorMessage) {
      errorMessage.innerText = "Fyll inn e-post og passord.";
    }
    return;
  }

  try {
    await signInWithEmailAndPassword(auth, email, password);

    if (errorMessage) {
      errorMessage.innerText = "";
    }

  } catch (error) {
    if (error instanceof Error && errorMessage) {
      errorMessage.innerText = error.message;
    }
  }

}


// Logger ut brukeren
async function authLogOut() {

  await signOut(auth);

}


/* === UI-FUNKSJONER === */

// Viser innloggingssiden
function showLoggedOutView() {

  if (loggedOutView) {
    loggedOutView.style.display = "block";
  }

  if (loggedInView) {
    loggedInView.style.display = "none";
  }

}


// Viser siden for innloggede brukere
function showLoggedInView() {

  if (loggedOutView) {
    loggedOutView.style.display = "none";
  }

  if (loggedInView) {
    loggedInView.style.display = "block";
  }

}


// Legger til en ny hund
async function addDog() {

  const name = dogNameInput?.value.trim();
  const age = Number(dogAgeInput?.value);
  const breed = dogBreedInput?.value.trim();

  const user = auth.currentUser;

  if (!user) {
    return;
  }

  if (!name || !breed || !dogAgeInput?.value || age < 0) {
    if (dogMessage) {
      dogMessage.innerText = "Fyll inn alle feltene riktig.";
    }
    return;
  }

  try {

    await addDoc(collection(db, "users", user.uid, "dogs"), {
      name: name,
      age: age,
      breed: breed
    });

    if (dogMessage) {
      dogMessage.innerText = "Hunden er lagt til!";
    }

    if (dogNameInput) dogNameInput.value = "";
    if (dogAgeInput) dogAgeInput.value = "";
    if (dogBreedInput) dogBreedInput.value = "";

    loadDogs();

  } catch (error) {

    if (dogMessage) {
      dogMessage.innerText = "Kunne ikke legge til hunden.";
    }

    console.log(error);

  }

}

// Viser hundene til brukeren
async function loadDogs() {

  const user = auth.currentUser;

  if (!user || !dogList) {
    return;
  }

  dogList.innerHTML = "";

  const snapshot = await getDocs(
    collection(db, "users", user.uid, "dogs")
  );

  snapshot.forEach((document) => {

    const dog = document.data();

    const listItem = document.createElement("li");

    listItem.innerText = dog.name + " - " + dog.age + " år - " + dog.breed;

    dogList.appendChild(listItem);

  });

}