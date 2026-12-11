# Dr. Kanugula Sudheer — Medical Consultation & Appointment Platform

A custom-designed, multi-page healthcare platform for **Dr. Kanugula Sudheer (MBBS, MD — General Medicine)** in **Srikakulam, Andhra Pradesh, India**.

---

## Key Capabilities

1. **Multi-Page Public Website**
   - `/` — Home (Hero with authentic portrait `/images/doctor-profile.jpeg`, Introduction, Interactive Specialities preview, In-Person vs Video Consultation sections, Practice Principles, 4-Step How It Works, Health Awareness articles, CTA, Footer).
   - `/about` — Editorial physician profile with a distinct portrait composition and verified credentials.
   - `/specialities` & `/specialities/:slug` — 9 General Medicine consultation areas with unique supporting photography and "When to seek medical advice" guidance.
   - `/consultations` — In-person clinic consultation vs Online video consultation overview.
   - `/book-appointment` — 5-step live booking workflow backed by real database availability & double-booking protection.
   - `/video-consultation` & `/video-room/:roomCode` — Real WebRTC peer-to-peer video calling with WebSocket signaling (`/ws/video`), waiting room, mic/camera toggles, and appointment verification.
   - `/health-resources` & `/health-resources/:slug` — Searchable, category-filtered educational articles with related reading.
   - `/contact` — Phone (`7095835048`), WhatsApp (`917095835048`), validated contact form, and configurable Google Maps embed.
   - `/appointment-confirmation` — Secure booking retrieval by reference + signature/phone, `.ics` calendar download, and confirmed online joining link.
   - `/privacy-policy` & `/terms` — India-aligned healthcare privacy policy (DPDP Act 2023) & consultation terms (placeholders highlighted for legal review).

2. **Doctor Admin Dashboard (`/admin`)**
   - Protected by JWT + `HttpOnly` cookie authentication (no public registration).
   - Overview metrics (Total, Today, Upcoming, Pending, Completed, Cancelled).
   - Full Appointment Management (Search, date/type/status filters, Approve, Reject, Reschedule, Cancel, Mark Completed, Clinical Notes).
   - Availability Management (separate `in_person` and `online_video` weekly schedules, working hours, slot durations, block dates, block individual slots).
   - Video Consultation Management (approve & activate private rooms, copy tokenized patient links, join directly as Doctor, revoke access).
   - Website Content Management (update editable doctor fields—years of experience, hospital affiliations, medical registration number, clinic address, fees, Google Maps embed URL, cancellation/rescheduling policies, and health articles).

---

## Environment Variables (`.env`)

Copy `.env.example` to `.env` and update all secrets before deploying:

```env
PORT=4000
NODE_ENV=development
PUBLIC_BASE_URL=http://localhost:5173

# Leave empty to use built-in SQLite (./data/clinic.db), or provide PostgreSQL connection URI:
DATABASE_URL=

# Doctor Admin Login Credentials (CHANGE IN PRODUCTION)
ADMIN_USERNAME=dr.sudheer
ADMIN_PASSWORD=kolors123
JWT_SECRET=replace-with-a-64-char-random-secret-key-in-production

# WebRTC ICE Servers (STUN defaults shown; add TURN server credentials for strict NAT networks)
VITE_ICE_SERVERS=[{"urls":"stun:stun.l.google.com:19302"},{"urls":"stun:stun1.l.google.com:19302"}]
```

---

## Running Locally

```bash
npm install
npm run dev
```

- **Frontend (Vite):** `http://localhost:5173`
- **Backend API & WebSocket Signaling:** `http://localhost:4000`
- **Admin Dashboard:** `http://localhost:5173/admin`

---

## Production Build & Deployment

```bash
npm run build
NODE_ENV=production node dist-server/index.js
```

In production, Express serves both `/api/*`, `/ws/video`, and the compiled Vite bundle in `dist/` on `PORT`.

### HTTPS & WebRTC Video Notes
- Browsers require **HTTPS** (or `localhost` during local development) for `navigator.mediaDevices.getUserMedia` (camera & microphone).
- Behind a reverse proxy (Nginx, Caddy, Cloudflare), make sure WebSocket upgrades are forwarded for `/ws/video` (`Upgrade` and `Connection: upgrade` headers).
- For reliable video calls across symmetric corporate/mobile NAT firewalls, configure a **TURN** server in `VITE_ICE_SERVERS` alongside STUN.

---

## Native Mobile Apps (iOS & Android)

### 1. Native Android (`android/` — Kotlin 2.1.0 + Jetpack Compose)
- Open `android/` in **Android Studio**.
- In `android/app/build.gradle.kts`, debug builds point to `http://10.0.2.2:4000` (Android Emulator → host `localhost:4000`); update release URLs to your deployed Render URL before building a release APK/AAB.
- Features: Email + OTP login/registration (auto-logs in existing accounts, collects personal details for new accounts), live booking flow, upcoming/past visits, in-app WebRTC video consultation room, health articles, and profile management.

### 2. Native iOS (`ios/` — Swift / SwiftUI)
- On macOS, generate the Xcode project using [XcodeGen](https://github.com/yonaskolb/XcodeGen) (`cd ios && xcodegen generate`) or create a new iOS App target in Xcode and add `ios/DrKanugulaSudheer/` sources, `Resources/doctor-profile.jpeg`, and `Info.plist`.
- `DEBUG` builds connect to `http://localhost:4000` (iOS Simulator); `RELEASE` builds connect to your deployed Render HTTPS endpoint.

### Email OTP Delivery
- Configure `RESEND_API_KEY` and `EMAIL_FROM` in `.env` for live Email OTP delivery via Resend.
- When `RESEND_API_KEY` is omitted in development, OTP codes print to the server console and return a `devOtp` hint for immediate testing.

---

## Editable Doctor & Clinic Configuration

By design, unverified fields (years of experience, hospital affiliations, medical registration number, consultation fees, exact clinic street address, and clinic hours) are **not invented**. Log into `/admin` -> **Website Content** to update them anytime; changes persist in the database and update the public site immediately.
