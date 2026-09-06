import sys
import os
import base64
import hashlib
import hmac
import time
import uuid
from datetime import datetime, timedelta
from typing import Optional
from urllib.parse import urlencode, quote

import requests

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)
AGENTS_DIR = os.path.join(BASE_DIR, "services", "agents")
if AGENTS_DIR not in sys.path:
    sys.path.insert(0, AGENTS_DIR)

from fastapi import FastAPI, Depends, Header, HTTPException, UploadFile, File, Form, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from database import engine, Base, get_db
import models
import schemas
from repositories import UserRepository, ServiceRepository, NotificationRepository, ActivityRepository
from services.ocr_engine import process_document_text

from orchestrator_agent import orchestrator
from search_agent import search_agent
from navigation_search_agent import navigation_search_agent
from services.ai_chat_service import AIChatService

SECRET_KEY = os.getenv("DUELY_SECRET_KEY", "duely-dev-secret-change-me")
TOKEN_TTL_SECONDS = int(os.getenv("DUELY_TOKEN_TTL_SECONDS", str(60 * 60 * 24 * 7)))
BACKEND_BASE_URL = os.getenv("DUELY_BACKEND_URL", "http://localhost:8000")
FRONTEND_BASE_URL = os.getenv("DUELY_FRONTEND_URL", "http://localhost:5173")
GOOGLE_CLIENT_ID = os.getenv("DUELY_GOOGLE_CLIENT_ID", "")
GOOGLE_CLIENT_SECRET = os.getenv("DUELY_GOOGLE_CLIENT_SECRET", "")
GOOGLE_OAUTH_REDIRECT_URI = os.getenv("DUELY_GOOGLE_REDIRECT_URI", f"{BACKEND_BASE_URL}/api/auth/google/callback")
GOOGLE_AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token"
GOOGLE_USERINFO_ENDPOINT = "https://www.googleapis.com/oauth2/v3/userinfo"
GOOGLE_DEV_MODE = os.getenv("DUELY_GOOGLE_DEV_MODE", "true").lower() in {"1", "true", "yes", "on"}
GOOGLE_DEV_EMAIL = os.getenv("DUELY_GOOGLE_DEV_EMAIL", "demo.user@duely.local")
GOOGLE_DEV_NAME = os.getenv("DUELY_GOOGLE_DEV_NAME", "Demo User")
GOOGLE_DEV_CODE = os.getenv("DUELY_GOOGLE_DEV_CODE", "dev-google-auth")

def normalize_email(email: Optional[str]) -> str:
    return (email or "").strip().lower()


def ensure_unique_user_identity_constraints() -> None:
    try:
        with engine.begin() as conn:
            conn.exec_driver_sql("DELETE FROM users WHERE id NOT IN (SELECT MIN(id) FROM users GROUP BY lower(email))")
            conn.exec_driver_sql("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_unique_lower ON users (lower(email))")
            conn.exec_driver_sql("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_id_unique ON users (google_id)")
    except Exception:
        pass


# Create database tables
Base.metadata.create_all(bind=engine)
ensure_unique_user_identity_constraints()

app = FastAPI(
    title="Duely Level 1 Intelligence API Server",
    description="FastAPI Backend for Duely Renewal & Document Expiry Management Platform with Navigation Search Agent",
    version="2.0.0"
)

# Enable CORS for Vite React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



def hash_password(password: str) -> str:
    salt = uuid.uuid4().hex
    digest = hashlib.sha256(f"{salt}{password}".encode("utf-8")).hexdigest()
    return f"{salt}:{digest}"


def verify_password(password: str, stored_hash: Optional[str]) -> bool:
    if not stored_hash:
        return False
    salt, digest = stored_hash.split(":", 1)
    expected = hashlib.sha256(f"{salt}{password}".encode("utf-8")).hexdigest()
    return hmac.compare_digest(expected, digest)


def create_access_token(user_id: str) -> str:
    payload = f"{user_id}:{int(time.time()) + TOKEN_TTL_SECONDS}"
    signature = hmac.new(SECRET_KEY.encode("utf-8"), payload.encode("utf-8"), hashlib.sha256).hexdigest()
    token_body = f"{payload}:{signature}"
    return base64.urlsafe_b64encode(token_body.encode("utf-8")).decode("utf-8").rstrip("=")


def decode_access_token(token: str) -> str:
    try:
        decoded = base64.urlsafe_b64decode(token + "=" * (-len(token) % 4)).decode("utf-8")
        payload, signature = decoded.rsplit(":", 1)
        expected = hmac.new(SECRET_KEY.encode("utf-8"), payload.encode("utf-8"), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(expected, signature):
            raise ValueError("invalid signature")
        user_id, expires_at = payload.split(":", 1)
        if int(expires_at) < int(time.time()):
            raise ValueError("token expired")
        return user_id
    except Exception as exc:
        raise HTTPException(status_code=401, detail="Unauthorized: Invalid or expired token") from exc


def get_current_user(
    authorization: Optional[str] = Header(default=None),
    user_id: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
) -> models.UserModel:
    token = None
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ", 1)[1].strip()

    if token:
        user_id_from_token = decode_access_token(token)
        db_user = UserRepository.get_by_id(db, user_id_from_token)
        if db_user:
            return db_user
        raise HTTPException(status_code=401, detail="Unauthorized: Active authenticated user session not found.")

    if user_id and user_id.strip():
        db_user = UserRepository.get_by_id(db, user_id) or UserRepository.get_by_email(db, user_id)
        if db_user:
            return db_user

    raise HTTPException(status_code=401, detail="Unauthorized: User authentication required.")


@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "Duely Navigation Search Agent Server",
        "timestamp": datetime.now().isoformat()
    }

def normalize_google_auth_mode(mode: Optional[str]) -> str:
    normalized = (mode or "login").strip().lower()
    if normalized in {"signup", "register", "create"}:
        return "signup"
    return "login"


def build_google_auth_url(state: Optional[str] = None) -> str:
    mode = normalize_google_auth_mode(state)
    if GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET:
        scope = "openid email profile"
        params = {
            "client_id": GOOGLE_CLIENT_ID,
            "redirect_uri": GOOGLE_OAUTH_REDIRECT_URI,
            "response_type": "code",
            "scope": scope,
            "access_type": "offline",
            "prompt": "select_account",
            "state": mode,
        }
        if state:
            params["state"] = normalize_google_auth_mode(state)
        return f"{GOOGLE_AUTH_ENDPOINT}?{urlencode(params)}"

    if GOOGLE_DEV_MODE:
        params = {"code": GOOGLE_DEV_CODE, "state": mode}
        if state:
            params["state"] = normalize_google_auth_mode(state)
        return f"{BACKEND_BASE_URL}/api/auth/google/callback?{urlencode(params)}"

    raise HTTPException(status_code=500, detail="Google OAuth is not configured on the backend.")


def exchange_google_code_for_tokens(code: str) -> dict:
    if not GOOGLE_CLIENT_ID or not GOOGLE_CLIENT_SECRET:
        raise HTTPException(status_code=500, detail="Google OAuth is not configured on the backend.")

    response = requests.post(
        GOOGLE_TOKEN_ENDPOINT,
        data={
            "code": code,
            "client_id": GOOGLE_CLIENT_ID,
            "client_secret": GOOGLE_CLIENT_SECRET,
            "redirect_uri": GOOGLE_OAUTH_REDIRECT_URI,
            "grant_type": "authorization_code"
        },
        headers={"Content-Type": "application/x-www-form-urlencoded"}
    )
    if not response.ok:
        raise HTTPException(status_code=400, detail="Google token exchange failed.")
    return response.json()


def fetch_google_userinfo(access_token: str) -> dict:
    response = requests.get(
        GOOGLE_USERINFO_ENDPOINT,
        headers={"Authorization": f"Bearer {access_token}"}
    )
    if not response.ok:
        raise HTTPException(status_code=400, detail="Failed to fetch Google user information.")
    return response.json()


@app.get("/api/auth/google/login")
def start_google_auth(mode: Optional[str] = Query(default="login")):
    selected_mode = normalize_google_auth_mode(mode)
    return {"auth_url": build_google_auth_url(selected_mode)}


@app.get("/api/auth/google/callback")
def google_auth_callback(
    code: Optional[str] = Query(default=None),
    state: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    auth_mode = normalize_google_auth_mode(state)

    def redirect_error(message: str):
        encoded_message = quote(message)
        return RedirectResponse(url=f"{FRONTEND_BASE_URL}/?auth_error={encoded_message}")

    if not code:
        raise HTTPException(status_code=400, detail="Authorization code is required.")

    if GOOGLE_DEV_MODE and code == GOOGLE_DEV_CODE:
        user_info = {
            "sub": f"dev-google-{uuid.uuid4().hex[:8]}",
            "email": GOOGLE_DEV_EMAIL,
            "email_verified": True,
            "name": GOOGLE_DEV_NAME,
            "picture": None,
        }
    else:
        token_data = exchange_google_code_for_tokens(code)
        access_token = token_data.get("access_token")
        if not access_token:
            raise HTTPException(status_code=400, detail="Failed to obtain access_token from Google.")

        user_info = fetch_google_userinfo(access_token)
        if not user_info.get("email"):
            raise HTTPException(status_code=400, detail="Google account email is required.")
        if not user_info.get("email_verified"):
            raise HTTPException(status_code=400, detail="Google account email is not verified.")

    google_id = user_info.get("sub")
    user_email = user_info.get("email")
    user_name = user_info.get("name") or user_email.split("@")[0]
    avatar_url = user_info.get("picture")

    db_user = UserRepository.get_or_create_google_user(
        db=db,
        google_id=google_id,
        email=user_email,
        name=user_name,
        avatar_url=avatar_url,
    )

    token = create_access_token(db_user.id)
    redirect_url = f"{FRONTEND_BASE_URL}/?token={quote(token)}"
    return RedirectResponse(url=redirect_url)
# 1. Level 1 Multi-Agent Dashboard Intelligence API
@app.get("/api/dashboard/intelligence", response_model=schemas.DashboardIntelligenceResponse)
async def get_dashboard_intelligence(
    force_refresh: bool = False,
    db: Session = Depends(get_db),
    current_user: models.UserModel = Depends(get_current_user),
):
    payload = await orchestrator.get_dashboard_intelligence(db=db, user_id=current_user.id, force_refresh=force_refresh)
    return payload

@app.post("/api/dashboard/intelligence/refresh")
async def refresh_dashboard_intelligence(
    db: Session = Depends(get_db),
    current_user: models.UserModel = Depends(get_current_user),
):
    orchestrator.invalidate_user_cache(current_user.id)
    payload = await orchestrator.get_dashboard_intelligence(db=db, user_id=current_user.id, force_refresh=True)
    return payload

# 2. Raycast / Spotlight Style Navigation Search Agent Endpoint
@app.post("/api/agent/search-navigation")
async def execute_navigation_search(
    req: schemas.NavigationSearchQuery,
    db: Session = Depends(get_db),
    current_user: models.UserModel = Depends(get_current_user),
):
    res = await navigation_search_agent.execute(db=db, user_id=current_user.id, query=req.query)
    return res

# 3. Legacy Search Agent API Endpoint
@app.get("/api/agent/search")
async def execute_agent_search(
    query: str = Query(""),
    db: Session = Depends(get_db),
    current_user: models.UserModel = Depends(get_current_user),
):
    res = await search_agent.execute(db=db, user_id=current_user.id, query=query)
    return res

# 4. Auth Endpoints
@app.post("/api/auth/register", response_model=schemas.AuthResponse)
def register_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    email = normalize_email(user.email)
    db_user = UserRepository.get_by_email(db, email)
    if db_user:
        raise HTTPException(status_code=400, detail="User already exists")

    user_id = f"usr_{uuid.uuid4().hex[:8]}"
    new_user = UserRepository.create_user(
        db=db,
        user_id=user_id,
        name=user.name,
        email=email,
        password_hash=hash_password(user.password),
        phone=user.phone,
        address_line=user.address_line,
        pincode=user.pincode,
        city=user.city,
        state=user.state,
        country=user.country or "India"
    )
    token = create_access_token(new_user.id)
    orchestrator.invalidate_user_cache(new_user.id)
    return schemas.AuthResponse(
        token=token,
        user=schemas.UserResponse(
            id=new_user.id,
            name=new_user.name,
            email=new_user.email,
            phone=new_user.phone,
            address_line=new_user.address_line,
            pincode=new_user.pincode,
            city=new_user.city,
            state=new_user.state,
            country=new_user.country,
            theme=new_user.theme,
            is_2fa_enabled=new_user.is_2fa_enabled,
        ),
    )


@app.post("/api/auth/login", response_model=schemas.AuthResponse)
def login_user(payload: schemas.UserLoginRequest, db: Session = Depends(get_db)):
    email = normalize_email(payload.email)
    db_user = UserRepository.get_by_email(db, email)
    if not db_user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not db_user.password_hash:
        raise HTTPException(
            status_code=401,
            detail="This account was created using Google Sign-In. Please click 'Continue with Google' to sign in."
        )

    if not verify_password(payload.password, db_user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token(db_user.id)
    return schemas.AuthResponse(
        token=token,
        user=schemas.UserResponse(
            id=db_user.id,
            name=db_user.name,
            email=db_user.email,
            phone=db_user.phone,
            address_line=db_user.address_line,
            pincode=db_user.pincode,
            city=db_user.city,
            state=db_user.state,
            country=db_user.country,
            theme=db_user.theme,
            is_2fa_enabled=db_user.is_2fa_enabled,
        ),
    )


@app.get("/api/auth/me", response_model=schemas.UserResponse)
def get_current_user_profile(current_user: models.UserModel = Depends(get_current_user)):
    return schemas.UserResponse(
        id=current_user.id,
        name=current_user.name,
        email=current_user.email,
        phone=current_user.phone,
        address_line=current_user.address_line,
        pincode=current_user.pincode,
        city=current_user.city,
        state=current_user.state,
        country=current_user.country,
        theme=current_user.theme,
        is_2fa_enabled=current_user.is_2fa_enabled,
    )


@app.post("/api/auth/logout")
def logout_user():
    return {"message": "Logged out successfully"}

# 5. Services Endpoints
@app.get("/api/services", response_model=list[schemas.ServiceResponse])
def get_services(db: Session = Depends(get_db), current_user: models.UserModel = Depends(get_current_user)):
    return ServiceRepository.get_user_services(db, current_user.id)

@app.post("/api/services", response_model=schemas.ServiceResponse)
def create_service(service: schemas.ServiceCreate, db: Session = Depends(get_db), current_user: models.UserModel = Depends(get_current_user)):
    db_user = UserRepository.get_user_or_create(db, current_user.id, current_user.name, current_user.email)

    svc_id = f"svc_{uuid.uuid4().hex[:8]}"
    new_svc = models.ServiceModel(
        id=svc_id,
        user_id=db_user.id,
        name=service.name,
        category=service.category,
        provider=service.provider,
        plan_name=service.plan_name,
        price=service.price,
        currency=service.currency,
        billing_cycle=service.billing_cycle,
        renewal_date=service.renewal_date,
        issue_date=service.issue_date,
        document_number=service.document_number,
        reminder_enabled=service.reminder_enabled,
        reminder_interval=service.reminder_interval,
        notes=service.notes,
        status="Active"
    )
    db.add(new_svc)

    act = models.ActivityModel(
        id=f"act_{uuid.uuid4().hex[:8]}",
        user_id=db_user.id,
        title=f"Added {service.name}",
        description=f"New {service.category} item added with renewal on {service.renewal_date}",
        timestamp=datetime.now().strftime("%I:%M %p, Today"),
        type="addition"
    )
    db.add(act)
    db.commit()
    db.refresh(new_svc)

    orchestrator.invalidate_user_cache(db_user.id)

    return new_svc

@app.delete("/api/services/{service_id}")
def delete_service(service_id: str, db: Session = Depends(get_db), current_user: models.UserModel = Depends(get_current_user)):
    svc = ServiceRepository.get_service_by_id(db, service_id)
    if not svc:
        raise HTTPException(status_code=404, detail="Service not found")
    if svc.user_id and svc.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")
    db.delete(svc)
    db.commit()

    orchestrator.invalidate_user_cache(current_user.id)

    return {"message": "Service deleted successfully"}

# 6. Document OCR Vision Endpoint
@app.post("/api/ocr/scan", response_model=schemas.OCRResponse)
async def scan_document(file: UploadFile = File(...)):
    contents = await file.read()
    filename = file.filename.lower()

    if "passport" in filename:
        text = "PASSPORT REPUBLIC OF INDIA\nPassport No: Z9876543\nName: VIKRAM SHARMA\nDate of Issue: 12-05-2022\nDate of Expiry: 11-05-2032"
    elif "dl" in filename or "license" in filename:
        text = "DRIVING LICENSE\nLicence No: DL-042011008899\nHolder: VIKRAM SHARMA\nDate of Issue: 10/01/2021\nValid Till / Expiry: 09/01/2041"
    elif "insurance" in filename or "policy" in filename:
        text = "VEHICLE INSURANCE POLICY\nPolicy No: POL-9988776655\nInsured: VIKRAM SHARMA\nIssue Date: 26-11-2024\nPeriod of Insurance Expiry: 25-11-2025"
    else:
        text = f"GOVERNMENT DOCUMENT CERTIFICATE\nDoc Ref: REG-776655\nName: VIKRAM SHARMA\nIssued Date: 11-03-2015"

    result = process_document_text(text)
    return result

# 7. Notifications Endpoints
@app.get("/api/notifications", response_model=list[schemas.NotificationResponse])
def get_notifications(db: Session = Depends(get_db), current_user: models.UserModel = Depends(get_current_user)):
    return NotificationRepository.get_user_notifications(db, current_user.id)

# 8. AI Assistant Concierge Chat Endpoints
@app.post("/api/ai/chat", response_model=schemas.AIChatResponse)
def ai_chat(
    req: schemas.AIChatRequest,
    db: Session = Depends(get_db),
    current_user: models.UserModel = Depends(get_current_user)
):
    res = AIChatService.generate_chat_response(
        query=req.query,
        user_id=current_user.id,
        db=db
    )
    return res

@app.post("/api/ai/chat-with-image", response_model=schemas.AIChatResponse)
async def ai_chat_with_image(
    file: UploadFile = File(...),
    prompt: Optional[str] = Form(default=None),
    db: Session = Depends(get_db),
    current_user: models.UserModel = Depends(get_current_user)
):
    contents = await file.read()
    res = AIChatService.process_chat_image(
        contents=contents,
        filename=file.filename,
        user_prompt=prompt,
        user_id=current_user.id,
        db=db
    )
    return res

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
