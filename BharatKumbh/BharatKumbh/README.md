# BharatKumbh – Maha Kumbh Nashik 2027

- **mobile/**  – React Native (Expo) app: Pilgrim, Volunteer, Medical Team and Admin experiences
- **backend/** – Node.js + Express + MongoDB (MERN) REST API with JWT auth

## 1. Run the backend
Requirements: Node 18+ and MongoDB (local, or a free MongoDB Atlas URI).

```bash
cd backend
npm install
# edit .env  ->  MONGO_URI=...   JWT_SECRET=...
npm run seed      # creates demo users, 17 places, inventory, sample data
npm start         # http://localhost:5000
```
Open http://localhost:5000 – you should see `{"ok":true,...}`.

Demo logins (created by the seed):
| Role | User | Password |
|---|---|---|
| Admin | admin@kumbh.com | admin123 |
| Volunteer | volunteer@kumbh.com | volunteer123 |
| Medical Team | medical@kumbh.com | medical123 |
| Pilgrim | pilgrim@kumbh.com | pilgrim123 (or "Continue as Guest") |

## 2. Run the mobile app
```bash
cd mobile
npm install
# edit src/config.js -> API_URL
npx expo start
```
Scan the QR with the **Expo Go** app (same Wi-Fi) or press `a` for an Android emulator.
The project uses **Expo SDK 58**, which matches the current Expo Go app. If Expo Go says the project is incompatible, update Expo Go from the store.

Troubleshooting:
- Stuck on a red/white error screen: run `npx expo start -c` to clear the cache.
- Login says "Cannot reach server": backend not running, wrong `API_URL`, or phone on a different Wi-Fi / firewall blocking port 5000.
- Try `npx expo-doctor` and `npx expo install --fix` to check package versions.

`API_URL` in `src/config.js`:
- Android emulator: `http://10.0.2.2:5000/api` (default)
- Real phone: `http://<your-PC-IP>:5000/api` (e.g. `http://192.168.1.5:5000/api`; allow port 5000 in your firewall)
- Deployed backend: `https://your-server/api`

## App flow, video, language & colour theme
1. **Intro video** -> button "Get Started for Bharatkumbh"
2. **Select language** (Marathi / Hindi / English) -> the whole app continues in that language (menus, screens, forms, assistant answers). Change it any time in **Profile > Language**.
3. **Login** (or Continue as Guest).

- **Your own video:** replace `mobile/assets/intro.mp4` with your video (same file name, MP4/H.264; portrait looks best; keep it small, ideally under ~15 MB). The video I included is only a plain placeholder.
- **Colour theme:** open **Profile > Theme** and pick Saffron, Royal Blue, Emerald, Maroon or Royal Purple (it is remembered). To change the first-launch theme or add your own colours, edit `mobile/src/theme.js` (`DEFAULT_THEME` and the `THEMES` list).
- **Translations:** Hindi/Marathi text lives in `mobile/src/phrases.js` (`['English','Hindi','Marathi']`). Any text not in that list simply stays in English; add a line to translate it. Pop-up alert messages are still English.

## 3. Build an installable APK
```bash
npm i -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview     # produces an .apk
```

## Feature map (screens from your screenshots)
**Common**: language select (Marathi/Hindi/English), role-based login, guest pilgrim, sign-up, profile + sign out.

**Pilgrim**: Home (hero carousel, attractions, dignitary carousel, Taste of Nashik, safety note, Sacred Services grid), side menu, Navigation (GPS, filters Ghats/Temples/Camps/Medical/Other, distance + live crowd level, open in maps), Medical request form (validated), Assistant (16 quick questions, live crowd/medical data), QR Check-in (camera QR scan, entry point, group size, luggage, destination, contacts, group selfie), Lost & Found (lost/found, search, photos, recent reports), About Us, red SOS button (sends GPS location).

**Volunteer**: dashboard (pending SOS, my tasks, lost/found), Tasks (All/Assigned/In Progress/Completed), Lost & Found (add entry, match), SOS alerts (accept/resolve), team Chat.

**Medical Team**: dashboard (All/Pending/Active/Critical), Cases (start/resolve), Camp info, Inventory (low-stock warning, +/-).

**Admin**: dashboard stats + recent activity, Volunteers (activate/deactivate), QR Registrations (filter by destination, details with selfie, Call/SMS), Emergency (filters, details, Open in Maps, Resolve), Lost & Found (search, filters, report details).

## API overview
`POST /api/auth/register|login` · `GET /api/auth/me` · `POST|GET /api/registrations` · `POST|GET /api/lostfound` · `PATCH /api/lostfound/:id/match` · `POST|GET /api/sos` · `PATCH /api/sos/:id/accept|start|resolve` · `POST|GET /api/medical` · `PATCH /api/medical/:id/status` · `GET /api/places` · `GET|PATCH /api/inventory` · `GET /api/camp` · `GET|POST /api/messages` · `GET /api/volunteers` · `GET /api/stats`

## Things to customise
- `mobile/src/data.js`: team names/LinkedIn links, attractions, food, dignitaries, assistant answers.
- Photos in the screenshots are replaced with emoji placeholders (the images weren't extractable as assets). Drop your images in `mobile/assets/` and swap them into `Home.js` / `About.js`.
- Menu/tab labels are translated into Hindi & Marathi; long assistant answers are English only.
- Production: set a strong `JWT_SECRET`, restrict CORS, and consider storing photos in cloud storage instead of base64 in MongoDB.
