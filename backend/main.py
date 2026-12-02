import os
import secrets
from contextlib import contextmanager
from typing import List, Optional

import psycopg2
from psycopg2.extras import RealDictCursor
from psycopg2.pool import SimpleConnectionPool
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field, field_validator

load_dotenv("student.env")

DATABASE_URL = os.getenv("DATABASE_URL")
ADMIN_KEY = os.getenv("ADMIN_KEY")
# Comma separated list of allowed frontend origins, e.g. https://my-app.vercel.app
FRONTEND_ORIGINS = [o.strip() for o in os.getenv("FRONTEND_ORIGINS", "http://localhost:5173").split(",") if o.strip()]

if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL environment variable is not set")
if not ADMIN_KEY:
    raise RuntimeError("ADMIN_KEY environment variable is not set")

pool = SimpleConnectionPool(1, 5, dsn=DATABASE_URL)

app = FastAPI(title="Student Management System API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)


# ---------- DB helper ----------
@contextmanager
def get_cursor():
    conn = pool.getconn()
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            yield cur
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        pool.putconn(conn)


# ---------- Schemas ----------
class StudentIn(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    department: str = Field(..., min_length=2, max_length=100)
    year: int = Field(..., ge=1, le=6)

    @field_validator("name", "department")
    @classmethod
    def strip_and_check(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 2:
            raise ValueError("must be at least 2 characters")
        return v


class StudentOut(BaseModel):
    id: int
    name: str
    email: str
    department: str
    year: int
    created_at: str


def row_to_student(row) -> dict:
    return {
        "id": row["id"],
        "name": row["name"],
        "email": row["email"],
        "department": row["department"],
        "year": row["year"],
        "created_at": row["created_at"].isoformat(),
    }


# ---------- Admin auth ----------
def require_admin(x_admin_key: Optional[str] = Header(default=None)):
    """Validates the admin key sent in the X-Admin-Key header."""
    if not x_admin_key:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Admin access key is required")
    if not secrets.compare_digest(x_admin_key.encode(), ADMIN_KEY.encode()):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Invalid admin access key")


# ---------- Routes ----------
@app.get("/")
def health():
    return {"status": "ok"}


@app.post("/api/admin/verify", dependencies=[Depends(require_admin)])
def verify_admin():
    return {"valid": True}


@app.get("/api/students", response_model=List[StudentOut])
def list_students(search: Optional[str] = Query(default=None, max_length=100)):
    try:
        with get_cursor() as cur:
            if search and search.strip():
                cur.execute(
                    "SELECT * FROM students WHERE name ILIKE %s ORDER BY id",
                    (f"%{search.strip()}%",),
                )
            else:
                cur.execute("SELECT * FROM students ORDER BY id")
            return [row_to_student(r) for r in cur.fetchall()]
    except psycopg2.Error:
        raise HTTPException(500, "Database error while fetching students")


@app.get("/api/students/{student_id}", response_model=StudentOut)
def get_student(student_id: int):
    try:
        with get_cursor() as cur:
            cur.execute("SELECT * FROM students WHERE id = %s", (student_id,))
            row = cur.fetchone()
    except psycopg2.Error:
        raise HTTPException(500, "Database error while fetching student")
    if not row:
        raise HTTPException(404, "Student not found")
    return row_to_student(row)


@app.post("/api/students", response_model=StudentOut, status_code=status.HTTP_201_CREATED)
def add_student(student: StudentIn):
    try:
        with get_cursor() as cur:
            cur.execute(
                """INSERT INTO students (name, email, department, year)
                   VALUES (%s, %s, %s, %s) RETURNING *""",
                (student.name, student.email.lower(), student.department, student.year),
            )
            return row_to_student(cur.fetchone())
    except psycopg2.errors.UniqueViolation:
        raise HTTPException(409, "A student with this email already exists")
    except psycopg2.Error:
        raise HTTPException(500, "Database error while adding student")


@app.put("/api/students/{student_id}", response_model=StudentOut, dependencies=[Depends(require_admin)])
def update_student(student_id: int, student: StudentIn):
    try:
        with get_cursor() as cur:
            cur.execute(
                """UPDATE students SET name=%s, email=%s, department=%s, year=%s
                   WHERE id=%s RETURNING *""",
                (student.name, student.email.lower(), student.department, student.year, student_id),
            )
            row = cur.fetchone()
    except psycopg2.errors.UniqueViolation:
        raise HTTPException(409, "A student with this email already exists")
    except psycopg2.Error:
        raise HTTPException(500, "Database error while updating student")
    if not row:
        raise HTTPException(404, "Student not found")
    return row_to_student(row)


@app.delete("/api/students/{student_id}", dependencies=[Depends(require_admin)])
def delete_student(student_id: int):
    try:
        with get_cursor() as cur:
            cur.execute("DELETE FROM students WHERE id = %s RETURNING id", (student_id,))
            row = cur.fetchone()
    except psycopg2.Error:
        raise HTTPException(500, "Database error while deleting student")
    if not row:
        raise HTTPException(404, "Student not found")
    return {"message": "Student deleted successfully"}
