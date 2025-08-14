# Chatbot – ChatGPT-style Web App

A ChatGPT-inspired AI assistant built with **React**, **Tailwind CSS**, **Firebase Authentication** (Email/Password + Google), **Context API** for state, and the **OpenAI API**.  
Supports multiple chat sessions, editable chat titles, local storage persistence, and a clean, responsive UI.

> **University of Okara – BSCS Final Project**  
> Team: Zohaib Rafique (F21-BSSE-5002 / 21-uo-03859), M Qadeer Iqbal (F20-BSSE-5008 / 20-uo-5540), Muhammad Wasif Nawaz (F21-BSSE-5120 / 21-uo-03822)

---

## Table of Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Folder Structure](#folder-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Environment Variables](#environment-variables)
  - [Firebase Setup](#firebase-setup)
  - [OpenAI Setup (Recommended: Proxy)](#openai-setup-recommended-proxy)
- [Run & Build](#run--build)
- [Usage Guide](#usage-guide)
- [Data & Privacy](#data--privacy)
- [Troubleshooting](#troubleshooting)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Team](#team)

---

## Features

- **Welcome/Landing page** with clear entry points: **Log In** / **Sign Up**.
- **Authentication** via **Firebase**:
  - Email & Password (Register / Login)
  - **Google Sign-In**
  - **Forgot Password** (email link) & **Reset Password**
- **Chatbot landing screen** (ChatGPT-inspired):
  - Popular prompt suggestions (quick chips)
  - Manual prompt input
- **Chats & prompts**
  - Create **multiple chat sessions**
  - **Switch** between chats from sidebar
  - **Auto-title** chat using the first user prompt, with **Rename** or **Delete**
  - **Edit/Delete** any searched prompt item
  - **Persist chats in Local Storage**
- **Sidebar**
  - Chat list
  - **User menu at the bottom** (Profile/Settings/Logout)
- **Responsive UI** with Tailwind CSS

---

## Screenshots

> Add your images to `docs/screenshots/` and update the paths below.

- Welcome: `docs/screenshots/welcome.png`  
- Sign Up: `docs/screenshots/signup.png`  
- Login: `docs/screenshots/login.png`  
- Forgot Password: `docs/screenshots/forgot.png`  
- Reset Password: `docs/screenshots/reset.png`  
- Chatbot Home: `docs/screenshots/home.png`  
- Conversation: `docs/screenshots/conversation.png`  
- Edit Chat: `docs/screenshots/edit-chat.png`  
- Delete Chat: `docs/screenshots/delete-chat.png`  

---

## Tech Stack

- **Frontend:** React (JS), Tailwind CSS, React Router, Context API
- **Auth & Hosting (optional):** Firebase Auth (+ Google provider)
- **AI:** OpenAI API (chat/completions)
- **State & Storage:** Context API + `localStorage`
- **Tooling:** npm / yarn, Node 18+

---

## Architecture

\`\`\`
[Browser/React SPA]
   ├─ UI (Tailwind) + Router
   ├─ Context (auth, chats)
   ├─ Services
   │    ├─ firebase (auth helpers)
   │    └─ api (OpenAI proxy client)
   └─ localStorage (sessions, messages)

[Serverless/Proxy API - recommended]
   └─ /api/chat -> forwards to OpenAI (hides API key)

[Firebase]
   └─ Authentication (Email/Password, Google)
\`\`\`

---

## Folder Structure

\`\`\`
src/
  components/
    Auth/
    Chat/
    Layout/
  context/
    AuthContext.js
    ChatContext.js
  pages/
    Welcome.jsx
    Login.jsx
    Signup.jsx
    ForgotPassword.jsx
    ResetPassword.jsx
    ChatHome.jsx
  services/
    firebase.js
    openaiClient.js
  hooks/
  utils/
  App.jsx
  main.jsx
public/
docs/
  screenshots/
\`\`\`

---

## Getting Started

### Prerequisites

- **Node.js** v18+ and **npm** or **yarn**
- A **Firebase Project** with Authentication enabled
- An **OpenAI API key**

### Environment Variables

Create a \`.env\` file in the project root:

\`\`\`bash
REACT_APP_FIREBASE_API_KEY=your_firebase_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_APP_ID=your_firebase_app_id
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_API_BASE_URL=http://localhost:8787
\`\`\`

### Firebase Setup

1. Create a Firebase project
2. Enable **Authentication** → **Sign-in method**
3. Add your app and set config in `.env`
4. Add domain in **Authorized domains**

### OpenAI Setup (Proxy)

Minimal Node/Express proxy example:

\`\`\`js
import express from "express";
import fetch from "node-fetch";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/chat", async (req, res) => {
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": \`Bearer \${process.env.OPENAI_API_KEY}\`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "gpt-3.5-turbo",
      messages: req.body.messages
    })
  });
  res.json(await r.json());
});

app.listen(8787, () => console.log("Proxy running on http://localhost:8787"));
\`\`\`

---

## Run & Build

\`\`\`bash
npm install
npm start   # or npm run dev
npm run build
\`\`\`

---

## Usage Guide

### 1) Welcome
- Log In / Sign Up buttons

### 2) Auth
- Register, Login, Forgot, Reset
- Firebase Email/Password + Google

### 3) Chatbot Home
- Popular prompts
- Manual input

### 4) Chats
- Create, switch, rename, delete
- Stored in localStorage
- Edit/delete prompts

### 5) Sidebar
- Chat list + user menu
- Logout

---

## Data & Privacy

- Chats in localStorage
- Auth only in Firebase
- OpenAI receives prompts via proxy

---

## Troubleshooting

- Add `localhost` to Firebase auth domains
- Google popup blocked → allow popups
- OpenAI key invalid → check proxy

---

## Roadmap

- Export/import chats
- Dark mode
- Firestore sync

---

## Contributing

Fork, branch, commit, PR.

---

## License

MIT

---

## Team

- Zohaib Rafique — F21-BSSE-5002 — 21-uo-03859
- M Qadeer Iqbal — F20-BSSE-5008 — 20-uo-5540
- Muhammad Wasif Nawaz — F21-BSSE-5120 — 21-uo-03822
