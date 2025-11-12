# RITZ® Expo Mobile (iOS/Android)

Minimal booking shell that calls your **Firebase Functions API** to create bookings.

## Prereqs
- Node 18+
- `npm i -g expo-cli` (or use `npx expo`)
- Your deployed Functions URL from the web stack

## Setup
```bash
npm i
# Create .env with your API base (same Functions URL you used for web)
echo EXPO_PUBLIC_FUNCTIONS_BASE_URL=https://us-central1-YOUR_PROJECT.cloudfunctions.net/api > .env
npm start
```
Then scan the QR with Expo Go (iOS/Android).

## What it does
- EN/AR toggle
- Hourly / One-Way / Airport
- Client-side quote estimate
- POST `/booking` → returns booking id and navigates to a confirmation screen

## Next steps
- Add auth via SMS/Email with Firebase Auth
- Add live driver tracking (Mapbox) & push notifications
