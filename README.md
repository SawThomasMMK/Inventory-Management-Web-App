# Stockflow | Inventory management web app

[Open Stockflow](https://stockflow-vikhadr.onrender.com/) · [Try the interactive tour](https://stockflow-vikhadr.onrender.com/#demo) · [Sign in](https://stockflow-vikhadr.onrender.com/login) · [Create an account](https://stockflow-vikhadr.onrender.com/register)

Stockflow helps a team track products, customer orders and the people responsible for delivery or installation. For example, you can add a TV to the catalog, attach a photo from your phone, create an order for a customer and assign an installation team.

The **public tour** uses sample data and needs no login. A **new account** starts with an empty workspace. Each account sees its own inventory. If the API has been idle, the first sign-in can take longer while the server starts.

## How the live app works

| Component | Source | Hosting |
| --- | --- | --- |
| Web interface | [Vue frontend · main](https://github.com/SawThomasMMK/Inventory-Management-Web-App) | [Render static site](https://stockflow-vikhadr.onrender.com/) |
| REST API | [Laravel backend · render-hosting](https://github.com/VIKHADR1/Inventory-Management-Web-App/tree/render-hosting) | [Render web service](https://inventory-vikhadr.onrender.com/up) |
| Storage | PostgreSQL | Neon |

The browser loads the frontend directly from Render and requests `/up` in the background to wake Laravel. The app sends inventory requests to `https://inventory-vikhadr.onrender.com/api/v1`. Only Laravel connects to the database.

## Explore the workspace

| Page | What you can do |
| --- | --- |
| [Dashboard](https://stockflow-vikhadr.onrender.com/dashboard) | Review sales, order status, top products and recent activity. |
| [Products](https://stockflow-vikhadr.onrender.com/products) | Search the catalog, set quantities and prices, and attach product photos. |
| [Customers](https://stockflow-vikhadr.onrender.com/customers) | Keep contact details and service addresses together. |
| [Orders](https://stockflow-vikhadr.onrender.com/orders) | Add line items, review totals, assign service work and track order status. |
| [Employees](https://stockflow-vikhadr.onrender.com/employees) | Manage staff details and team assignments. |
| [Service teams](https://stockflow-vikhadr.onrender.com/service-teams) | Organize team members and choose a leader. |
| [History](https://stockflow-vikhadr.onrender.com/history) | Review new records and service activity. |

### Add a product photo

1. Open **Products** and choose **Add product** or edit an existing item.
2. Select **Choose photo** and pick a picture from your phone or computer. You can also select **Use a link**.
3. Check the preview, enter the product details and save. Use **Change photo** or **Remove** to update it later.

The browser accepts photos up to 25 MB and saves a compressed JPEG thumbnail up to 384 pixels on its longest side. Keep your original file if you need the full resolution. If a phone photo cannot be decoded, try exporting it as JPG or PNG.

## Run the frontend locally

Use Node.js 22.12 or newer and npm. The project also supports Node.js 20.19 through 20.x. Start the [Laravel API](https://github.com/VIKHADR1/Inventory-Management-Web-App/tree/render-hosting#run-the-api-locally) in a separate terminal.

```sh
git clone https://github.com/SawThomasMMK/Inventory-Management-Web-App.git stockflow-web
cd stockflow-web
npm ci
npm run dev -- --host 127.0.0.1
```

Open [localhost on port 5173](http://127.0.0.1:5173/) or use the address printed by Vite. Create a local account or use the [optional local sample data](https://github.com/VIKHADR1/Inventory-Management-Web-App/tree/render-hosting#optional-local-sample-data).

The default API address works with the local Laravel server. To change it, set the following in `.env.local` and restart Vite.

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

Include the `/api/v1` suffix. Vite embeds this setting in the browser bundle. Keep passwords, database URLs and server keys out of frontend configuration. Set `VUE_DEVTOOLS=true` in the shell before starting Vite to enable Vue DevTools.

## Build and test

| Command | Result |
| --- | --- |
| `npm run dev` | Run Vite with hot reload. |
| `npm run test:ui` | Run browser tests with Playwright Core and installed Chrome. |
| `npm run build` | Generate production files in `dist/`. |
| `npm run preview` | Serve the last production build locally. |

The UI tests start a temporary Vite server and intercept API requests. They cover the tour, mobile layouts, photo selection, form errors, orders and dashboard activity. Set `BROWSER_CHANNEL=msedge` to run with Edge. To check persistence against Laravel, save a product photo in a test workspace, refresh and reopen the product.

## Deploy the static site

The live site builds from `main` on Render. For a separate deployment, use these settings.

| Setting | Value |
| --- | --- |
| Service type | Static site |
| Build command | `npm ci && npm run build` |
| Publish directory | `dist` |
| `SKIP_INSTALL_DEPS` | `true` when the build command runs `npm ci` |
| `VITE_API_BASE_URL` | `https://inventory-vikhadr.onrender.com/api/v1` for the hosted API, or your own API base |
| SPA rewrite | Serve `/index.html` for `/*` so refreshing a Vue route loads the app |

The current Render build also adds a background request to the API health endpoint, extends the normal request timeout to 90 seconds and copies the entry page to each workspace route. These changes live in the Render build command. If you replace it with the basic build above, configure the rewrite and preserve the startup behavior separately.

After deployment, open `/login` directly, sign in, then refresh `/products`. If the page loads but data does not, check [API health](https://inventory-vikhadr.onrender.com/up) and the API address used at build time.

## Code guide

The frontend uses Vue 3, Vue Router, Vite, Tailwind CSS and Chart.js.

- [Routes](src/router/index.js) define the public pages and workspace navigation.
- [Pages](src/pages) contain the dashboard, forms and inventory views.
- [Shared components](src/components) include tables, dialogs and the [photo picker](src/components/ProductPhoto.vue).
- [API client](src/api/apiClient.js) sends bearer tokens and handles request errors.
- [Composables](src/composables) manage data loading, drafts and validation.
- [Browser tests](tests/ui.test.js) exercise the main user flows.
