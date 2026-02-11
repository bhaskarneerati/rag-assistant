"""
Authentication module for the RAG Assistant API.
Provides endpoints for user registration, login, and password management.
"""
import csv
import hashlib
import secrets
import os
from fastapi import APIRouter, HTTPException, Depends, Request
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from jose import JWTError, jwt
from datetime import datetime, timedelta

router = APIRouter()

# Use absolute path for reliability
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CSV_FILE = os.path.join(BASE_DIR, "data", "users.csv")

# JWT Configuration
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "your-super-secret-key-for-demo-purposes")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    role: Optional[str] = "user"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

def hash_password(password: str, salt: Optional[str] = None):
    """
    Hashes a password with a salt using SHA-256.
    If no salt is provided, a new 16-byte hex salt is generated.
    """
    if salt is None:
        salt = secrets.token_hex(16)
    hash_obj = hashlib.sha256((password + salt).encode())
    return hash_obj.hexdigest(), salt

def create_access_token(data: dict):
    """Creates a JWT access token."""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(token: str):
    """Verifies a JWT token and returns the payload."""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None

def read_users():
    """Reads users from the CSV file."""
    users = []
    if not os.path.exists(CSV_FILE):
        return users
    try:
        with open(CSV_FILE, mode='r', newline='', encoding='utf-8') as file:
            reader = csv.DictReader(file)
            for row in reader:
                users.append(row)
    except Exception as e:
        print(f"Error reading users CSV: {e}")
    return users

def write_users(users: List[dict]):
    """Writes users to the CSV file."""
    fieldnames = ['email', 'password_hash', 'salt', 'role']
    os.makedirs(os.path.dirname(CSV_FILE), exist_ok=True)
    try:
        with open(CSV_FILE, mode='w', newline='', encoding='utf-8') as file:
            writer = csv.DictWriter(file, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(users)
    except Exception as e:
        print(f"Error writing users CSV: {e}")
        raise HTTPException(status_code=500, detail="Could not save user data")

@router.post("/register")
async def register(user: UserCreate):
    """Creates a new user account."""
    users = read_users()
    if any(u['email'].lower() == user.email.lower() for u in users):
        raise HTTPException(status_code=400, detail="Email already registered")
    
    password_hash, salt = hash_password(user.password)
    new_user = {
        "email": user.email.lower(),
        "password_hash": password_hash,
        "salt": salt,
        "role": user.role or "user"
    }
    users.append(new_user)
    write_users(users)
    return {"status": "success", "message": "Account created successfully"}

@router.post("/login")
async def login(user: UserLogin):
    """Authenticates a user."""
    users = read_users()
    db_user = next((u for u in users if u['email'].lower() == user.email.lower()), None)
    
    if not db_user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    hash_to_check, _ = hash_password(user.password, db_user['salt'])
    if hash_to_check != db_user['password_hash']:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token_data = {
        "sub": db_user['email'],
        "role": db_user['role']
    }
    token = create_access_token(token_data)
    
    return {
        "status": "success",
        "message": "Login successful",
        "access_token": token,
        "user": {
            "email": db_user['email'],
            "role": db_user['role']
        }
    }

@router.get("/verify-access")
async def verify_access(request: Request):
    """Verifies if the current user has access to a specific role-based path."""
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = auth_header.split(" ")[1]
    payload = verify_token(token)
    
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    return {
        "email": payload.get("sub"),
        "role": payload.get("role")
    }

@router.post("/forgot-password")
async def forgot_password(data: ForgotPasswordRequest):
    """Handles password reset requests."""
    users = read_users()
    db_user = next((u for u in users if u['email'].lower() == data.email.lower()), None)
    
    if not db_user:
        # Security best practice: don't reveal if user exists
        return {"status": "success", "message": "If your email is registered, you will receive reset instructions."}
    
    # In a production environment, this would send an email with a token.
    # For this demo, we just acknowledge the request.
    return {"status": "success", "message": "Reset instructions sent to your email."}

@router.get("/salt/{email}")
async def get_salt(email: str):
    """Helper endpoint to get the salt for a specific email."""
    users = read_users()
    db_user = next((u for u in users if u['email'].lower() == email.lower()), None)
    if not db_user:
        raise HTTPException(status_code=404, detail="Email not found")
    return {"email": email, "salt": db_user['salt']}
