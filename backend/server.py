from dotenv import load_dotenv
from pathlib import Path
load_dotenv(Path(__file__).parent / '.env')

import os
import json
import uuid
import logging
from datetime import datetime, timezone, timedelta
from typing import Dict, List, Optional

import bcrypt
import jwt
from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr

from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionRequest
from emergentintegrations.llm.chat import LlmChat, UserMessage

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

JWT_ALGORITHM = "HS256"

IMG_STILL = "https://images.unsplash.com/photo-1639256150782-ecdb00b01e84?crop=entropy&cs=srgb&fm=jpg&q=85"
IMG_SPARK = "https://images.pexels.com/photos/7506460/pexels-photo-7506460.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
IMG_PREMIUM = "https://images.pexels.com/photos/20058265/pexels-photo-20058265.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
IMG_DROPLETS = "https://images.pexels.com/photos/591463/pexels-photo-591463.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
IMG_STREAM = "https://images.pexels.com/photos/1582043/pexels-photo-1582043.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
IMG_HERO = "https://images.unsplash.com/photo-1637905351378-67232a5f0c9b?crop=entropy&cs=srgb&fm=jpg&q=85"

PRODUCTS = [
    {"slug": "omr-still", "name": "OMR Still", "tagline": "Silence, bottled at 4°C", "price": 2.5, "size": "500ml", "badge": "Classic",
     "desc": "Low-mineral still water drawn from a protected alpine aquifer. Soft on the palate, cold by nature.", "image": IMG_STILL,
     "ph": 7.4, "tds": 820, "minerals": {"Calcium": "78 mg", "Magnesium": "24 mg", "Bicarbonates": "310 mg", "Silica": "18 mg"},
     "ritual": ["Chill to exactly 4°C — never ice it down", "Pour into a room-temperature glass", "First sip neat, no garnish"]},
    {"slug": "omr-spark", "name": "OMR Spark", "tagline": "Bubbles with a backbone", "price": 3.0, "size": "330ml", "badge": "Sparkling",
     "desc": "Fine-bead carbonation charged at the source. Sharp, electric, unapologetically cold.", "image": IMG_SPARK,
     "ph": 5.6, "tds": 640, "minerals": {"Calcium": "52 mg", "Magnesium": "19 mg", "Bicarbonates": "260 mg", "Sodium": "12 mg"},
     "ritual": ["Chill to exactly 2°C", "Tilt the glass, pour slow", "Drink within 3 minutes of opening"]},
    {"slug": "omr-glacier", "name": "OMR Glacier", "tagline": "10,000 years in the making", "price": 6.5, "size": "750ml glass", "badge": "Limited",
     "desc": "Meltwater filtered through ancient glacial moraine. Served in frosted glass, best at 2°C.", "image": IMG_PREMIUM,
     "ph": 7.8, "tds": 940, "minerals": {"Calcium": "96 mg", "Magnesium": "31 mg", "Bicarbonates": "380 mg", "Silica": "26 mg"},
     "ritual": ["Chill the bottle 24 hours", "Frost the glass, not the water", "Pour once. Never recap"]},
    {"slug": "omr-citrus", "name": "OMR Citrus Frost", "tagline": "Lime cracked over ice", "price": 3.5, "size": "330ml", "badge": "Flavored",
     "desc": "Sparkling mineral water kissed with cold-pressed lime and a whisper of sea salt.", "image": IMG_DROPLETS,
     "ph": 6.1, "tds": 700, "minerals": {"Calcium": "48 mg", "Magnesium": "16 mg", "Bicarbonates": "230 mg", "Potassium": "9 mg"},
     "ritual": ["Chill to exactly 2°C", "Crack one lime wheel over the rim", "No straw. Ever."]},
    {"slug": "omr-deep", "name": "OMR Deep Blue", "tagline": "Electrolytes from the deep", "price": 4.0, "size": "1L", "badge": "Sport",
     "desc": "Naturally occurring magnesium and calcium in a performance mineral profile.", "image": IMG_STREAM,
     "ph": 7.2, "tds": 1100, "minerals": {"Calcium": "120 mg", "Magnesium": "58 mg", "Bicarbonates": "420 mg", "Potassium": "22 mg"},
     "ritual": ["Chill to 3°C after training", "Drink 250ml every 20 minutes", "Refill only with omr"]},
    {"slug": "omr-ember", "name": "OMR Ember", "tagline": "Cold water, warm soul", "price": 8.0, "size": "500ml frosted glass", "badge": "Reserve",
     "desc": "Our reserve pour — artesian water in a hand-frosted bottle, numbered by batch.", "image": IMG_HERO,
     "ph": 7.6, "tds": 860, "minerals": {"Calcium": "88 mg", "Magnesium": "29 mg", "Bicarbonates": "350 mg", "Silica": "31 mg"},
     "ritual": ["Chill to exactly 2°C", "Open at the table, like wine", "Finish the bottle. It deserves it"]},
    {"slug": "omr-mint", "name": "OMR Mint Rush", "tagline": "A blizzard in a bottle", "price": 3.5, "size": "330ml", "badge": "Flavored",
     "desc": "Sparkling glacial water with cold-crushed wild mint. Sharp, green, sub-zero.", "image": IMG_SPARK,
     "ph": 5.9, "tds": 680, "minerals": {"Calcium": "55 mg", "Magnesium": "20 mg", "Bicarbonates": "270 mg", "Sodium": "10 mg"},
     "ritual": ["Chill to exactly 2°C", "Clap a mint leaf, drop it in", "Drink ice cold, fast"]},
    {"slug": "omr-berry", "name": "OMR Berry Frost", "tagline": "Arctic berries on ice", "price": 3.75, "size": "330ml", "badge": "Flavored",
     "desc": "Cloudberry and lingonberry essence folded into sparkling mineral water. Zero sugar.", "image": IMG_DROPLETS,
     "ph": 6.0, "tds": 710, "minerals": {"Calcium": "50 mg", "Magnesium": "18 mg", "Bicarbonates": "255 mg", "Potassium": "11 mg"},
     "ritual": ["Chill to exactly 2°C", "Pour over one frozen berry", "Sip slow, feel the frost"]},
    {"slug": "omr-cucumber", "name": "OMR Cucumber Chill", "tagline": "Spa day, weaponized", "price": 3.25, "size": "500ml", "badge": "Flavored",
     "desc": "Still mineral water infused with cold-pressed cucumber. Clean, green, glacial.", "image": IMG_STREAM,
     "ph": 7.3, "tds": 760, "minerals": {"Calcium": "70 mg", "Magnesium": "22 mg", "Bicarbonates": "290 mg", "Silica": "15 mg"},
     "ritual": ["Chill to 4°C", "One cucumber ribbon per glass", "Drink before noon for full effect"]},
    {"slug": "omr-sport", "name": "OMR Sport Ice", "tagline": "Sweat. Freeze. Repeat.", "price": 4.5, "size": "750ml sport cap", "badge": "Sport",
     "desc": "High-electrolyte glacial water in a squeeze bottle built for altitude training.", "image": IMG_STREAM,
     "ph": 7.1, "tds": 1250, "minerals": {"Calcium": "135 mg", "Magnesium": "64 mg", "Bicarbonates": "460 mg", "Potassium": "30 mg"},
     "ritual": ["Chill to 3°C", "One bottle per hour of effort", "Freeze the cap overnight for grip"]},
    {"slug": "omr-spring", "name": "OMR Spring 1.5L", "tagline": "The family glacier", "price": 3.0, "size": "1.5L", "badge": "Classic",
     "desc": "Our signature still in a table-size pour. Dinner parties deserve cold water too.", "image": IMG_STILL,
     "ph": 7.4, "tds": 820, "minerals": {"Calcium": "78 mg", "Magnesium": "24 mg", "Bicarbonates": "310 mg", "Silica": "18 mg"},
     "ritual": ["Chill the bottle 6 hours", "Center of the table, always", "Finish within a day of opening"]},
    {"slug": "omr-mini", "name": "OMR Mini", "tagline": "Pocket-sized permafrost", "price": 1.75, "size": "250ml", "badge": "Classic",
     "desc": "The same aquifer, shrunk. For pockets, purses, and short attention spans.", "image": IMG_HERO,
     "ph": 7.4, "tds": 820, "minerals": {"Calcium": "78 mg", "Magnesium": "24 mg", "Bicarbonates": "310 mg", "Silica": "18 mg"},
     "ritual": ["Chill to 4°C", "Drink straight from the bottle", "Recycle the cap separately"]},
    {"slug": "omr-alkaline", "name": "OMR Alkaline 9.5", "tagline": "High pH, low drama", "price": 5.0, "size": "700ml", "badge": "Premium",
     "desc": "Naturally alkaline artesian water, mineral-dense and velvet-smooth at 9.5 pH.", "image": IMG_PREMIUM,
     "ph": 9.5, "tds": 980, "minerals": {"Calcium": "102 mg", "Magnesium": "38 mg", "Bicarbonates": "410 mg", "Potassium": "18 mg"},
     "ritual": ["Chill to 4°C, never colder", "Sip on an empty stomach", "One glass before coffee"]},
    {"slug": "omr-coconut", "name": "OMR Coconut Mist", "tagline": "Tropics meet tundra", "price": 3.75, "size": "330ml", "badge": "Flavored",
     "desc": "Sparkling mineral water with a whisper of raw coconut. Beach air, glacier heart.", "image": IMG_DROPLETS,
     "ph": 6.2, "tds": 730, "minerals": {"Calcium": "46 mg", "Magnesium": "21 mg", "Bicarbonates": "250 mg", "Potassium": "26 mg"},
     "ritual": ["Chill to exactly 2°C", "Pour into a tall frozen glass", "Garnish with nothing"]},
    {"slug": "omr-volcanic", "name": "OMR Volcanic", "tagline": "Fire-filtered, ice-served", "price": 7.0, "size": "500ml glass", "badge": "Reserve",
     "desc": "Water filtered through basalt and lava rock, then bottled at glacial temperature.", "image": IMG_HERO,
     "ph": 7.9, "tds": 1050, "minerals": {"Calcium": "110 mg", "Magnesium": "44 mg", "Bicarbonates": "390 mg", "Silica": "42 mg"},
     "ritual": ["Chill to exactly 2°C", "Decant 5 minutes before serving", "Pair with anything grilled"]},
]

def get_jwt_secret() -> str:
    return os.environ["JWT_SECRET"]

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))

def create_access_token(user_id: str, email: str) -> str:
    payload = {"sub": user_id, "email": email, "exp": datetime.now(timezone.utc) + timedelta(minutes=30), "type": "access"}
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {"sub": user_id, "exp": datetime.now(timezone.utc) + timedelta(days=7), "type": "refresh"}
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

def set_auth_cookies(response: Response, user_id: str, email: str):
    response.set_cookie("access_token", create_access_token(user_id, email), httponly=True, secure=True, samesite="none", max_age=1800, path="/")
    response.set_cookie("refresh_token", create_refresh_token(user_id), httponly=True, secure=True, samesite="none", max_age=604800, path="/")

def public_user(user: dict) -> dict:
    return {"id": user["id"], "email": user["email"], "name": user.get("name", ""), "role": user.get("role", "user"), "picture": user.get("picture")}

async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            token = auth[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = await db.users.find_one({"id": payload["sub"]})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

class RegisterIn(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)

class LoginIn(BaseModel):
    email: EmailStr
    password: str

class CartItemIn(BaseModel):
    slug: str
    qty: int = Field(ge=1, le=50)

class CheckoutIn(BaseModel):
    items: List[CartItemIn]
    origin_url: str

class TranslateIn(BaseModel):
    texts: Dict[str, str]
    target_lang: str

@api_router.get("/")
async def root():
    return {"message": "omr api — cold by nature"}

@api_router.post("/auth/register")
async def register(body: RegisterIn, response: Response):
    email = body.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    user = {"id": str(uuid.uuid4()), "email": email, "name": body.name.strip(), "role": "user",
            "password_hash": hash_password(body.password), "created_at": datetime.now(timezone.utc).isoformat()}
    await db.users.insert_one(user)
    fire_and_forget(send_welcome_email(user))
    set_auth_cookies(response, user["id"], email)
    return public_user(user)

@api_router.post("/auth/login")
async def login(body: LoginIn, request: Request, response: Response):
    email = body.email.lower()
    ip = request.client.host if request.client else "unknown"
    identifier = f"{ip}:{email}"
    attempt = await db.login_attempts.find_one({"identifier": identifier})
    now = datetime.now(timezone.utc)
    if attempt and attempt.get("locked_until"):
        locked_until = datetime.fromisoformat(attempt["locked_until"])
        if locked_until > now:
            raise HTTPException(status_code=429, detail="Too many failed attempts. Try again in 15 minutes.")
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        count = (attempt or {}).get("count", 0) + 1
        update = {"identifier": identifier, "count": count, "updated_at": now.isoformat()}
        if count >= 5:
            update["locked_until"] = (now + timedelta(minutes=15)).isoformat()
            update["count"] = 0
        await db.login_attempts.update_one({"identifier": identifier}, {"$set": update}, upsert=True)
        raise HTTPException(status_code=401, detail="Invalid email or password")
    await db.login_attempts.delete_one({"identifier": identifier})
    set_auth_cookies(response, user["id"], email)
    return public_user(user)

@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"message": "Logged out"}

@api_router.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return public_user(user)

@api_router.post("/auth/refresh")
async def refresh(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="No refresh token")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")
    user = await db.users.find_one({"id": payload["sub"]})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    response.set_cookie("access_token", create_access_token(user["id"], user["email"]), httponly=True, secure=True, samesite="none", max_age=1800, path="/")
    return {"message": "Refreshed"}

class GoogleSessionIn(BaseModel):
    session_id: str

@api_router.post("/auth/google/session")
async def google_session(body: GoogleSessionIn, response: Response):
    import requests

    def fetch_session():
        return requests.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": body.session_id}, timeout=15)

    r = await asyncio.to_thread(fetch_session)
    if r.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid or expired Google session")
    data = r.json()
    email = data["email"].lower()
    user = await db.users.find_one({"email": email})
    if not user:
        user = {"id": str(uuid.uuid4()), "email": email, "name": data.get("name", ""), "role": "user",
                "picture": data.get("picture"), "password_hash": None, "auth_provider": "google",
                "created_at": datetime.now(timezone.utc).isoformat()}
        await db.users.insert_one(user)
        fire_and_forget(send_welcome_email(user))
    else:
        await db.users.update_one({"email": email}, {"$set": {
            "name": data.get("name") or user.get("name", ""), "picture": data.get("picture")}})
        user = await db.users.find_one({"email": email})
    now = datetime.now(timezone.utc)
    await db.user_sessions.insert_one({"user_id": user["id"], "session_token": data["session_token"],
        "expires_at": (now + timedelta(days=7)).isoformat(), "created_at": now.isoformat()})
    set_auth_cookies(response, user["id"], email)
    return public_user(user)

# ---- Managed email (Resend via Emergent proxy) ----
import asyncio
import re
import ipaddress
import httpx
from html import escape
from html.parser import HTMLParser
from urllib.parse import urlparse

EMAIL_BASE_URL = "https://integrations.emergentagent.com"
EMAIL_KEY = os.environ.get("EMERGENT_EMAIL_KEY", "")
EMAIL_FROM_NAME = os.environ.get("EMAIL_FROM_NAME", "omr")
EMAIL_REPLY_TO = os.environ.get("EMAIL_REPLY_TO")

_SHORTENERS = ("bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly", "goo.gl", "rebrand.ly")
_CRED_ASK = ("reply with your password", "reply with the code", "send your password", "cvv",
             "send us your password", "enter your password below", "confirm your card number",
             "your full card number", "seed phrase", "recovery phrase", "verify your card",
             "social security number", "confirm your bank details")
_HOSTISH = re.compile(r"\b(?:https?://)?((?:[a-z0-9-]+\.)+[a-z]{2,})", re.I)

def _host_ok(host: str) -> bool:
    if not host or "xn--" in host:
        return False
    try:
        ipaddress.ip_address(host)
        return False
    except ValueError:
        pass
    return not any(host == s or host.endswith("." + s) for s in _SHORTENERS)

def _same_site(shown: str, real: str) -> bool:
    return shown == real or real.endswith("." + shown) or shown.endswith("." + real)

class _EmailScan(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags, self.urls, self.anchors = set(), [], []
        self._href, self._text = None, []
    def handle_starttag(self, tag, attrs):
        self.tags.add(tag.lower())
        self.urls += [v for k, v in attrs if k.lower() in ("href", "src") and v]
        if tag.lower() == "a":
            self._href = dict((k.lower(), v) for k, v in attrs).get("href")
            self._text = []
    def handle_data(self, data):
        if self._href is not None:
            self._text.append(data)
    def handle_endtag(self, tag):
        if tag.lower() == "a" and self._href is not None:
            self.anchors.append((self._href, "".join(self._text)))
            self._href, self._text = None, []

def _assert_safe_email(subject: str, html: str) -> None:
    scan = _EmailScan(); scan.feed(html)
    if scan.tags & {"form", "input", "textarea", "select"}:
        raise ValueError("No forms or input fields in email (G2)")
    body = f"{subject}\n{html}".lower()
    for p in _CRED_ASK:
        if p in body:
            raise ValueError(f"Email asks the recipient for credentials: {p!r} (G2)")
    for url in scan.urls:
        low = url.strip().lower()
        if low.startswith(("mailto:", "tel:", "cid:", "#")):
            continue
        if not low.startswith("https://"):
            raise ValueError(f"Email links/assets must be absolute https: {url!r} (G3)")
        host = urlparse(low).hostname or ""
        if not _host_ok(host) or urlparse(low).username is not None:
            raise ValueError(f"Shortened, numeric-host or credential-bearing URL: {url!r} (G3)")
    for href, text in scan.anchors:
        real = urlparse(href.strip().lower()).hostname or ""
        if not real:
            continue
        for m in _HOSTISH.finditer(text):
            if not _same_site(m.group(1).lower(), real):
                raise ValueError(f"Anchor text {m.group(1)!r} != real link host {real!r} (G3)")

async def send_email(*, to: str, subject: str, html: str, reply_to: str = None):
    _assert_safe_email(subject, html)
    payload = {"to": [to], "subject": subject, "html": html, "from_name": EMAIL_FROM_NAME}
    if reply_to or EMAIL_REPLY_TO:
        payload["contact_email"] = reply_to or EMAIL_REPLY_TO
    async with httpx.AsyncClient(timeout=30) as http:
        resp = await http.post(f"{EMAIL_BASE_URL}/api/v1/email/send", headers={"X-Email-Key": EMAIL_KEY}, json=payload)
    resp.raise_for_status()
    return resp.json().get("id")

async def send_welcome_email(user: dict):
    name = escape(user.get("name") or "friend")
    app_url = os.environ.get("FRONTEND_URL", "")
    subject = "Welcome to the cold side"
    cta = (f'<p><a href="{app_url}" style="display:inline-block;background:#00E5FF;color:#0A1118;'
           f'font-weight:bold;padding:12px 28px;border-radius:999px;text-decoration:none">Shop the drop</a></p>') if app_url else ""
    html = ('<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>'
            '<td style="background:#0A1118;padding:44px 28px;font-family:Arial,sans-serif">'
            '<p style="font-size:44px;font-weight:900;color:#00E5FF;margin:0">omr.</p>'
            f'<p style="color:#F0F8FF;font-size:16px;line-height:1.7">Hi {name}, welcome to the cold side. '
            'Your account is ready — small-batch crates, the Cold Club, and the 2&deg;C ritual await.</p>'
            f'{cta}'
            f'<p style="font-size:12px;color:#7A8BA0;margin-top:36px">Sent by {escape(EMAIL_FROM_NAME)} water co. '
            'We never ask for your password or card details by email.</p>'
            '</td></tr></table>')
    try:
        email_id = await send_email(to=user["email"], subject=subject, html=html)
        logger.info(f"welcome email sent to {user['email']}: {email_id}")
    except Exception as e:
        logger.warning(f"welcome email failed: {e}")

_BG_TASKS = set()

def fire_and_forget(coro):
    task = asyncio.create_task(coro)
    _BG_TASKS.add(task)
    task.add_done_callback(_BG_TASKS.discard)

async def send_order_receipt(order: dict):
    user = await db.users.find_one({"id": order.get("user_id")})
    if not user:
        return
    name = escape(user.get("name") or "friend")
    items_html = "".join(
        f'<tr><td style="padding:8px 0;color:#F0F8FF;font-size:14px">{escape(i["name"])} &times;{i["qty"]}</td>'
        f'<td style="padding:8px 0;color:#F0F8FF;font-size:14px;text-align:right">${i["price"] * i["qty"]:.2f}</td></tr>'
        for i in order.get("items", [])
    )
    app_url = os.environ.get("FRONTEND_URL", "")
    cta = (f'<p style="margin-top:28px"><a href="{app_url}/orders" style="display:inline-block;background:#00E5FF;'
           'color:#0A1118;font-weight:bold;padding:12px 28px;border-radius:999px;text-decoration:none">'
           "Track your crate</a></p>") if app_url else ""
    subject = "Your crate is being packed in ice"
    html = ('<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>'
            '<td style="background:#0A1118;padding:44px 28px;font-family:Arial,sans-serif">'
            '<p style="font-size:44px;font-weight:900;color:#00E5FF;margin:0">omr.</p>'
            f'<p style="color:#F0F8FF;font-size:16px;line-height:1.7">Thanks {name} — payment confirmed. '
            'Your crate is being packed in ice and ships cold-chain.</p>'
            f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px">{items_html}'
            f'<tr><td style="padding:14px 0;color:#00E5FF;font-weight:bold;font-size:18px;border-top:1px solid #1E2A38">Total</td>'
            f'<td style="padding:14px 0;color:#00E5FF;font-weight:bold;font-size:18px;text-align:right;border-top:1px solid #1E2A38">${order.get("total", 0):.2f}</td></tr></table>'
            f'{cta}'
            f'<p style="font-size:12px;color:#7A8BA0;margin-top:36px">Sent by {escape(EMAIL_FROM_NAME)} water co. '
            'We never ask for your password or card details by email.</p>'
            '</td></tr></table>')
    try:
        email_id = await send_email(to=user["email"], subject=subject, html=html)
        logger.info(f"receipt email sent to {user['email']}: {email_id}")
    except Exception as e:
        logger.warning(f"receipt email failed: {e}")

# ---- Object storage ----
import requests
from fastapi import UploadFile, File
from fastapi.responses import Response as RawResponse

STORAGE_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
STORAGE_URL = STORAGE_BASE.rstrip("/") + "/objstore/api/v1/storage"
APP_NAME = "omr"
storage_key = None

def init_storage(force: bool = False):
    global storage_key
    if storage_key and not force:
        return storage_key
    resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": os.environ.get("EMERGENT_LLM_KEY")}, timeout=30)
    resp.raise_for_status()
    storage_key = resp.json()["storage_key"]
    return storage_key

def put_object(path: str, data: bytes, content_type: str) -> dict:
    resp = requests.put(f"{STORAGE_URL}/objects/{path}",
                        headers={"X-Storage-Key": init_storage(), "Content-Type": content_type}, data=data, timeout=120)
    if resp.status_code == 404:
        resp = requests.put(f"{STORAGE_URL}/objects/{path}",
                            headers={"X-Storage-Key": init_storage(force=True), "Content-Type": content_type}, data=data, timeout=120)
    resp.raise_for_status()
    return resp.json()

def get_object(path: str):
    resp = requests.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": init_storage()}, timeout=60)
    if resp.status_code == 404:
        resp = requests.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": init_storage(force=True)}, timeout=60)
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")

ALLOWED_UPLOAD = {"image/jpeg", "image/png", "image/webp", "image/gif"}
MAX_UPLOAD = 5 * 1024 * 1024

async def get_optional_user(request: Request):
    try:
        return await get_current_user(request)
    except HTTPException:
        return None

@api_router.post("/upload")
async def upload_file(purpose: str = "chat", file: UploadFile = File(...), user=Depends(get_optional_user)):
    if purpose not in ("chat", "avatar", "product", "gallery"):
        raise HTTPException(status_code=400, detail="Unknown purpose")
    if purpose == "avatar" and not user:
        raise HTTPException(status_code=401, detail="Log in to change your avatar")
    if purpose in ("product", "gallery") and (not user or user.get("role") != "admin"):
        raise HTTPException(status_code=403, detail="Admin only")
    ct = file.content_type or "application/octet-stream"
    if ct not in ALLOWED_UPLOAD:
        raise HTTPException(status_code=400, detail="Only images (jpg, png, webp, gif) allowed")
    data = await file.read()
    if len(data) > MAX_UPLOAD:
        raise HTTPException(status_code=400, detail="File too large (max 5MB)")
    ext = (file.filename or "img").split(".")[-1].lower()
    uid = user["id"] if user else f"anon-{uuid.uuid4().hex[:8]}"
    path = f"{APP_NAME}/{purpose}/{uid}/{uuid.uuid4()}.{ext}"
    result = await asyncio.to_thread(put_object, path, data, ct)
    await db.files.insert_one({"id": str(uuid.uuid4()), "storage_path": result["path"], "original_filename": file.filename,
        "content_type": ct, "size": result["size"], "purpose": purpose, "user_id": uid,
        "is_deleted": False, "created_at": datetime.now(timezone.utc).isoformat()})
    if purpose == "avatar" and user:
        await db.users.update_one({"id": user["id"]}, {"$set": {"picture": f"/api/files/{result['path']}"}})
    return {"path": result["path"], "url": f"/api/files/{result['path']}"}

@api_router.get("/files/{path:path}")
async def serve_file(path: str):
    record = await db.files.find_one({"storage_path": path, "is_deleted": False})
    if not record:
        raise HTTPException(status_code=404, detail="File not found")
    try:
        data, ct = await asyncio.to_thread(get_object, path)
    except Exception:
        raise HTTPException(status_code=404, detail="File not found")
    return RawResponse(content=data, media_type=record.get("content_type", ct))

@api_router.get("/gallery")
async def gallery_list():
    return await db.files.find({"purpose": "gallery", "is_deleted": False}, {"_id": 0}).sort("created_at", -1).to_list(100)

class ProductImageIn(BaseModel):
    path: str

@api_router.post("/products/{slug}/image")
async def set_product_image(slug: str, body: ProductImageIn, user: dict = Depends(get_current_user)):
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    rec = await db.files.find_one({"storage_path": body.path, "is_deleted": False})
    if not rec:
        raise HTTPException(status_code=404, detail="File not found")
    await db.products.update_one({"slug": slug}, {"$set": {"image": f"/api/files/{body.path}"}})
    return {"ok": True}

class PhoneIn(BaseModel):
    phone: str = Field(min_length=8, max_length=20)

@api_router.put("/me/phone")
async def set_phone(body: PhoneIn, user: dict = Depends(get_current_user)):
    phone = body.phone.strip()
    if not phone.startswith("+"):
        raise HTTPException(status_code=400, detail="Use international format, e.g. +919876543210")
    await db.users.update_one({"id": user["id"]}, {"$set": {"phone": phone}})
    return {"ok": True}

# ---- Wishlist ----
class WishlistIn(BaseModel):
    slug: str

@api_router.get("/wishlist")
async def get_wishlist(user: dict = Depends(get_current_user)):
    doc = await db.wishlists.find_one({"user_id": user["id"]}, {"_id": 0})
    return {"slugs": (doc or {}).get("slugs", [])}

@api_router.post("/wishlist/toggle")
async def toggle_wishlist(body: WishlistIn, user: dict = Depends(get_current_user)):
    doc = await db.wishlists.find_one({"user_id": user["id"]})
    slugs = list((doc or {}).get("slugs", []))
    if body.slug in slugs:
        slugs.remove(body.slug)
    else:
        slugs.append(body.slug)
    await db.wishlists.update_one({"user_id": user["id"]}, {"$set": {"slugs": slugs}}, upsert=True)
    return {"slugs": slugs}

@api_router.get("/products")
async def get_products():
    return await db.products.find({}, {"_id": 0}).to_list(100)

@api_router.post("/payments/checkout")
async def create_checkout(body: CheckoutIn, request: Request, user: dict = Depends(get_current_user)):
    docs = await db.products.find({}, {"_id": 0}).to_list(100)
    pmap = {p["slug"]: p for p in docs}
    total = 0.0
    summary = []
    order_items = []
    for item in body.items:
        p = pmap.get(item.slug)
        if not p:
            raise HTTPException(status_code=400, detail=f"Unknown product: {item.slug}")
        total += p["price"] * item.qty
        summary.append(f"{p['name']} x{item.qty}")
        order_items.append({"slug": p["slug"], "name": p["name"], "price": p["price"], "qty": item.qty})
    if total <= 0:
        raise HTTPException(status_code=400, detail="Cart is empty")
    total = round(total, 2)
    host_url = str(request.base_url)
    stripe_checkout = StripeCheckout(api_key=os.environ["STRIPE_API_KEY"], webhook_url=f"{host_url}api/webhook/stripe")
    req = CheckoutSessionRequest(
        amount=float(total), currency="usd",
        success_url=f"{body.origin_url}/payment/success?session_id={{CHECKOUT_SESSION_ID}}",
        cancel_url=f"{body.origin_url}/payment/cancel",
        metadata={"user_id": user["id"], "items": "; ".join(summary)[:450]},
    )
    session = await stripe_checkout.create_checkout_session(req)
    now = datetime.now(timezone.utc).isoformat()
    await db.payment_transactions.insert_one({"session_id": session.session_id, "user_id": user["id"],
        "amount": total, "currency": "usd", "status": "initiated", "payment_status": "pending",
        "items": order_items, "created_at": now, "updated_at": now})
    await db.orders.insert_one({"id": str(uuid.uuid4()), "session_id": session.session_id, "user_id": user["id"],
        "items": order_items, "total": total, "currency": "usd", "status": "pending", "created_at": now})
    return {"checkout_url": session.url, "session_id": session.session_id}

@api_router.get("/payments/status/{session_id}")
async def payment_status(session_id: str, request: Request):
    record = await db.payment_transactions.find_one({"session_id": session_id})
    if not record:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if record.get("payment_status") != "paid":
        try:
            host_url = str(request.base_url)
            stripe_checkout = StripeCheckout(api_key=os.environ["STRIPE_API_KEY"], webhook_url=f"{host_url}api/webhook/stripe")
            st = await stripe_checkout.get_checkout_status(session_id)
            if st.payment_status == "paid":
                now = datetime.now(timezone.utc).isoformat()
                await db.payment_transactions.update_one({"session_id": session_id, "payment_status": {"$ne": "paid"}},
                    {"$set": {"status": "completed", "payment_status": "paid", "updated_at": now}})
                await db.orders.update_one({"session_id": session_id}, {"$set": {"status": "paid"}})
                await db.subscriptions.update_one({"session_id": session_id}, {"$set": {"status": "active"}})
                paid_order = await db.orders.find_one({"session_id": session_id}, {"_id": 0})
                if paid_order:
                    fire_and_forget(send_order_receipt(paid_order))
                    fire_and_forget(send_sms(paid_order["user_id"], f"omr: payment confirmed! Your crate (${paid_order['total']:.2f}) is being packed in ice. Track it in your account."))
                record = await db.payment_transactions.find_one({"session_id": session_id})
        except Exception as e:
            logger.warning(f"status poll failed: {e}")
    return {"session_id": session_id, "status": record["status"], "payment_status": record["payment_status"]}

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    host_url = str(request.base_url)
    stripe_checkout = StripeCheckout(api_key=os.environ["STRIPE_API_KEY"], webhook_url=f"{host_url}api/webhook/stripe")
    try:
        wh = await stripe_checkout.handle_webhook(body, request.headers.get("Stripe-Signature"))
    except Exception as e:
        logger.warning(f"webhook error: {e}")
        return {"status": "ignored"}
    if wh.payment_status == "paid":
        now = datetime.now(timezone.utc).isoformat()
        await db.payment_transactions.update_one({"session_id": wh.session_id, "payment_status": {"$ne": "paid"}},
            {"$set": {"status": "completed", "payment_status": "paid", "updated_at": now}})
        await db.orders.update_one({"session_id": wh.session_id}, {"$set": {"status": "paid"}})
        paid_order = await db.orders.find_one({"session_id": wh.session_id}, {"_id": 0})
        if paid_order:
            fire_and_forget(send_order_receipt(paid_order))
    return {"status": "ok"}

@api_router.get("/orders")
async def my_orders(user: dict = Depends(get_current_user)):
    return await db.orders.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(50)

@api_router.post("/translate")
async def translate(body: TranslateIn):
    lang = body.target_lang.strip()
    if not body.texts or lang.lower() in ("english", "en"):
        return {"translations": body.texts}
    chat = LlmChat(
        api_key=os.environ["EMERGENT_LLM_KEY"],
        session_id=f"omr-translate-{lang.lower()}",
        system_message=("You are the translation engine for 'omr', a premium mineral-water brand website. "
                        "Translate UI copy into the target language with a premium, energetic tone. "
                        "Never translate the brand name 'omr' or product names starting with 'OMR'. "
                        "Respond ONLY with valid JSON: an object mapping each input key to the translated string. No markdown, no commentary."),
    ).with_model("openai", "gpt-5.4-mini")
    prompt = f"Target language: {lang}\nTranslate the VALUES of this JSON object, keep keys identical:\n{json.dumps(body.texts, ensure_ascii=False)}"
    try:
        resp = await chat.send_message(UserMessage(text=prompt))
        text = str(resp).strip()
        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        data = json.loads(text)
        return {"translations": {k: str(data.get(k) or v) for k, v in body.texts.items()}}
    except Exception as e:
        logger.warning(f"translation failed: {e}")
        return {"translations": body.texts}

SUBSCRIPTION_PLANS = {
    "cold_club_monthly": {"name": "OMR Cold Club — Monthly Crate", "price": 19.0, "interval": "month"},
}

class SubscribeIn(BaseModel):
    origin_url: str
    plan: str = "cold_club_monthly"

class AskIn(BaseModel):
    question: str = Field(min_length=1, max_length=500)
    session_id: str = Field(default="anon", max_length=64)
    model: str = Field(default="gpt-5.4-mini", max_length=60)
    lang: str = Field(default="en", max_length=40)

ASK_MODELS = {"openai": {"gpt-5.4-mini", "gpt-5.4"}, "anthropic": {"claude-sonnet-4-6", "claude-haiku-4-5"}}

@api_router.post("/ask")
async def ask_omri(body: AskIn):
    provider = "anthropic" if body.model.startswith("claude") else "openai"
    if body.model not in ASK_MODELS[provider]:
        raise HTTPException(status_code=400, detail="Unknown model")
    catalog = "; ".join(f"{p['name']} ({p['size']}, ${p['price']:.2f}, {p['badge']}): {p['tagline']} — {p['desc']}" for p in PRODUCTS)
    lang_note = "" if body.lang.lower() in ("en", "english") else f" IMPORTANT: answer entirely in {body.lang}."
    system = (
        "You are 'omri', the spring-keeper and brand guide of omr — a premium glacier-born mineral water brand. "
        "Answer questions about the brand, its waters, delivery and membership, and always promote the brand warmly and concisely (under 90 words). "
        "Never invent prices or products beyond the catalog. Be playful, frosty, confident. End answers with a subtle nudge to shop or join the Cold Club. "
        "When you recommend specific waters, append one tag per product at the very end like [[add:omr-spark]] (max 3 tags)." + lang_note + "\n\n"
        f"CATALOG: {catalog}\n\n"
        "FACTS: Free cold-chain shipping over $25, else $4 flat; 24h delivery in metro cities at a constant 2°C; bottles are recycled frosted glass. "
        "Cold Club: $19/month, a 6-bottle curated crate monthly, early access to Reserve drops, cancel anytime. "
        "Source: a single aquifer 400m under a glacier; average pH 7.4; ~820mg/L natural minerals; nothing ever added. "
        "The 2°C ritual: minerals taste sharper near freezing — serve every omr at 2°C."
    )
    chat = LlmChat(api_key=os.environ["EMERGENT_LLM_KEY"], session_id=f"omr-ask-{body.session_id}",
                   system_message=system).with_model(provider, body.model)
    try:
        resp = str(await chat.send_message(UserMessage(text=body.question)))
    except Exception as e:
        logger.warning(f"ask failed: {e}")
        raise HTTPException(status_code=502, detail="The glacier is quiet right now. Try again.")
    slugs = {p["slug"] for p in PRODUCTS}
    suggest = [s for s in re.findall(r"\[\[add:([a-z0-9-]+)\]\]", resp) if s in slugs][:3]
    answer = re.sub(r"\s*\[\[add:[a-z0-9-]+\]\]", "", resp).strip()
    return {"answer": answer, "suggest": suggest}

# ---- Optional integrations (activate by adding keys to .env) ----
RAZORPAY_KEY_ID = os.environ.get("RAZORPAY_KEY_ID") or ""
RAZORPAY_KEY_SECRET = os.environ.get("RAZORPAY_KEY_SECRET") or ""
TWILIO_SID = os.environ.get("TWILIO_ACCOUNT_SID") or ""
TWILIO_TOKEN = os.environ.get("TWILIO_AUTH_TOKEN") or ""
TWILIO_PHONE = os.environ.get("TWILIO_PHONE") or ""
ELEVENLABS_API_KEY = os.environ.get("ELEVENLABS_API_KEY") or ""
INR_RATE = 83.5

@api_router.get("/integrations/status")
async def integrations_status():
    return {"razorpay": bool(RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET),
            "twilio": bool(TWILIO_SID and TWILIO_TOKEN and TWILIO_PHONE),
            "elevenlabs": bool(ELEVENLABS_API_KEY)}

def _send_sms_sync(to: str, body: str):
    from twilio.rest import Client as TwilioClient
    TwilioClient(TWILIO_SID, TWILIO_TOKEN).messages.create(to=to, from_=TWILIO_PHONE, body=body)

async def send_sms(user_id: str, body: str):
    if not (TWILIO_SID and TWILIO_TOKEN and TWILIO_PHONE):
        return
    user = await db.users.find_one({"id": user_id})
    phone = (user or {}).get("phone")
    if not phone:
        return
    try:
        await asyncio.to_thread(_send_sms_sync, phone, body)
        logger.info(f"sms sent to {phone}")
    except Exception as e:
        logger.warning(f"sms failed: {e}")

class RazorpayOrderIn(BaseModel):
    items: List[CartItemIn]

@api_router.post("/payments/razorpay/order")
async def razorpay_order(body: RazorpayOrderIn, user: dict = Depends(get_current_user)):
    if not (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET):
        raise HTTPException(status_code=503, detail="Razorpay is not configured yet")
    docs = await db.products.find({}, {"_id": 0}).to_list(100)
    pmap = {p["slug"]: p for p in docs}
    total = 0.0
    order_items = []
    for item in body.items:
        p = pmap.get(item.slug)
        if not p:
            raise HTTPException(status_code=400, detail=f"Unknown product: {item.slug}")
        total += p["price"] * item.qty
        order_items.append({"slug": p["slug"], "name": p["name"], "price": p["price"], "qty": item.qty})
    if total <= 0:
        raise HTTPException(status_code=400, detail="Cart is empty")
    inr = round(total * INR_RATE)
    import razorpay as rz
    rz_client = rz.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))
    try:
        rz_order = await asyncio.to_thread(rz_client.order.create,
            {"amount": inr * 100, "currency": "INR", "payment_capture": 1, "receipt": f"omr-{uuid.uuid4().hex[:12]}"})
    except Exception as e:
        logger.warning(f"razorpay order failed: {e}")
        raise HTTPException(status_code=502, detail="Razorpay error")
    now = datetime.now(timezone.utc).isoformat()
    await db.payment_transactions.insert_one({"session_id": rz_order["id"], "gateway": "razorpay", "user_id": user["id"],
        "amount": inr, "currency": "inr", "status": "initiated", "payment_status": "pending",
        "items": order_items, "created_at": now, "updated_at": now})
    await db.orders.insert_one({"id": str(uuid.uuid4()), "session_id": rz_order["id"], "user_id": user["id"],
        "items": order_items, "total": inr, "currency": "inr", "status": "pending", "created_at": now})
    return {"order_id": rz_order["id"], "amount": inr * 100, "key_id": RAZORPAY_KEY_ID}

class RazorpayVerifyIn(BaseModel):
    razorpay_payment_id: str
    razorpay_order_id: str
    razorpay_signature: str

@api_router.post("/payments/razorpay/verify")
async def razorpay_verify(body: RazorpayVerifyIn, user: dict = Depends(get_current_user)):
    if not (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET):
        raise HTTPException(status_code=503, detail="Razorpay is not configured yet")
    import razorpay as rz
    rz_client = rz.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))
    try:
        await asyncio.to_thread(rz_client.utility.verify_payment_signature, {
            "razorpay_order_id": body.razorpay_order_id, "razorpay_payment_id": body.razorpay_payment_id,
            "razorpay_signature": body.razorpay_signature})
    except Exception:
        raise HTTPException(status_code=400, detail="Payment verification failed")
    now = datetime.now(timezone.utc).isoformat()
    await db.payment_transactions.update_one({"session_id": body.razorpay_order_id},
        {"$set": {"status": "completed", "payment_status": "paid", "updated_at": now}})
    await db.orders.update_one({"session_id": body.razorpay_order_id}, {"$set": {"status": "paid"}})
    order = await db.orders.find_one({"session_id": body.razorpay_order_id}, {"_id": 0})
    if order:
        fire_and_forget(send_order_receipt(order))
        fire_and_forget(send_sms(user["id"], f"omr: payment confirmed! Your crate (INR {order['total']}) is being packed in ice. Track it in your account."))
    return {"ok": True}

class SpeakIn(BaseModel):
    text: str = Field(min_length=1, max_length=1000)

@api_router.post("/ask/speak")
async def ask_speak(body: SpeakIn):
    if not ELEVENLABS_API_KEY:
        raise HTTPException(status_code=503, detail="Voice is not configured yet")
    import base64
    from elevenlabs.client import ElevenLabs
    el_client = ElevenLabs(api_key=ELEVENLABS_API_KEY)

    def gen():
        audio = b""
        for chunk in el_client.text_to_speech.convert(text=body.text, voice_id="21m00Tcm4Tlm", model_id="eleven_multilingual_v2"):
            audio += chunk
        return audio

    try:
        data = await asyncio.to_thread(gen)
    except Exception as e:
        logger.warning(f"tts failed: {e}")
        raise HTTPException(status_code=502, detail="Voice generation failed")
    return {"audio": "data:audio/mpeg;base64," + base64.b64encode(data).decode()}

@api_router.post("/subscriptions/checkout")
async def subscribe_checkout(body: SubscribeIn, request: Request, user: dict = Depends(get_current_user)):
    plan = SUBSCRIPTION_PLANS.get(body.plan)
    if not plan:
        raise HTTPException(status_code=400, detail="Unknown plan")
    host_url = str(request.base_url)
    stripe_checkout = StripeCheckout(api_key=os.environ["STRIPE_API_KEY"], webhook_url=f"{host_url}api/webhook/stripe")
    req = CheckoutSessionRequest(
        amount=float(plan["price"]), currency="usd",
        success_url=f"{body.origin_url}/payment/success?session_id={{CHECKOUT_SESSION_ID}}",
        cancel_url=f"{body.origin_url}/payment/cancel",
        metadata={"user_id": user["id"], "plan": body.plan, "kind": "subscription"},
    )
    session = await stripe_checkout.create_checkout_session(req)
    now = datetime.now(timezone.utc).isoformat()
    await db.subscriptions.insert_one({"id": str(uuid.uuid4()), "session_id": session.session_id, "user_id": user["id"],
        "plan": body.plan, "price": plan["price"], "interval": plan["interval"], "status": "initiated", "created_at": now})
    return {"checkout_url": session.url, "session_id": session.session_id}

@api_router.get("/subscriptions/mine")
async def my_subscriptions(user: dict = Depends(get_current_user)):
    return await db.subscriptions.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(20)

app.include_router(api_router)

origins = [o for o in [os.environ.get("FRONTEND_URL"), "http://localhost:3000"] if o]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

async def seed_admin():
    email = os.environ.get("ADMIN_EMAIL", "admin@example.com").lower()
    password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": email})
    if not existing:
        await db.users.insert_one({"id": str(uuid.uuid4()), "email": email, "name": "Admin", "role": "admin",
                                   "password_hash": hash_password(password), "created_at": datetime.now(timezone.utc).isoformat()})
    elif not verify_password(password, existing["password_hash"]):
        await db.users.update_one({"email": email}, {"$set": {"password_hash": hash_password(password)}})

@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.login_attempts.create_index("identifier")
    await db.files.create_index("storage_path")
    for p in PRODUCTS:
        existing = await db.products.find_one({"slug": p["slug"]})
        if existing:
            await db.products.update_one({"slug": p["slug"]}, {"$set": {k: v for k, v in p.items() if k != "image"}})
        else:
            await db.products.insert_one(p)
    await seed_admin()
    try:
        await asyncio.to_thread(init_storage)
        logger.info("object storage initialized")
    except Exception as e:
        logger.warning(f"storage init failed: {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
