# MediSlot · Clinic appointment booking

ITUE301 Set B · D25AIML087 · Batch B

## Local setup

Use Node.js 24, npm and MongoDB 8. From the repository root, run these commands in PowerShell in separate terminals.

1. Start MongoDB if it is not already listening on 127.0.0.1:27017.

```powershell
New-Item -ItemType Directory -Force .data
mongod --dbpath .data --bind_ip 127.0.0.1 --port 27017
```

2. Install the API. On first setup copy the example and edit the local file. Set JWT_SECRET to a long random value, DOCTOR_PASSWORD to a private password of at least eight characters, MONGO_URI to mongodb://127.0.0.1:27017/medislot and PORT to 5000.

```powershell
cd backend
npm ci
Copy-Item .env.example .env
notepad .env
npm run seed
npm start
```

The backend also starts with `node server.js`. Seeding initializes indexes and inserts missing doctors and the doctor login (doctor@medislot.test). Existing credentials are preserved. Use Compass to inspect the User, Doctor and Appointment collections in medislot.

3. Start the web client in another terminal.

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Open http://localhost:5173. For production chunk inspection stop the dev server, run `npm run build`, then `npm run preview -- --port 5173`. Keep both real .env files private.

## Demo and API

Create a patient account, book a future slot, then use My appointments to filter or cancel. A video visit costs 80% of the listed fee rounded to the nearest rupee. Sign out and use the seeded doctor account to change availability. Open Doctor panel and refresh the queue to see new bookings. Click Check in, Start consultation and Complete visit in order. Select All to see completed and cancelled visits. Patients can refresh My appointments to see the latest status.

Import MediSlot.postman_collection.json. Set local collection values for password and doctorPassword. Choose a new email and a free future date and timeSlot for each run. Send requests in order. The fourth toggle restores the third doctor's availability. Do not publish local values or tokens.

| Method | Path relative to /api/v1 | Access |
| --- | --- | --- |
| POST | /auth/register | Public, creates a patient |
| POST | /auth/login | Public, one-hour JWT |
| GET | /doctors | Public |
| PATCH | /doctors/:id | Doctor, toggles availability |
| POST | /appointments | Patient |
| GET | /appointments | Doctor, clinic-wide visit queue |
| GET | /appointments/my | Patient |
| PATCH | /appointments/:id/cancel | Owning patient, booked only |
| PATCH | /appointments/:id/status | Doctor, next status only |

Use a Bearer token for protected routes. Supply the MongoDB appointment _id in the URL and a JSON body such as `{"status":"checked-in"}`. The sequence is booked → checked-in → in-consultation → completed.

## Task 2 · Vite production measurements

| Doctor panel | Main JS (kB) | Main gzip (kB) | Separate panel (kB) |
| --- | ---: | ---: | ---: |
| Eager (33e60e5) | 275.95 | 87.76 | — |
| Lazy (ef19d87) | 276.19 | 88.09 | 1.14 |

The expanded panel with the visit queue subsequently measured 2.90 kB (1.18 kB gzip), with the main bundle still at 276.19 kB.

The small panel moved into its own chunk. The main bundle grew 0.24 kB with the lazy loader. A throttled Chrome run recorded zero DoctorPanel requests during the patient flow and one after doctor sign-in.

## Task 3 · Richardson Maturity Model

Level 2 uses resource URLs for doctors and appointments with GET, POST and PATCH.  
HTTP status codes convey outcomes such as 201 and 409. Responses lack the hypermedia controls needed for Level 3.

## Task 5 · Doctor directory cache

Postman collection run with Newman against local MongoDB, 8 December 2026. Each availability toggle invalidated the 60-second cache before the next pair of reads.

| Trial | MISS (ms) | HIT (ms) |
| --- | ---: | ---: |
| 1 | 6 | 4 |
| 2 | 6 | 3 |
| 3 | 6 | 3 |
| Average | 6.00 | 3.33 |

The cached requests averaged 2.67 ms faster in this run because they skipped the MongoDB query.

### Three backend instances

Each node-cache copy can go stale after another instance changes availability. Use a shared Redis cache with coordinated invalidation.  
In-process events can disappear on restart. Publish through a transactional outbox to a durable queue with idempotent reminder workers.  
Two instances can both pass a preliminary slot lookup. The partial unique index already arbitrates active slots in MongoDB and duplicate writes return 409.  
Keep shared state outside the stateless API instances so any instance can handle a request using the verified JWT.
