# Plus Sixty — Google Play Store Submission Package

All release binaries, store graphics, screenshots across phone & tablet sizes, and submission copy are packaged in this folder (`play-store-release/`).

---

## 1. Folder Contents

- **`app-bundle/Plus-Sixty-PlayStore.aab`** — Signed Android App Bundle (`versionCode 2`, `versionName 1.0.0`, `compileSdk 36`, `targetSdk 36`, `minSdk 26`, 64-bit `arm64-v8a` + 16 KB ELF aligned). Upload **this `.aab`** in Google Play Console → Production / Closed Testing.
- **`app-bundle/Plus-Sixty.apk`** — Signed Release APK (`com.drsudheer.clinic`) for direct phone testing and website APK download (`https://plussixty.in/downloads/plus-sixty.apk`).
- **`graphics/app-icon-512x512.png`** — 512 × 512 px high-res app icon (32-bit PNG).
- **`graphics/feature-graphic-1024x500.png`** — 1024 × 500 px Feature Graphic.
- **`graphics/screenshots/phone/`** — 5 Phone screenshots (`1080 × 1920` px, 9:16 portrait).
- **`graphics/screenshots/tablet-7inch/`** — 4 7-inch Tablet screenshots (`1200 × 1920` px).
- **`graphics/screenshots/tablet-10inch/`** — 4 10-inch Tablet screenshots (`1600 × 2560` px).

*(Important: Also keep a secure backup of `android/upload-keystore.jks` and `android/keystore.properties`, which are excluded from Git for security.)*

---

## 2. Copy-Paste Store Listing Copy

- **App Name (max 30 chars):** `Plus Sixty`
- **Short Description (max 80 chars):** `Book senior care clinic visits & video consultations with Dr. Kanugula Sudheer.`
- **App Category:** `Medical`
- **Default Language:** `English (India) – en-IN`
- **Developer / Support Email:** `plussixty9@gmail.com`
- **Support Phone:** `+91 9440412613`
- **Website:** `https://plussixty.in/`

### Full Description
> Plus Sixty is the official patient appointment and teleconsultation app for **Dr. Kanugula Sudheer — MD (General Medicine), FIAMS** at MVP Colony, Visakhapatnam, Andhra Pradesh.
>
> Designed specifically for senior citizens and adult patients managing chronic metabolic and general medical conditions, Plus Sixty makes scheduling clinic visits and attending online video consultations simple, personal, and organized.
>
> **Key Features**
> - **In-Person Visakhapatnam Clinic Visits:** View real-time open slots at Kaveraa Nilayam, 1st Line behind TTD Kalyan Mandapam, MVP Colony, Visakhapatnam.
> - **Encrypted In-App Video Consultations:** Consult Dr. Kanugula Sudheer face-to-face inside private, appointment-verified WebRTC video rooms—no extra video app needed.
> - **Guided 5-Step Booking & Razorpay Pre-Payment:** Select consultation type, date, and time slot, review transparent INR fees, and confirm instantly using UPI, Debit/Credit Cards, or NetBanking powered by Razorpay.
> - **Visit History & Notifications:** Track booked appointments, receive confirmations and visit reminders, and manage follow-ups from My Visits.
> - **Senior-Friendly Themes:** Choose System Default, Light, or Dark mode with clear typography and accessible controls.
> - **Full Privacy & Account Control:** Update profile details or permanently delete your account and personal profile anytime in-app or at `https://plussixty.in/delete-account`.
>
> **General Medicine Consultation Areas**
> - Chronic metabolic & senior citizen care
> - Diabetes management & HbA1c follow-up
> - Blood pressure & hypertension monitoring
> - Thyroid-related conditions
> - Fever, acute infections, respiratory & digestive health
> - Preventive healthcare checkups
>
> *Medical Disclaimer: Plus Sixty is intended for non-emergency appointment scheduling and follow-up consultations. For medical emergencies, please visit the nearest hospital emergency department immediately.*

---

## 3. App Access (Google Play Reviewer Demo Credentials)

In **Google Play Console → App Content → App Access**, select **"All or some functionality is restricted"** and provide:

- **Login Type:** Email + 6-Digit One-Time Code (OTP)
- **Reviewer Email:** `reviewer@plussixty.in`
- **Verification OTP:** `482910`
- **Instructions:** Enter `reviewer@plussixty.in` on the Email Login screen, tap **Send Verification Code**, enter `482910` on the OTP screen, and tap **Verify & Continue** to explore Home, 5-step Booking, Visits, Video UI, Notifications, and Profile. *(Requires `REVIEWER_DEMO_EMAIL=reviewer@plussixty.in` and `REVIEWER_DEMO_OTP=482910` in Render Environment Variables.)*

---

## 4. Required Policy URLs & Data Safety

- **Privacy Policy URL:** `https://plussixty.in/privacy-policy`
- **Account Deletion URL:** `https://plussixty.in/delete-account`
- **Terms & Conditions URL:** `https://plussixty.in/terms-and-conditions`
- **Refund & Cancellation Policy URL:** `https://plussixty.in/refund-policy`
- **Support / Contact URL:** `https://plussixty.in/contact`

### Data Safety Form Summary
- **Encrypted in transit:** Yes (HTTPS/TLS)
- **Account deletion available:** Yes (in-app under Profile → Delete Account & Data, and via web at `https://plussixty.in/delete-account`)
- **Data Collected:**
  - Personal info: Name, Email address, Phone number (required for account & booking)
  - Health / Medical info: Reason for consultation, age, optional blood group (collected only when booking)
  - App activity / Notifications: Local & booking notifications (app functionality only)
  - Financial info: Processed via Razorpay SDK; card/UPI credentials are never stored by Plus Sixty
- **Data Shared:** None sold or shared for advertising; payments processed securely by Razorpay, transactional OTP emails sent via Brevo.
- **Location Collected:** **No** (not collected).

---

## 5. Website Switch After Play Store Approval

Once Google Play approves the app and gives you your Play Store URL, set this environment variable in **Vercel → Settings → Environment Variables** and redeploy (no code edits needed):

- `VITE_PLAY_STORE_URL` = `https://play.google.com/store/apps/details?id=com.drsudheer.clinic`
