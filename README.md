# EVORA — Smart Living (prototype)

**A Home That Evolves With You · Start Small. Grow Home.**

This is an interactive web app prototype of the EVORA sustainable modular housing and smart-home ecosystem. All smart-home devices, sensors, energy readings, emergency alerts and services are **simulated**: there is no real hardware, IoT API or emergency service.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static build in dist/ (relative paths; works from any folder or static host)
```

## Official EVORA logo

The official logo is at `src/assets/brand/evora-logo.png`, an unmodified copy of the supplied file.

- **Where it appears:** the sidebar, the mobile menu and the mobile header.
- **How it is shown:** the file has its own white background, so it is placed on a white panel. It is never recoloured, cropped or stretched.
- **Favicon:** `public/favicon.png` is the same logo, centred on a white square without being resized.
- **Replacing it:** overwrite the file with the same name and rebuild.

## Pages

| Group | Page | Route |
|---|---|---|
| Main | Overview | `#overview` |
| | Smart Control (EVORA LIVING) | `#smart-control` |
| | Automation | `#automation` |
| | Energy & Utilities | `#energy` |
| | Safety Center (EVORA ALERT) | `#safety` |
| EVORA Ecosystem | Home Planner (EVORA STUDIO) | `#planner` |
| | Home Expansion (EVORA EXPAND) | `#expand` |
| | Maintenance (EVORA CARE) | `#care` |
| | Community (EVORA COMMUNITY) | `#community` |
| | Circular Living (EVORA RE:USE) | `#reuse` |
| Account | My Home | `#my-home` |
| | Settings | `#preferences` |

## How it works

- **Stack:** React 19 + TypeScript, Vite, Tailwind CSS, Zustand (persisted), Recharts, Framer Motion, Lucide icons, Manrope.
- **One shared store** (`src/store/useEvora.ts`): devices, routines, security, incidents, plans, inquiries, service requests, bookings and settings all live here.
  - A change on any page updates every other page at once.
  - State is saved to `localStorage` under the key `evora-app-v1`, so it survives a page refresh.
- **Simulation:**
  - Indoor temperature and humidity drift toward the AC setting.
  - The front door auto-locks after the delay chosen in Settings.
  - Routines save the current device state when activated and restore it when deactivated.
  - Sensor "Test" buttons trigger EVORA ALERT incidents.
  - The SOS flow simulates notifying your emergency contacts and goes through Received → Responding → Resolved.
- **Prices** are indicative IDR estimates:
  - Electricity at Rp 1,444.70/kWh (PLN R-1, 1,300 VA).
  - Water at Rp 7,450/m³.
- **Reset:** Settings → Data & demo → *Reset demo data* restores the original demo household (Alex Morgan, EVORA BASE 36 m², 8 devices).

## Disclaimer

EVORA ALERT does **not** contact real emergency services. In a real emergency in Indonesia, call **112**.

Photos are from Unsplash.
