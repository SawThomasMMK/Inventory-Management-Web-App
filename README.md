# Stockflow — Inventory Management Web App

Vue 3 + Vite frontend for the Inventory Management system.

The public landing page at `/` includes an animated illustration and a three-step demo using sample data. Sign in at `/login` or create an account at `/register`. The dashboard and workspace use the Laravel API.

## Requirements

- Node.js (see `package.json` engines)
- NPM

## Setup

Install dependencies:

```sh
npm install
```

## Environment variables

Create a `.env` file in the project root and set your backend API base URL:

```sh
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

If you don’t set it, the frontend defaults to `http://127.0.0.1:8000/api/v1`.

Set `VUE_DEVTOOLS=true` in the shell before starting Vite to enable its floating developer toolbar.

## Run the app

Development:

```sh
npm run dev
```

Production build:

```sh
npm run build
```

Preview production build:

```sh
npm run preview
```

## Browser checks

Run `npm run test:ui` with Chrome installed, or set `BROWSER_CHANNEL=msedge` to use Edge. The checks launch a temporary Vite server, intercept API calls, and use isolated browser sessions. No live account is needed.

See [the design guide](DESIGN.md) and [the interaction contract](UX-CONTRACT.md) for shared components, motion and responsive behavior.

## Auth behavior (current)

- **Login**: `POST ${VITE_API_BASE_URL}/auth/login`
- **Register**: `POST ${VITE_API_BASE_URL}/auth/register` (sends `password_confirmation`)
- **Token storage**: saved in `localStorage` under key **`token`**
- **Logout**: best-effort `POST ${VITE_API_BASE_URL}/auth/logout`, then clears `localStorage.token` and navigates to `/login`

## Project structure (high level)

```text
src/
  api/
    apiClient.js
  components/
    Button.vue
    Input.vue
    Modal.vue
    Table.vue
    Navbar.vue
    ConfirmDelete.vue
  layouts/
    ProjectLayout.vue
  pages/
    Landing.vue
    Login.vue
    Register.vue
    Dashboard.vue
    Products.vue
    Orders.vue
    Customers.vue
    Employees.vue
    ServiceTeams.vue
    History.vue
  constants/
    mockProducts.js
    mockOrders.js
    mockCustomers.js
  router/
    index.js
```
