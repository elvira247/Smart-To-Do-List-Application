import { readFileSync } from "node:fs";
import { initializeApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
  updateProfile
} from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  where,
  getFirestore,
  writeBatch
} from "firebase/firestore";

const env = loadEnv(".env.local");

const firebaseConfig = {
  apiKey: env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
};

const targetTaskCount = Number(process.env.SEED_TASK_COUNT ?? "750");
const seedEmail = process.env.SEED_USER_EMAIL ?? "model-seed-user@example.com";
const seedPassword = process.env.SEED_USER_PASSWORD ?? "SmartSeed123!";

const categories = [
  "Work",
  "School",
  "Personal",
  "Home",
  "Health",
  "Finance",
  "Research",
  "Errands",
  "Learning",
  "Projects",
  "Fitness",
  "Planning"
];

const verbs = [
  "Draft",
  "Review",
  "Submit",
  "Prepare",
  "Analyze",
  "Schedule",
  "Organize",
  "Follow up on",
  "Complete",
  "Document",
  "Refine",
  "Prioritize"
];

const objects = [
  "weekly report",
  "client feedback",
  "exam notes",
  "budget plan",
  "project proposal",
  "research summary",
  "workout plan",
  "presentation slides",
  "task backlog",
  "meeting agenda",
  "invoice review",
  "feature checklist"
];

const contexts = [
  "before the deadline",
  "with all supporting details",
  "and confirm next steps",
  "using the latest project notes",
  "with priority items highlighted",
  "after checking dependencies",
  "and record blockers",
  "with a short status update"
];

const priorities = ["High", "Medium", "Low"];

main().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});

async function main() {
  validateConfig(firebaseConfig);

  console.log("Initializing Firebase...");
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  console.log("Signing in seed user...");
  const user = await getOrCreateSeedUser(auth);
  console.log("Preparing categories...");
  const categoryRefs = await ensureCategories(db, user.uid);
  console.log("Counting existing tasks...");
  const existingTasks = await countExistingTasks(db, user.uid);
  const tasksToCreate = Math.max(0, targetTaskCount - existingTasks);

  console.log(`Firebase project: ${firebaseConfig.projectId}`);
  console.log(`Seed user: ${seedEmail}`);
  console.log(`Seed user UID: ${user.uid}`);
  console.log(`Existing tasks for seed user: ${existingTasks}`);
  console.log(`Target tasks for seed user: ${targetTaskCount}`);
  console.log(`Tasks to create this run: ${tasksToCreate}`);

  if (tasksToCreate === 0) {
    console.log("Done. Target task count already exists.");
    return;
  }

  let batch = writeBatch(db);
  let pendingWrites = 0;

  for (let index = 0; index < tasksToCreate; index += 1) {
    const globalIndex = existingTasks + index;
    const category = categoryRefs[index % categoryRefs.length];
    const priority = priorities[index % priorities.length];
    const dueDate = dateOffset(globalIndex - Math.floor(targetTaskCount / 3), globalIndex % 24);
    const reminderDate = globalIndex % 4 === 0 ? dateOffset(globalIndex - Math.floor(targetTaskCount / 3) - 1, 9) : "";
    const completed = index % 5 === 0 || index % 11 === 0;
    const title = `${verbs[index % verbs.length]} ${objects[(index * 7) % objects.length]}`;

    batch.set(doc(collection(db, "tasks")), {
      userId: user.uid,
      title,
      description: `${title} ${contexts[(index * 5) % contexts.length]}. Seed sample #${index + 1}.`,
      categoryId: category.id,
      priority,
      dueDate,
      reminderDate,
      completed,
      status: completed ? "Completed" : "Pending",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    pendingWrites += 1;

    if (pendingWrites === 400 || index === tasksToCreate - 1) {
      await batch.commit();
      console.log(`Created ${index + 1}/${tasksToCreate} tasks this run...`);
      batch = writeBatch(db);
      pendingWrites = 0;
    }
  }

  console.log(`Done. Firestore now has at least ${targetTaskCount} tasks for ${seedEmail}.`);
  process.exit(0);
}

async function getOrCreateSeedUser(auth) {
  try {
    return (await signInWithEmailAndPassword(auth, seedEmail, seedPassword)).user;
  } catch {
    const credential = await createUserWithEmailAndPassword(auth, seedEmail, seedPassword);
    await updateProfile(credential.user, { displayName: "Model Seed User" });
    return credential.user;
  }
}

async function ensureCategories(db, userId) {
  const existing = await getDocs(query(collection(db, "categories"), where("userId", "==", userId)));
  const existingCategories = existing.docs.map((doc) => ({
    id: doc.id,
    name: String(doc.data().name ?? "")
  }));

  const result = [...existingCategories];

  for (const name of categories) {
    if (result.some((category) => category.name === name)) continue;
    const docRef = await addDoc(collection(db, "categories"), {
      userId,
      name,
      createdAt: serverTimestamp()
    });
    result.push({ id: docRef.id, name });
  }

  return result;
}

async function countExistingTasks(db, userId) {
  const snapshot = await getDocs(query(collection(db, "tasks"), where("userId", "==", userId)));
  return snapshot.size;
}

function dateOffset(dayOffset, hour) {
  const date = new Date();
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, 30, 0, 0);
  return toDateTimeInputValue(date);
}

function toDateTimeInputValue(date) {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function loadEnv(path) {
  const content = readFileSync(path, "utf8");
  return Object.fromEntries(
    content
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#"))
      .map((line) => {
        const index = line.indexOf("=");
        return [line.slice(0, index), line.slice(index + 1)];
      })
  );
}

function validateConfig(config) {
  const missing = Object.entries(config)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(`Missing Firebase config values: ${missing.join(", ")}`);
  }
}
