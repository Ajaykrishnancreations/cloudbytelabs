# CloudLight Solutions website

React 19, Vite and TypeScript. Five languages: English, Tamil, Hindi, Malayalam and Kannada.

## Run it

```bash
npm install
npm run dev:web    # http://127.0.0.1:5173
```

Enquiries and chats sent from a local copy are saved in the **real** Google Sheet.

## Build and deploy

```bash
npm run build      # type check, build and search pages, into frontend/dist
```

`frontend/dist` is the whole website and can be served by any static host. Send unknown addresses to `index.html`.
`npm start` serves the same folder with the optional Express server in `backend/`.

## Where enquiries and chats go

The site sends them straight to a private Google Sheet through `scripts/google-sheet.gs`, which runs in Google Apps Script.
Its address is `sheetUrl` in `shared/config.ts`. After changing the script, use Deploy > Manage deployments > Edit > New version,
so the address stays the same. If `sheetUrl` is empty, the Express server saves them instead.

## Where things are

| Folder | What is in it |
|---|---|
| `frontend/src/pages`, `components` | Pages and shared parts |
| `frontend/src/assistant` | The chat. It runs in the browser from JSON files, with no AI service |
| `frontend/src/i18n` | Translations |
| `shared` | Services, courses, FAQs, form rules and settings |
| `scripts` | Sheet script, search pages and checks |

## Checks

```bash
npm test
```

With the site running, and without touching the real sheet:

```bash
npm run test:browser
node scripts/check-accessibility.mjs
node scripts/check-enquiry.mjs
```
