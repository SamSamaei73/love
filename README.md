# Love Question Site 💌

A playful single-page site that asks one very important question: **"Do you love me?"**

- A cartoon face follows your cursor with its eyes.
- Pressing **No** makes the button shrink, run away, hide and come back with a new opinion, while the face reacts to each click.
- Pressing **YES!** starts a celebration and asks how many loves you want to send back.
- The love count is saved on the server, and the owner can see every response on an admin page.
- After 8 PM and before 7 AM, the site switches to a sleepy night mode.

## Requirements

- [Node.js](https://nodejs.org/) 18 or newer
- No dependencies to install. The server uses only Node's built-in modules.

## Getting started

```bash
git clone git@github.com:SamSamaei73/love.git
cd love
npm start
```

Open <http://localhost:4173>.

## Configuration

| Variable    | Default      | Description                        |
|-------------|--------------|------------------------------------|
| `PORT`      | `4173`       | Port the server listens on         |
| `ADMIN_KEY` | `love-admin` | Secret key for the admin page      |

Example:

```bash
PORT=8080 ADMIN_KEY=my-secret npm start
```

> **Change `ADMIN_KEY` before deploying.** Anyone who knows the default key can view the responses.

## Admin page

See every love count that was sent, and the total:

```
http://localhost:4173/admin?key=<ADMIN_KEY>
```

## API

### `POST /api/loves`

Saves a love count.

```json
{ "count": 100 }
```

`count` must be an integer from 1 to 1,000,000.

- `201` → `{ "ok": true, "id": "<uuid>" }`
- `400` → `{ "error": "Invalid love count" }`

## Project structure

```
.
├── index.html        # Page markup
├── style.css         # Styles, animations, night/sleep modes
├── script.js         # Eye tracking, Yes/No reactions, love form
├── server.js         # Static file server, API and admin page
├── package.json
└── data/
    └── responses.json  # Saved responses (created on demand, git-ignored)
```

## Data storage

Responses are appended to `data/responses.json`, which is created on the first submission. The file is git-ignored so personal responses are never committed.
