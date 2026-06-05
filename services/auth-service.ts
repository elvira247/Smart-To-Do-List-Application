import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import type { AppUser } from "@/types";
import type { LoginFormValues, ProfileFormValues, RegisterFormValues } from "@/utils/validation";

function assertFirebase() {
  if (!auth || !db) throw new Error("Firebase is not configured.");
}

export async function registerUser(values: RegisterFormValues) {
  assertFirebase();
  const credential = await createUserWithEmailAndPassword(auth!, values.email, values.password);

  await updateProfile(credential.user, { displayName: values.fullName });
  await setDoc(doc(db!, "users", credential.user.uid), {
    uid: credential.user.uid,
    fullName: values.fullName,
    email: values.email,
    profileImage: "",
    createdAt: serverTimestamp()
  });

  return credential.user;
}

export async function loginUser(values: LoginFormValues) {
  assertFirebase();
  await setPersistence(auth!, values.rememberMe ? browserLocalPersistence : browserSessionPersistence);
  return signInWithEmailAndPassword(auth!, values.email, values.password);
}

export async function logoutUser() {
  if (!auth) return;
  return signOut(auth!);
}

export async function sendResetEmail(email: string) {
  assertFirebase();
  return sendPasswordResetEmail(auth!, email);
}

export async function getUserProfile(user: User): Promise<AppUser> {
  const fallbackProfile: AppUser = {
    uid: user.uid,
    fullName: user.displayName ?? "Smart User",
    email: user.email ?? "",
    profileImage: user.photoURL ?? "",
    createdAt: null
  };

  if (!db) return fallbackProfile;

  try {
    const snapshot = await getDoc(doc(db!, "users", user.uid));
    const data = snapshot.data();

    return {
      uid: user.uid,
      fullName: String(data?.fullName ?? fallbackProfile.fullName),
      email: String(data?.email ?? fallbackProfile.email),
      profileImage: String(data?.profileImage ?? fallbackProfile.profileImage),
      createdAt: data?.createdAt ?? null
    };
  } catch {
    return fallbackProfile;
  }
}

export async function updateUserProfile(user: User, values: ProfileFormValues) {
  if (auth) {
    await updateProfile(user, {
      displayName: values.fullName,
      photoURL: values.profileImage || null
    }).catch(() => undefined);
  }

  if (db) {
    await updateDoc(doc(db!, "users", user.uid), {
      fullName: values.fullName,
      profileImage: values.profileImage ?? ""
    }).catch(() => undefined);
  }
}
