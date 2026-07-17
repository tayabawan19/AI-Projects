# Frontend Setup

This App.jsx is meant to drop into a fresh Vite React project.

## 1. Create the project (if you haven't already)

```bash
npm create vite@latest ai-assistant-frontend -- --template react
cd ai-assistant-frontend
npm install
```

## 2. Replace the default App.jsx

Delete the generated `src/App.jsx` and `src/App.css`, then copy this
`App.jsx` file into `src/App.jsx`.

## 3. Update the API URL

At the top of `App.jsx`:

```js
const API_URL = "http://localhost:8000";
```

Keep this as-is while testing locally. Once your backend is deployed to
Render, change it to your live backend URL, e.g.:

```js
const API_URL = "https://ai-assistant-backend.onrender.com";
```

## 4. Run it

```bash
npm run dev
```

Open the printed localhost URL in your browser. Make sure your FastAPI
backend is running at the same time (see backend/README.md).
