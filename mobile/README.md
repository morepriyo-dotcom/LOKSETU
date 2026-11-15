# LOKSETU Mobile Application (React Native / Expo)

> **LOKSETU** – AI-Powered Citizen–Government Connectivity and Accountability Mobile Application  
> Built with **React Native (0.88)**, **Expo (SDK 58)**, TypeScript, `@expo/vector-icons`, `expo-image-picker`, `expo-location`, and `AsyncStorage`.

---

## 📱 Mobile Architecture & Features

1. **Native Bottom Tab Navigation:**
   - **Home:** Personalized civic greeting, active SLA counters, quick action triggers, and recent grievances feed.
   - **Services:** Searchable directory of verified Telangana and Central portals (MeeSeva, ePASS, Dharani, Prajavani, GHMC, Hawk-Eye, Aarogyasri) with eligibility requirements and official portal launch.
   - **File Grievance (+ Center Action):** Camera snapshot capture, gallery picker, live GPS coordinates auto-tagging, priority picker, and bilingual AI prompt auto-fill.
   - **AI Assistant:** Conversational Telugu & English chatbot for natural-language grievance intake and 1-tap complaint registration.
   - **Dashboard:** Adaptive role workbench that dynamically switches interface based on the active role (Citizen personal tracker, Officer workbench with evidence upload, Supervisor queue, and Collector command center).

2. **Presentation Role Switcher:**
   - Instant header pill to switch between all 6 personas (**Citizen**, **Field Officer**, **Supervisor**, **District Collector**, **State Admin**, and **Platform Admin**) with 1 tap.

3. **Lifecycle Tracking & Dispute Workflow:**
   - 6-Stage visual milestone stepper.
   - Real-time SLA target hours countdown.
   - Citizen 5-Star quality rating and **Dispute / Reopen** button with direct supervisory escalation.
   - Officer status updates (`In Progress`, `Needs Info`, `Resolved`) with evidence logging.

---

## 🚀 How to Run the Mobile App

### Option 1: Run via Expo Go on Physical Phone (Android / iOS)
1. Install the free **Expo Go** app from Google Play Store or Apple App Store.
2. In the `mobile` directory, run:
   ```bash
   cd mobile
   npx expo start
   ```
3. Scan the generated QR code with your phone camera (iOS) or Expo Go app (Android).

---

### Option 2: Run in Android Emulator
1. Make sure Android Studio and Android Virtual Device (AVD) are configured.
2. Run:
   ```bash
   cd mobile
   npx expo start --android
   ```

---

### Option 3: Run in Web Browser (Instant Mobile Preview)
1. Run:
   ```bash
   cd mobile
   npx expo start --web
   ```
2. The mobile app will open in your browser at `http://localhost:8081` with full phone touch gestures and responsive styling.

---

### Option 4: Build Standalone Android APK (EAS Build)
To generate an installable `.apk` file for Android:
1. Install EAS CLI:
   ```bash
   npm install -g eas-cli
   ```
2. Configure build:
   ```bash
   eas build -p android --profile preview
   ```
