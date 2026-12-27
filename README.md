# Dern-Support

## Requirements

- Node.js 22 or compatible
- npm
- No separate database server is required

## Initial setup

From the project root:

```bash
npm run setup
```

`setup` installs the client and server dependencies, initialises `database/dern_support.db`, and safely seeds development demo data.

## Start frontend and backend

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Health check: http://localhost:5000/api/health

## Individual commands

```bash
npm --prefix client run dev
npm --prefix server run dev
npm --prefix server run db:init
npm --prefix server run db:seed
npm --prefix client run build
npm --prefix server test
```

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Individual | customer@dern.test | Demo123! |
| Business | business@dern.test | Demo123! |
| Technician | technician@dern.test | Demo123! |
| Inventory | inventory@dern.test | Demo123! |
| Manager | manager@dern.test | Demo123! |

## SQLite database

Persistent database file:

```text
database/dern_support.db
```

Open it in DB Browser for SQLite or a VS Code SQLite Viewer extension.

## Assignment documents

- `IMPLEMENTATION.md`
- `docs/API_DOCUMENTATION.md`
- `docs/ARCHITECTURE.md`
- `docs/SCREENSHOT_GUIDE.md`
- `docs/DEVELOPMENT_NOTES.md`
- `docs/DEVELOPMENT_VERIFICATION.md`
- `docs/Dern-Support.postman_collection.json`
- `database/ERD.md`
- `database/DATA_DICTIONARY.md`
