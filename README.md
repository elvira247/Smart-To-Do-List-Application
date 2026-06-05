# Smart To-Do List Web Application

A production-ready productivity web application built with Next.js App Router, React, TypeScript, Tailwind CSS, Firebase Authentication, Cloud Firestore, Firebase Cloud Messaging, React Hook Form, Zod, Recharts, and Zustand.

## Features

- Landing page, login, register, forgot password, dashboard, tasks, task details, edit task, categories, analytics, notifications, profile, settings, and about pages.
- Firebase Authentication with email/password, remember-me persistence, password reset, and protected routes.
- Cloud Firestore CRUD for users, tasks, categories, and notifications.
- Task priority, category, due date, reminder date, completion status, smart sorting, search, and filtering.
- Productivity statistics, completion rate, overdue count, productivity score, category chart, and priority distribution chart.
- Firebase Cloud Messaging setup with a service worker and foreground messaging hook.
- Dark mode and notification preferences with Zustand.
- Toast notifications, loading states, empty states, and responsive layouts.

## Folder Structure

```text
app/
  (app)/                 Protected application routes
  api/                   API routes, including optional AI suggestions
  forgot-password/       Password reset page
  login/                 Login page
  register/              Registration page
  page.tsx               Landing page
components/
  auth/                  Auth page layout
  dashboard/             Dashboard stat components
  layout/                App shell and auth guard
  shared/                Empty, loading, page header
  tasks/                 Task card, filters, task form
  ui/                    Reusable buttons and fields
context/                 Auth provider, toast provider, Zustand settings store
hooks/                   Auth, categories, tasks, notifications hooks
lib/                     Firebase client initialization
services/                Firebase Auth, Firestore, FCM service modules
types/                   Shared application types
utils/                   Date helpers, task logic, Zod validation
public/                  FCM service worker and app icon
```

## Firestore Schema

```text
users/{uid}
tasks/{taskId}
categories/{categoryId}
notifications/{notificationId}
```

```ts
// users
{
  uid: string;
  fullName: string;
  email: string;
  profileImage: string;
  createdAt: Timestamp;
}

// tasks
{
  userId: string;
  title: string;
  description: string;
  categoryId: string;
  priority: "High" | "Medium" | "Low";
  dueDate: string;
  reminderDate: string;
  completed: boolean;
  status: "Pending" | "Completed";
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// categories
{
  userId: string;
  name: string;
  createdAt: Timestamp;
}

// notifications
{
  userId: string;
  taskId: string;
  title: string;
  message: string;
  read: boolean;
  status: "Upcoming" | "Missed" | "Sent" | "Read";
  createdAt: Timestamp;
}
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Enable these Firebase products:

- Authentication > Email/Password
- Firestore Database
- Cloud Messaging

3. Configure environment variables:

```bash
cp .env.local.example .env.local
```

4. Add a Web Push certificate VAPID key to `NEXT_PUBLIC_FIREBASE_VAPID_KEY` if you want browser push tokens.

5. Publish `firestore.rules` in Firebase Console > Firestore Database > Rules.

6. Run locally:

```bash
npm run dev
```

## Verification

```bash
npm run lint
npm run build
```

## Notes

- The FCM service worker is in `public/firebase-messaging-sw.js`.
- The optional `/api/ai/daily-task-suggestions` route requires `OPENAI_API_KEY` and `OPENAI_DAILY_TASK_MODEL`.
- Firestore security rules ensure users can access only documents whose `userId` or `uid` matches their authenticated Firebase UID.
