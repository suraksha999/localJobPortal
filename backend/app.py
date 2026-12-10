"""
KaamConnect Python Flask REST API
Supports MySQL relational persistence, PBKDF2 password hashing, JWT bearer auth,
role-based access control (worker, employer, admin), and weighted job matching.
"""

import os
from functools import wraps
from datetime import datetime, timedelta, timezone
from flask import Flask, request, jsonify, g
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import mysql.connector
import jwt
from dotenv import load_dotenv
from matching import calculate_match

load_dotenv()

app = Flask(__name__)
CORS(app, origins=os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(","))

JWT_SECRET = os.getenv("JWT_SECRET") or os.urandom(32).hex()
ALLOWED_CERT_EXTENSIONS = {"pdf", "png", "jpg", "jpeg"}


def get_db():
    return mysql.connector.connect(
        host=os.getenv("MYSQL_HOST", "localhost"),
        port=int(os.getenv("MYSQL_PORT", "3306")),
        user=os.getenv("MYSQL_USER", "root"),
        password=os.getenv("MYSQL_PASSWORD", ""),
        database=os.getenv("MYSQL_DATABASE", "kaamconnect_db"),
    )


def create_token(user_id: int, role: str) -> str:
    payload = {
        "sub": user_id,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=24),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


def auth_required(roles=None):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            header = request.headers.get("Authorization", "")
            if not header.startswith("Bearer "):
                return jsonify({"error": "Authentication required"}), 401
            token = header.split(" ", 1)[1].strip()
            try:
                payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
            except jwt.PyJWTError:
                return jsonify({"error": "Invalid or expired token"}), 401
            if roles and payload.get("role") not in roles:
                return jsonify({"error": "Insufficient permissions"}), 403
            g.current_user = {"user_id": payload["sub"], "role": payload["role"]}
            return fn(*args, **kwargs)
        return wrapper
    return decorator


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "KaamConnect Flask API"})


@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}
    role = data.get("role")
    if role not in ("worker", "employer"):
        return jsonify({"error": "Public registration supports worker or employer roles only"}), 400

    full_name = (data.get("full_name") or "").strip()
    mobile = (data.get("mobile_number") or "").strip()
    email = (data.get("email") or "").strip() or None
    password = data.get("password") or ""

    if len(full_name) < 2 or len(mobile) < 10 or len(password) < 6:
        return jsonify({"error": "Valid name, 10-digit mobile number, and 6+ char password required"}), 400

    pw_hash = generate_password_hash(password, method="pbkdf2:sha256")
    conn = get_db()
    cur = conn.cursor(dictionary=True)
    try:
        cur.execute(
            "INSERT INTO Users (role, full_name, mobile_number, email, password_hash) VALUES (%s, %s, %s, %s, %s)",
            (role, full_name, mobile, email, pw_hash),
        )
        user_id = cur.lastrowid

        if role == "worker":
            cur.execute(
                """INSERT INTO WorkerProfiles
                   (user_id, state, district, city_village, work_location, primary_skill, years_experience, expected_daily_wage, availability_status)
                   VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)""",
                (
                    user_id,
                    data.get("state", "Karnataka"),
                    data.get("district", "Mysuru"),
                    data.get("city_village", "Mysuru"),
                    data.get("work_location", "Mysuru"),
                    data.get("primary_skill", "Construction Worker"),
                    float(data.get("years_experience", 0)),
                    int(data.get("expected_daily_wage", 500)),
                    data.get("availability_status", "Available Immediately"),
                ),
            )
        else:
            cur.execute(
                """INSERT INTO EmployerProfiles
                   (user_id, company_name, contact_person, business_category, business_location, state, district, city_village, description)
                   VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)""",
                (
                    user_id,
                    data.get("company_name", full_name),
                    full_name,
                    data.get("business_category", "General Contracting"),
                    data.get("business_location", "Mysuru"),
                    data.get("state", "Karnataka"),
                    data.get("district", "Mysuru"),
                    data.get("city_village", "Mysuru"),
                    data.get("description", ""),
                ),
            )
        conn.commit()
        token = create_token(user_id, role)
        return jsonify({"token": token, "user_id": user_id, "role": role}), 201
    except mysql.connector.Error as err:
        conn.rollback()
        return jsonify({"error": f"Registration failed: {err.msg}"}), 409
    finally:
        cur.close()
        conn.close()


@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    identifier = (data.get("identifier") or "").strip()
    password = data.get("password") or ""

    conn = get_db()
    cur = conn.cursor(dictionary=True)
    try:
        cur.execute(
            "SELECT user_id, role, full_name, mobile_number, email, password_hash, is_active FROM Users WHERE mobile_number = %s OR email = %s LIMIT 1",
            (identifier, identifier),
        )
        user = cur.fetchone()
        if not user or not check_password_hash(user["password_hash"], password):
            return jsonify({"error": "Invalid credentials"}), 401
        if not user["is_active"]:
            return jsonify({"error": "Account deactivated by administrator"}), 403
        token = create_token(user["user_id"], user["role"])
        user.pop("password_hash", None)
        return jsonify({"token": token, "user": user}), 200
    finally:
        cur.close()
        conn.close()


@app.route("/api/auth/me", methods=["GET"])
@auth_required()
def get_me():
    conn = get_db()
    cur = conn.cursor(dictionary=True)
    try:
        cur.execute(
            "SELECT user_id, role, full_name, mobile_number, email, is_active, created_at FROM Users WHERE user_id = %s",
            (g.current_user["user_id"],),
        )
        user = cur.fetchone()
        return jsonify({"user": user}), 200
    finally:
        cur.close()
        conn.close()


@app.route("/api/jobs", methods=["GET"])
def get_jobs():
    category = request.args.get("category")
    location = request.args.get("location")
    min_wage = request.args.get("min_wage", type=int)
    max_wage = request.args.get("max_wage", type=int)

    query = """
        SELECT j.*, ep.company_name, ep.verification_status
        FROM Jobs j
        JOIN EmployerProfiles ep ON j.employer_id = ep.employer_id
        WHERE j.status = 'Open'
    """
    params = []
    if category and category != "All":
        query += " AND j.category = %s"
        params.append(category)
    if location:
        like = f"%{location}%"
        query += " AND (j.city_village LIKE %s OR j.district LIKE %s OR j.job_location LIKE %s)"
        params.extend([like, like, like])
    if min_wage is not None:
        query += " AND j.daily_wage >= %s"
        params.append(min_wage)
    if max_wage is not None:
        query += " AND j.daily_wage <= %s"
        params.append(max_wage)
    query += " ORDER BY j.created_at DESC"

    conn = get_db()
    cur = conn.cursor(dictionary=True)
    try:
        cur.execute(query, tuple(params))
        return jsonify({"jobs": cur.fetchall()}), 200
    finally:
        cur.close()
        conn.close()


@app.route("/api/jobs", methods=["POST"])
@auth_required(roles=["employer"])
def create_job():
    data = request.get_json(silent=True) or {}
    conn = get_db()
    cur = conn.cursor(dictionary=True)
    try:
        cur.execute("SELECT employer_id FROM EmployerProfiles WHERE user_id = %s", (g.current_user["user_id"],))
        emp = cur.fetchone()
        if not emp:
            return jsonify({"error": "Employer profile not found"}), 404
        cur.execute(
            """INSERT INTO Jobs
               (employer_id, title, category, description, state, district, city_village, job_location,
                daily_wage, working_hours, experience_required, vacancies, job_duration, job_type,
                required_availability, start_date, application_deadline, contact_phone)
               VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)""",
            (
                emp["employer_id"],
                data.get("title"),
                data.get("category"),
                data.get("description"),
                data.get("state", "Karnataka"),
                data.get("district", "Mysuru"),
                data.get("city_village", "Mysuru"),
                data.get("job_location"),
                int(data.get("daily_wage", 500)),
                data.get("working_hours", "9:00 AM - 5:00 PM"),
                float(data.get("experience_required", 0)),
                int(data.get("vacancies", 1)),
                data.get("job_duration", "15 Days"),
                data.get("job_type", "Daily Wage"),
                data.get("required_availability", "Immediate"),
                data.get("start_date"),
                data.get("application_deadline"),
                data.get("contact_phone"),
            ),
        )
        conn.commit()
        return jsonify({"job_id": cur.lastrowid, "message": "Job published"}), 201
    finally:
        cur.close()
        conn.close()


@app.route("/api/applications", methods=["POST"])
@auth_required(roles=["worker"])
def apply_job():
    data = request.get_json(silent=True) or {}
    job_id = data.get("job_id")
    conn = get_db()
    cur = conn.cursor(dictionary=True)
    try:
        cur.execute("SELECT * FROM WorkerProfiles WHERE user_id = %s", (g.current_user["user_id"],))
        worker = cur.fetchone()
        cur.execute("SELECT * FROM Jobs WHERE job_id = %s", (job_id,))
        job = cur.fetchone()
        if not worker or not job:
            return jsonify({"error": "Worker or job not found"}), 404

        match_res = calculate_match(
            {
                "primary_skill": worker["primary_skill"],
                "additional_skills": [],
                "city_village": worker["city_village"],
                "district": worker["district"],
                "state": worker["state"],
                "years_experience": float(worker["years_experience"]),
                "availability_status": worker["availability_status"],
            },
            {
                "category": job["category"],
                "required_skills": [job["category"]],
                "city_village": job["city_village"],
                "district": job["district"],
                "state": job["state"],
                "experience_required": float(job["experience_required"]),
                "required_availability": job["required_availability"],
            },
        )

        cur.execute(
            "INSERT INTO Applications (job_id, worker_id, match_score, cover_note) VALUES (%s, %s, %s, %s)",
            (job_id, worker["worker_id"], match_res["total_score"], data.get("cover_note", "")),
        )
        conn.commit()
        return jsonify({"application_id": cur.lastrowid, "match": match_res}), 201
    except mysql.connector.IntegrityError:
        conn.rollback()
        return jsonify({"error": "Duplicate application is not allowed"}), 409
    finally:
        cur.close()
        conn.close()


@app.route("/api/matching/recommend", methods=["GET"])
@auth_required(roles=["worker"])
def recommend_jobs():
    conn = get_db()
    cur = conn.cursor(dictionary=True)
    try:
        cur.execute("SELECT * FROM WorkerProfiles WHERE user_id = %s", (g.current_user["user_id"],))
        worker = cur.fetchone()
        cur.execute("SELECT * FROM Jobs WHERE status = 'Open'")
        jobs = cur.fetchall()
        ranked = []
        for job in jobs:
            res = calculate_match(worker, job)
            ranked.append({"job": job, "match": res})
        ranked.sort(key=lambda x: x["match"]["total_score"], reverse=True)
        return jsonify({"recommendations": ranked}), 200
    finally:
        cur.close()
        conn.close()


@app.route("/api/admin/stats", methods=["GET"])
@auth_required(roles=["admin"])
def admin_stats():
    conn = get_db()
    cur = conn.cursor(dictionary=True)
    try:
        cur.execute("SELECT COUNT(*) AS count FROM WorkerProfiles")
        workers = cur.fetchone()["count"]
        cur.execute("SELECT COUNT(*) AS count FROM EmployerProfiles")
        employers = cur.fetchone()["count"]
        cur.execute("SELECT COUNT(*) AS count FROM Jobs")
        jobs = cur.fetchone()["count"]
        cur.execute("SELECT COUNT(*) AS count FROM Applications")
        apps = cur.fetchone()["count"]
        return jsonify({"workers": workers, "employers": employers, "jobs": jobs, "applications": apps}), 200
    finally:
        cur.close()
        conn.close()


@app.route("/api/admin/employers/<int:employer_id>/verify", methods=["PATCH"])
@auth_required(roles=["admin"])
def verify_employer(employer_id: int):
    data = request.get_json(silent=True) or {}
    status = data.get("verification_status")
    if status not in ("Verified", "Rejected", "Pending"):
        return jsonify({"error": "Invalid verification status"}), 400
    conn = get_db()
    cur = conn.cursor()
    try:
        cur.execute(
            "UPDATE EmployerProfiles SET verification_status = %s, verified_at = NOW() WHERE employer_id = %s",
            (status, employer_id),
        )
        conn.commit()
        return jsonify({"message": f"Employer marked {status}"}), 200
    finally:
        cur.close()
        conn.close()


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5000")), debug=False)
