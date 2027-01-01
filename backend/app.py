
import os
import hmac
import sqlite3
from functools import wraps
from datetime import timedelta

from flask import Flask, request, jsonify, g
from flask_cors import CORS
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired
from werkzeug.security import generate_password_hash, check_password_hash


app = Flask(__name__)

app.config["SECRET_KEY"] = os.getenv(
    "CAMPUSPREP_SECRET_KEY",
    "development-only-change-this-secret"
)

CORS(
    app,
    resources={
        r"/api/*": {
            "origins": [
                "http://localhost:5173",
                "http://127.0.0.1:5173",
                os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
            ]
        }
    }
)

DB_PATH = os.path.join(os.path.dirname(__file__), "campusprep.db")
TOKEN_MAX_AGE = 24 * 60 * 60

serializer = URLSafeTimedSerializer(app.config["SECRET_KEY"])


# ---------------- DATABASE ----------------

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def create_table():
    conn = get_db_connection()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS students (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            college TEXT,
            department TEXT,
            password TEXT NOT NULL
        )
    """)

    conn.execute("""
        CREATE TABLE IF NOT EXISTS test_results (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL,
            test_type TEXT NOT NULL,
            score INTEGER NOT NULL,
            total_questions INTEGER NOT NULL,
            percentage REAL NOT NULL,
            FOREIGN KEY(student_id) REFERENCES students(id)
        )
    """)

    conn.execute("""
        CREATE TABLE IF NOT EXISTS questions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category TEXT NOT NULL,
            subject TEXT NOT NULL,
            question TEXT NOT NULL,
            option_a TEXT NOT NULL,
            option_b TEXT NOT NULL,
            option_c TEXT NOT NULL,
            option_d TEXT NOT NULL,
            correct_answer TEXT NOT NULL,
            explanation TEXT
        )
    """)

    conn.commit()
    conn.close()


# ---------------- AUTHENTICATION ----------------

def create_token(student_id):
    return serializer.dumps({"student_id": student_id})


def require_student(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")

        if not auth_header.startswith("Bearer "):
            return jsonify({"message": "Authentication required"}), 401

        token = auth_header.split(" ", 1)[1].strip()

        try:
            data = serializer.loads(token, max_age=TOKEN_MAX_AGE)
            student_id = data.get("student_id")

            conn = get_db_connection()
            student = conn.execute(
                "SELECT id FROM students WHERE id = ?",
                (student_id,)
            ).fetchone()
            conn.close()

            if not student:
                return jsonify({"message": "Student account not found"}), 401

            g.student_id = student_id

        except SignatureExpired:
            return jsonify({"message": "Session expired. Please login again."}), 401
        except (BadSignature, TypeError, ValueError):
            return jsonify({"message": "Invalid authentication token"}), 401

        return func(*args, **kwargs)

    return wrapper


# ---------------- GENERAL ROUTES ----------------

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Welcome to CampusPrep API!",
        "status": "Backend is running successfully"
    })


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "message": "Welcome to CampusPrep API!",
        "status": "Backend is running successfully"
    })


# ---------------- REGISTER ----------------

@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}

    full_name = str(data.get("full_name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    college = str(data.get("college", "")).strip()
    department = str(data.get("department", "")).strip()
    password = str(data.get("password", ""))

    if not all([full_name, email, college, department, password]):
        return jsonify({"message": "All fields are required"}), 400

    if len(password) < 8:
        return jsonify({"message": "Password must contain at least 8 characters"}), 400

    if "@" not in email:
        return jsonify({"message": "Enter a valid email address"}), 400

    hashed_password = generate_password_hash(password)

    conn = get_db_connection()

    try:
        conn.execute("""
            INSERT INTO students
            (full_name, email, college, department, password)
            VALUES (?, ?, ?, ?, ?)
        """, (full_name, email, college, department, hashed_password))

        conn.commit()

        return jsonify({
            "message": "Registration successful. Please login."
        }), 201

    except sqlite3.IntegrityError:
        return jsonify({"message": "Email already registered"}), 409

    finally:
        conn.close()


# ---------------- LOGIN ----------------

@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}

    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    if not email or not password:
        return jsonify({"message": "Email and password are required"}), 400

    conn = get_db_connection()
    student = conn.execute(
        "SELECT * FROM students WHERE email = ?",
        (email,)
    ).fetchone()
    conn.close()

    if not student or not check_password_hash(student["password"], password):
        return jsonify({"message": "Invalid email or password"}), 401

    student_data = {
        "id": student["id"],
        "full_name": student["full_name"],
        "email": student["email"],
        "college": student["college"],
        "department": student["department"]
    }

    return jsonify({
        "message": "Login successful",
        "student": student_data,
        "token": create_token(student["id"])
    })


# ---------------- TEST RESULTS ----------------

@app.route("/api/results", methods=["POST"])
@require_student
def save_result():
    data = request.get_json(silent=True) or {}

    test_type = str(data.get("test_type", "")).strip()

    try:
        score = int(data.get("score"))
        total_questions = int(data.get("total_questions"))
    except (TypeError, ValueError):
        return jsonify({"message": "Invalid score details"}), 400

    if not test_type:
        return jsonify({"message": "Test type is required"}), 400

    if total_questions <= 0 or score < 0 or score > total_questions:
        return jsonify({"message": "Invalid score or question count"}), 400

    percentage = round((score / total_questions) * 100, 2)

    conn = get_db_connection()
    conn.execute("""
        INSERT INTO test_results
        (student_id, test_type, score, total_questions, percentage)
        VALUES (?, ?, ?, ?, ?)
    """, (g.student_id, test_type, score, total_questions, percentage))

    conn.commit()
    conn.close()

    return jsonify({
        "message": "Result saved successfully",
        "percentage": percentage
    }), 201


@app.route("/api/results", methods=["GET"])
@require_student
def get_results():
    conn = get_db_connection()

    results = conn.execute("""
        SELECT id, test_type, score, total_questions, percentage
        FROM test_results
        WHERE student_id = ?
        ORDER BY id DESC
    """, (g.student_id,)).fetchall()

    conn.close()

    return jsonify([dict(row) for row in results])


# Backward-compatible route: students can only access their own results.
@app.route("/api/results/<int:student_id>", methods=["GET"])
@require_student
def get_student_results(student_id):
    if student_id != g.student_id:
        return jsonify({"message": "Access denied"}), 403

    return get_results()


# ---------------- FACULTY: ADD QUESTIONS ----------------

@app.route("/api/questions", methods=["POST"])
def add_question():
    configured_key = os.getenv("CAMPUSPREP_FACULTY_KEY", "")

    if not configured_key:
        return jsonify({
            "message": "Faculty access is not configured on the backend."
        }), 503

    provided_key = request.headers.get("X-Faculty-Key", "")

    if not provided_key or not hmac.compare_digest(provided_key, configured_key):
        return jsonify({"message": "Invalid faculty access key"}), 403

    data = request.get_json(silent=True) or {}

    fields = [
        "category", "subject", "question",
        "option_a", "option_b", "option_c", "option_d",
        "correct_answer"
    ]

    values = [str(data.get(field, "")).strip() for field in fields]

    if not all(values):
        return jsonify({"message": "Please fill all required fields"}), 400

    correct_answer = values[7].upper()

    if correct_answer not in ["A", "B", "C", "D"]:
        return jsonify({"message": "Correct answer must be A, B, C, or D"}), 400

    explanation = str(data.get("explanation", "")).strip()

    conn = get_db_connection()
    conn.execute("""
        INSERT INTO questions (
            category, subject, question,
            option_a, option_b, option_c, option_d,
            correct_answer, explanation
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        values[0], values[1], values[2],
        values[3], values[4], values[5], values[6],
        correct_answer, explanation
    ))

    conn.commit()
    conn.close()

    return jsonify({"message": "Question added successfully"}), 201


# ---------------- QUESTION BANK ----------------

@app.route("/api/questions", methods=["GET"])
@require_student
def get_questions():
    category = request.args.get("category")
    subject = request.args.get("subject")

    query = "SELECT * FROM questions WHERE 1=1"
    params = []

    if category:
        query += " AND category = ?"
        params.append(category)

    if subject:
        query += " AND subject = ?"
        params.append(subject)

    query += " ORDER BY id DESC"

    conn = get_db_connection()
    questions = conn.execute(query, params).fetchall()
    conn.close()

    return jsonify([dict(row) for row in questions])


# ---------------- STUDENT PRACTICE ----------------

@app.route("/api/practice/questions", methods=["GET"])
@require_student
def practice_questions():
    category = request.args.get("category")

    conn = get_db_connection()

    if category:
        questions = conn.execute("""
            SELECT id, category, subject, question,
                   option_a, option_b, option_c, option_d
            FROM questions
            WHERE category = ?
            ORDER BY RANDOM()
        """, (category,)).fetchall()
    else:
        questions = conn.execute("""
            SELECT id, category, subject, question,
                   option_a, option_b, option_c, option_d
            FROM questions
            ORDER BY RANDOM()
        """).fetchall()

    conn.close()

    return jsonify([dict(row) for row in questions])


@app.route("/api/practice/submit", methods=["POST"])
@require_student
def submit_practice():
    data = request.get_json(silent=True) or {}
    answers = data.get("answers", {})

    if not isinstance(answers, dict) or not answers:
        return jsonify({"message": "Please submit your answers"}), 400

    question_ids = []

    for question_id in answers.keys():
        try:
            question_ids.append(int(question_id))
        except (TypeError, ValueError):
            return jsonify({"message": "Invalid question ID"}), 400

    placeholders = ",".join("?" for _ in question_ids)

    conn = get_db_connection()
    questions = conn.execute(
        f"SELECT * FROM questions WHERE id IN ({placeholders})",
        question_ids
    ).fetchall()
    conn.close()

    if len(questions) != len(question_ids):
        return jsonify({"message": "Some questions could not be found"}), 400

    score = 0
    review = []

    for question in questions:
        selected = str(answers.get(str(question["id"]), "")).upper()
        correct = question["correct_answer"].upper()

        is_correct = selected == correct

        if is_correct:
            score += 1

        review.append({
            "id": question["id"],
            "question": question["question"],
            "selected_answer": selected,
            "correct_answer": correct,
            "is_correct": is_correct,
            "explanation": question["explanation"]
        })

    total = len(questions)
    percentage = round((score / total) * 100, 2)

    return jsonify({
        "score": score,
        "total_questions": total,
        "percentage": percentage,
        "review": review
    })


if __name__ == "__main__":
    create_table()

    debug_mode = os.getenv("FLASK_DEBUG", "true").lower() == "true"

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=debug_mode
    )
