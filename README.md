# SUMX CORE Dashboard

React dashboard for the SUMX CORE processing pipeline. Data is served by the Python Flask API.

## Stack

- **Vite** + **React** + **TypeScript**
- **TanStack Query** – data fetching, caching; refresh on button click only (no polling)
- **Axios** – API client (with credentials for cookie auth)
- **Recharts** – sparklines, bar charts, pie/donut, heatmap

## Project structure

- `src/api/client.ts` – Axios instance (baseURL, credentials, 401 → login redirect)
- `src/api/endpoints/monitoring.ts` – Split APIs: `getKpi`, `getPipeline`, `getQueues`, `getLogs`, delete job, job open URL
- `src/services/dashboardService.ts` – Hooks per tab: `useKpi`, `usePipeline`, `useQueues`, `useLogs`, `useRefreshAll`, `useDeleteJob`, `useJobOpenUrl`
- `src/types/dashboard.ts` – API response types
- `src/components/` – Header, KPICards, PipelineTable, Sidebar
- `src/pages/Dashboard.tsx` – Main dashboard layout and wiring

## Development

1. Start the Flask API on **port 5001** (5000 is often used by macOS AirPlay):

   ```bash
   cd python_server && flask run --port 5001
   # or: python wsgi.py
   ```

2. Start the dashboard (from repo root):

   ```bash
   cd sumx-dashboard && npm run dev
   ```

3. Open http://localhost:5173. The Vite dev server proxies `/api` and `/health` to the Flask app at **http://localhost:5001** by default.

4. If the API is on another host/port, set `VITE_API_BASE` (e.g. `VITE_API_BASE=http://localhost:5001`) before `npm run dev`.

## Auth (login first)

1. **Flask** sends a 6-digit code to the configured email (`DASHBOARD_RECIPIENT_EMAIL`, e.g. `sammyview80@gmail.com`). The React app calls:
   - `POST /api/v1/dashboard-auth/request-token` — sends the code to that email.
   - `POST /api/v1/dashboard-auth/verify-token` with body `{ "token": "123456" }` — verifies the code; the backend sets a session cookie and returns `{ "success", "redirect" }`.
2. **Frontend** uses the session cookie (set by the backend in the verify response) and sends it with every API request (`withCredentials: true`). No token is stored in the frontend; the cookie is the auth.
3. **Backend:** Set `DASHBOARD_FRONTEND_URL=http://localhost:5173` (or your React origin) so 401 responses include `login_url` pointing to the React login page and verify-token returns a redirect to the frontend.

For local development without auth, run Flask with `FLASK_CONFIG=testing`.

## Scripts

- `npm run dev` – Dev server (proxy to Flask)
- `npm run build` – Production build
- `npm run preview` – Preview production build
- `npm run test` – Run Vitest once
- `npm run test:watch` – Vitest watch mode
