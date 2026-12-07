# Gender Party — Digital Invitation & RSVP

## Cloud Database Configuration (Firebase Firestore)

Guest RSVPs and organizer updates (venue location & main hero photo) sync in real time across devices using **Firebase Firestore**, with automatic `localStorage` fallback when offline.

1. **Where to place your Firebase credentials:**  
   Edit `/firebase-applet-config.json` at the project root:
   ```json
   {
     "projectId": "YOUR_PROJECT_ID",
     "appId": "YOUR_APP_ID",
     "apiKey": "YOUR_API_KEY",
     "authDomain": "YOUR_PROJECT.firebaseapp.com",
     "firestoreDatabaseId": "(default) or your named Firestore database ID"
   }
   ```
2. **Where Firebase is initialized:**  
   `/src/firebase.ts` reads `firebase-applet-config.json` and initializes `getFirestore(app, firebaseConfig.firestoreDatabaseId)`.
3. **Security Rules & Collections:**  
   `/firestore.rules` secures `/rsvps/{rsvpId}` and `/eventSettings/main` (validated against `/firebase-blueprint.json`).
4. **Organizer Workspace PIN:**  
   Click **„ორგანიზატორის სივრცე“ / „Organizer Workspace“** in the card footer and enter PIN **`2712`**.
