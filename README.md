# KaamConnect — Local Job and Skill Matching Portal for Daily Wage Workers

**Tagline:** *Connecting Skills to Opportunities, One Job at a Time.*

KaamConnect is a full-stack community employment platform connecting unskilled and semi-skilled daily wage workers with local employers based on skills, location, experience, availability, and expected daily wages.

---

## Runtime Mode Notice

- **AI Studio Live Preview Mode (`localStorage` + Modular Data Layer):** The interactive web preview running on port 3000 operates in **Local Demonstration Mode** using modular browser `localStorage` persistence and realistic Mysuru, Karnataka sample data, because the preview sandbox does not execute a standalone Python Flask server or connect to a live MySQL instance.
- **Full-Stack Production Blueprint (`backend/` + `database/`):** Complete Python Flask REST APIs (`backend/app.py`, `backend/matching.py`) and the normalized 13-table MySQL relational schema (`database/schema.sql`, `database/seed.sql`) are included in this repository. Setting `VITE_API_BASE_URL` switches the modular service layer (`src/services/dataService.ts`) to communicate with the Flask API.

---

## Project Architecture

```text
├── index.html                 # Entry HTML with synced metadata & typography
├── src/
│   ├── types/                 # Shared TypeScript interfaces for Users, Jobs, Matches
│   ├── data/                  # Mysuru, Karnataka demonstration seed dataset & i18n
│   ├── utils/                 # Weighted rule-based skill matching engine (TypeScript)
│   ├── services/              # Modular data access layer (localStorage + Flask REST ready)
│   ├── components/            # Reusable Header, Footer, Leaflet Map, MatchCard, Calculator
│   └── pages/                 # All 17 portal views (Public, Worker, Employer, Admin)
├── backend/
│   ├── app.py                 # Python Flask REST API with PBKDF2 hashing & JWT RBAC
│   ├── matching.py            # Python implementation of the weighted matching algorithm
│   └── requirements.txt       # Flask & MySQL dependencies
└── database/
    ├── schema.sql             # 13-table MySQL relational schema (PKs, FKs, indexes)
    └── seed.sql               # Mysuru, Karnataka sample data
```

---

## Weighted Skill Matching Algorithm

Each worker-job pair is evaluated deterministically using four weighted criteria (each scored 0–100):

$$\text{Total Match Score} = (\text{Skill Match} \times 0.50) + (\text{Location Match} \times 0.25) + (\text{Experience Match} \times 0.15) + (\text{Availability Match} \times 0.10)$$

- **80% – 100%:** Excellent Match
- **60% – 79%:** Good Match
- **Below 60%:** Partial Match

### Worked Example (Ravi Kumar)
- **Worker:** Ravi Kumar · Skill: `Electrician` · Experience: `3 years` · Location: `Mysuru` · Expected Wage: `₹700/day` · Availability: `Available Immediately`
- **Job:** `Electrician Required` · Category: `Electrician` · Location: `Mysuru` · Required Experience: `2 years` · Schedule: `Immediate`
  - **Skill Match:** `100` (Direct primary skill match) × `0.50` = `50.0`
  - **Location Match:** `100` (Same city: Mysuru) × `0.25` = `25.0`
  - **Experience Match:** `100` (`3 yrs >= 2 yrs`) × `0.15` = `15.0`
  - **Availability Match:** `100` (Immediate match) × `0.10` = `10.0`
  - **Total Match Score:** **100%** (*Excellent Match*)

---

## Database Relationships (13 Tables)

1. `Users` (1:1) → `WorkerProfiles` / `EmployerProfiles`
2. `WorkerProfiles` (M:N via `WorkerSkills`) ↔ `Skills`
3. `EmployerProfiles` (1:N) → `Jobs`
4. `Jobs` (M:N via `JobRequiredSkills`) ↔ `Skills`
5. `Jobs` & `WorkerProfiles` (M:N via `Applications`, unique `(job_id, worker_id)` prevents duplicate applications)
6. `Jobs` & `WorkerProfiles` (M:N via `SavedJobs`)
7. `Jobs` & `Users` → `Reviews` (unique `(job_id, reviewer_user_id, reviewee_user_id)` prevents duplicate reviews)
8. `Users` → `Notifications`, `Complaints`
9. `WorkerProfiles` → `Certificates`

---

## Local Installation & Execution

### 1. Frontend (React + Vite)
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

### 2. MySQL Database
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

### 3. Python Flask Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
export MYSQL_HOST=localhost MYSQL_USER=root MYSQL_PASSWORD=your_password JWT_SECRET=your_secret
python app.py
```

---

## Demonstration Login Credentials (Sample Environment Only)

| Role | Mobile / Email | Password |
| :--- | :--- | :--- |
| **Worker (Ravi Kumar)** | `9845011101` | `worker123` |
| **Worker (Lakshmi Devi)** | `9845011102` | `worker123` |
| **Employer (Chamundi Builders)** | `9880022201` | `employer123` |
| **Employer (Mysuru Heritage)** | `9880022202` | `employer123` |
| **Administrator** | `admin@kaamconnect.demo` | `admin@kaam2026` |

*(Note: All names, employers, ratings, and statistics in the sample dataset are demonstration records for college project evaluation.)*
