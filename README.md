# RoamIQ — Smart AI Travel & Heritage Portal

Welcome to **RoamIQ**, a full-stack AI-powered tourism discovery, trip planning, and booking platform built with **React**, **FastAPI**, and **MySQL**.

Instead of a static travel directory, RoamIQ brings together curated destinations, heritage stays, local dining, festivals, and an intelligent AI concierge that actually knows what's in your database. Whether you're a traveler looking to plan a weekend hill-station escape or an administrator managing dozens of places and bookings, everything lives cleanly in one place.

---

## ✨ What Makes RoamIQ Special

### For Travelers
* **Explore Without Friction:** Land right on the discovery portal—browse destinations by category (*Temples & Heritage*, *Beaches & Coast*, *Hill Stations*, *Museums & Culture*, *Wildlife & Nature*), check hotels, restaurants, upcoming festivals, and tour packages.
* **Natural-Language AI Search:** Type what you're actually thinking—like *"peaceful hill station"* or *"heritage temple in Madurai"*—and let the AI parse your intent and filter matching places.
* **AI Trip Itinerary Planner:** Pick your trip duration, budget tier, starting city, and interests. RoamIQ pulls real places, hotels, restaurants, and events from MySQL to craft a day-by-day plan you can save and share via a unique link.
* **Interactive Maps & AI Review Summaries:** Every destination modal includes an embedded OpenStreetMap view, tourist reviews, and an AI-generated summary of visitor pros and cons.
* **RoamIQ Concierge Chatbot:** A floating AI travel assistant ready to answer questions about timings, entry fees, festivals, and packages.
* **Personal Account & Booking History:** Create one personal traveler account (enforced by unique email & phone), book tour packages, hotel stays, or guided visits, and track or cancel your bookings anytime.

### For Administrators
* **Protected Admin Portal (`/admin/login`):** Strictly separated from the public landing page and protected by JWT role verification.
* **All-in-One Management:** Manage Tourist Places, Categories, Attractions, Hotels, Restaurants, Events & Festivals, Tour Packages, Gallery Media, Bookings (with View Details & Delete), Enquiries, Reviews, Reports, and Site Settings.
* **AI Admin Helpers:** Generate destination descriptions & highlights with one click, and draft polite replies to tourist enquiries using AI.
* **Analytics & CSV Export:** View category breakdowns, AI review sentiment stats, and export place analytics directly to CSV.

---

## 🛠️ Tech Stack

* **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons
* **Backend:** Python, FastAPI, SQLAlchemy ORM, Pydantic, JWT (`python-jose`), Passlib/Bcrypt
* **Database:** MySQL (XAMPP / MariaDB via `pymysql`)
* **AI Layer:** Supports free & open-source providers (**Groq** Llama 3.3 70B, **Google Gemini**, or local **Ollama**) via `.env`, plus a built-in smart database-grounded fallback so every AI feature works even offline or without an API key.

---

## 🚀 Running Locally

### 1. Start MySQL (XAMPP)
Make sure MySQL is running on `localhost:3306` (default XAMPP `root` with empty password). The backend automatically creates the `tourism_portal` database, tables, and sample seed data on first startup.

### 2. Start the FastAPI Backend
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install fastapi uvicorn sqlalchemy pymysql pydantic pydantic-settings python-jose[cryptography] passlib[bcrypt] bcrypt==4.0.1 python-multipart httpx python-dotenv
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```
* Optional: Add your free `GROQ_API_KEY`, `GEMINI_API_KEY`, or `OLLAMA_BASE_URL` inside `backend/.env`.
* API Swagger Docs will be live at `http://127.0.0.1:8000/docs`.

### 3. Start the React Frontend
```powershell
cd frontend
npm install
npm run dev
```
* Open `http://localhost:5173` in your browser.
* To access the Admin Portal, visit `http://localhost:5173/admin/login`.

---

## 📁 Project Structure

```text
├── backend/
│   ├── app/
│   │   ├── ai_service.py    # AI Trip Planner, Search, Chatbot, Review Summary & Admin Copywriter
│   │   ├── auth.py          # JWT & role-based auth helpers
│   │   ├── config.py        # Environment settings
│   │   ├── database.py      # MySQL engine & auto-DB creation
│   │   ├── main.py          # FastAPI REST & Admin endpoints
│   │   ├── models.py        # SQLAlchemy ORM models (13+ tables)
│   │   ├── schemas.py       # Pydantic request/response schemas
│   │   └── seed.py          # Initial tourism dataset & admin seed
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/      # Navbar, Footer, SplashIntro, AIChatWidget
    │   ├── pages/           # PublicPortal, TripPlannerPage, BookingPage, BookingHistoryPage,
    │   │                    # LoginPage, RegisterPage, ContactPage, AdminLogin, AdminDashboard
    │   ├── api.ts           # Fetch wrapper & session helpers
    │   └── types.ts         # TypeScript interfaces
    └── package.json
```
