/* === IMPORT === */

import './style.css'

import { initializeApp } from "firebase/app";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";

import {
  getFirestore,
  doc,
  setDoc,
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  deleteDoc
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

const authCard = document.querySelector<HTMLDivElement>("#auth-card");

const emailInput = document.querySelector<HTMLInputElement>("#email-input");
const passwordInput = document.querySelector<HTMLInputElement>("#password-input");

const signInBtn = document.querySelector<HTMLButtonElement>("#sign-in-btn");
const registerBtn = document.querySelector<HTMLButtonElement>("#register-btn");
const googleSignInBtn = document.querySelector<HTMLButtonElement>("#google-sign-in-btn");
const logOutBtn = document.querySelector<HTMLButtonElement>("#log-out-btn");
const showRegisterBtn = document.querySelector<HTMLButtonElement>("#show-register");
const showLoginBtn = document.querySelector<HTMLButtonElement>("#show-login");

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



// Ikoner til knappene (enkle SVG-bilder)
const EDIT_ICON = `<svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
const DELETE_ICON = `<svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>`;

// Brukes for å stoppe sanntidslytteren (f.eks. ved utlogging)
let stopListening = function() {};

// Hendelseslyttere
signInBtn?.addEventListener("click", authSignInWithEmail);
registerBtn?.addEventListener("click", authRegisterWithEmail);
logOutBtn?.addEventListener("click", authLogOut);
addDogBtn?.addEventListener("click", addDog);
showRegisterBtn?.addEventListener("click", () => setAuthMode("register"));
showLoginBtn?.addEventListener("click", () => setAuthMode("login"));
googleSignInBtn?.addEventListener("click", authSignInWithGoogle);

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
    stopListening();

    if (dogList) {
      dogList.innerHTML = "";
    }
  }
});


/* === AUTENTISERINGSFUNKSJONER === */

// Bytter mellom innlogging og registrering
function setAuthMode(mode: "login" | "register") {

  authCard?.setAttribute("data-mode", mode);

  if (errorMessage) {
    errorMessage.innerText = "";
  }

}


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


// Logger inn med Google
async function authSignInWithGoogle() {

  const provider = new GoogleAuthProvider();

  try {

    const result = await signInWithPopup(auth, provider);
    const user = result.user;

    const nameParts = user.displayName?.split(" ") || [];

    await setDoc(doc(db, "users", user.uid), {
      firstName: nameParts[0] || "",
      lastName: nameParts.slice(1).join(" "),
      email: user.email
    }, { merge: true });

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
    loggedOutView.style.display = "flex";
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

  if (!name || !breed || !dogAgeInput?.value || age < 0 || age > 40) {
    if (dogMessage) {
      dogMessage.innerText = "Fyll inn alle feltene riktig.";
      dogMessage.className = "message error";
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
      dogMessage.className = "message success";
    }

    if (dogNameInput) dogNameInput.value = "";
    if (dogAgeInput) dogAgeInput.value = "";
    if (dogBreedInput) dogBreedInput.value = "";

  } catch (error) {

    if (dogMessage) {
      dogMessage.innerText = "Kunne ikke legge til hunden.";
      dogMessage.className = "message error";
    }

    console.error("Error adding dog:", error);

  }

}


// Viser hundene til brukeren (oppdateres automatisk i sanntid)
function loadDogs() {

  const user = auth.currentUser;

  if (!user || !dogList) {
    return;
  }

  // Stopp gammel lytter, slik at vi ikke får to på samme tid
  stopListening();

  // onSnapshot kjører hver gang hundene i databasen endres
  stopListening = onSnapshot(
    collection(db, "users", user.uid, "dogs"),
    (snapshot) => {

      dogList.innerHTML = "";

      // Hvis brukeren ikke har noen hunder ennå
      if (snapshot.empty) {
        const emptyItem = document.createElement("li");
        emptyItem.className = "empty-state";
        emptyItem.innerText = "Ingen hunder ennå. Legg til den første ovenfor.";
        dogList.appendChild(emptyItem);
        return;
      }

      snapshot.forEach((dogDocument) => {

        const dog = dogDocument.data();

        // Kortet
        const listItem = document.createElement("li");
        listItem.className = "dog-card";

        // Ikon
        const icon = document.createElement("div");
        icon.className = "dog-icon";
        icon.innerText = "🐾";

        // Navn og rase
        const info = document.createElement("div");
        info.className = "dog-info";

        const nameText = document.createElement("span");
        nameText.className = "dog-name";
        nameText.innerText = dog.name;

        const breedText = document.createElement("span");
        breedText.className = "dog-breed";
        breedText.innerText = dog.breed;

        info.appendChild(nameText);
        info.appendChild(breedText);

        // Alder
        const ageText = document.createElement("span");
        ageText.className = "dog-age";
        ageText.innerText = dog.age + " år";

        // Knapper
        const actions = document.createElement("div");
        actions.className = "dog-actions";

        const editButton = document.createElement("button");
        editButton.className = "icon-btn";
        editButton.innerHTML = EDIT_ICON;

        editButton.addEventListener("click", function() {
          editDog(dogDocument.id, dog.name, dog.age, dog.breed);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "icon-btn danger";
        deleteButton.innerHTML = DELETE_ICON;

        deleteButton.addEventListener("click", function() {
          deleteDog(dogDocument.id);
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        // Legg alt inn i kortet
        listItem.appendChild(icon);
        listItem.appendChild(info);
        listItem.appendChild(ageText);
        listItem.appendChild(actions);

        dogList.appendChild(listItem);

      });

    },
    (error) => {
      console.error("Error loading dogs:", error);
    }
  );

}


// Redigerer informasjon om en hund
async function editDog(dogId: string, oldName: string, oldAge: number, oldBreed: string) {

  const user = auth.currentUser;

  if (!user) {
    return;
  }

  const newName = prompt("Skriv inn nytt navn:", oldName)?.trim();
  const newAge = prompt("Skriv inn ny alder:", String(oldAge));
  const newBreed = prompt("Skriv inn ny rase:", oldBreed)?.trim();

  if (!newName || !newAge || !newBreed || Number(newAge) < 0 || Number(newAge) > 40) {
    return;
  }

  try {

    const dogRef = doc(db, "users", user.uid, "dogs", dogId);

    await updateDoc(dogRef, {
      name: newName,
      age: Number(newAge),
      breed: newBreed
    });

  } catch (error) {

    alert("Kunne ikke oppdatere hunden.");
    console.error("Error updating dog:", error);

  }

}


// Sletter en hund
async function deleteDog(dogId: string) {

  const user = auth.currentUser;

  if (!user) {
    return;
  }

  const answer = confirm("Er du sikker på at du vil slette denne hunden?");

  if (!answer) {
    return;
  }

  try {

    const dogRef = doc(db, "users", user.uid, "dogs", dogId);

    await deleteDoc(dogRef);

  } catch (error) {

    alert("Kunne ikke slette hunden.");
    console.error("Error deleting dog:", error);

  }

}