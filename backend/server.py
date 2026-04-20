from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import os
import uuid
import logging
import bcrypt
import jwt
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Literal

from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr, ConfigDict


# ---------- MongoDB ----------
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

# ---------- Auth helpers ----------
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24


def get_jwt_secret() -> str:
    return os.environ["JWT_SECRET"]


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8"), hashed.encode("utf-8"))


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS),
        "type": "access",
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)


bearer_scheme = HTTPBearer(auto_error=False)


async def get_current_admin(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
) -> dict:
    if credentials is None:
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = credentials.credentials
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


# ---------- Models ----------
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class SocialLinks(BaseModel):
    github: str = ""
    linkedin: str = ""
    twitter: str = ""
    website: str = ""


class Profile(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str
    role: str
    tagline: str
    bio: str
    email: str
    phone: str = ""
    location: str = ""
    avatar_url: str = ""
    cv_url: str = ""
    available_for_work: bool = True
    social: SocialLinks = Field(default_factory=SocialLinks)


class Project(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    image_url: str = ""
    tech_stack: List[str] = Field(default_factory=list)
    project_url: str = ""
    github_url: str = ""
    featured: bool = False
    order: int = 0


class ProjectInput(BaseModel):
    title: str
    description: str
    image_url: str = ""
    tech_stack: List[str] = Field(default_factory=list)
    project_url: str = ""
    github_url: str = ""
    featured: bool = False
    order: int = 0


class Skill(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    category: str
    name: str
    order: int = 0


class SkillInput(BaseModel):
    category: str
    name: str
    order: int = 0


class Experience(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    type: Literal["work", "education"]
    title: str
    organization: str
    start_date: str
    end_date: str = ""  # empty = present
    description: str = ""
    order: int = 0


class ExperienceInput(BaseModel):
    type: Literal["work", "education"]
    title: str
    organization: str
    start_date: str
    end_date: str = ""
    description: str = ""
    order: int = 0


class ContactInput(BaseModel):
    name: str
    email: EmailStr
    message: str


class ContactMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    message: str
    read: bool = False
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# ---------- App ----------
app = FastAPI(title="Portfolio CMS API")
api_router = APIRouter(prefix="/api")


# ---- Auth endpoints ----
@api_router.post("/auth/login")
async def login(payload: LoginRequest):
    user = await db.users.find_one({"email": payload.email.lower()})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(user["id"], user["email"])
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {"id": user["id"], "email": user["email"], "name": user.get("name", "Admin")},
    }


@api_router.get("/auth/me")
async def me(user: dict = Depends(get_current_admin)):
    return {"id": user["id"], "email": user["email"], "name": user.get("name", "Admin")}


# ---- Profile endpoints (single document) ----
PROFILE_KEY = "profile_singleton"


@api_router.get("/profile", response_model=Profile)
async def get_profile():
    doc = await db.profile.find_one({"_key": PROFILE_KEY}, {"_id": 0, "_key": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Profile not initialized")
    return Profile(**doc)


@api_router.put("/profile", response_model=Profile)
async def update_profile(payload: Profile, _user: dict = Depends(get_current_admin)):
    doc = payload.model_dump()
    await db.profile.update_one({"_key": PROFILE_KEY}, {"$set": doc}, upsert=True)
    return payload


# ---- Projects ----
@api_router.get("/projects", response_model=List[Project])
async def list_projects():
    docs = await db.projects.find({}, {"_id": 0}).sort("order", 1).to_list(1000)
    return docs


@api_router.post("/projects", response_model=Project)
async def create_project(payload: ProjectInput, _user: dict = Depends(get_current_admin)):
    project = Project(**payload.model_dump())
    await db.projects.insert_one(project.model_dump())
    return project


@api_router.put("/projects/{project_id}", response_model=Project)
async def update_project(
    project_id: str, payload: ProjectInput, _user: dict = Depends(get_current_admin)
):
    data = payload.model_dump()
    result = await db.projects.update_one({"id": project_id}, {"$set": data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    doc = await db.projects.find_one({"id": project_id}, {"_id": 0})
    return doc


@api_router.delete("/projects/{project_id}")
async def delete_project(project_id: str, _user: dict = Depends(get_current_admin)):
    result = await db.projects.delete_one({"id": project_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"success": True}


# ---- Skills ----
@api_router.get("/skills", response_model=List[Skill])
async def list_skills():
    return await db.skills.find({}, {"_id": 0}).sort("order", 1).to_list(1000)


@api_router.post("/skills", response_model=Skill)
async def create_skill(payload: SkillInput, _user: dict = Depends(get_current_admin)):
    skill = Skill(**payload.model_dump())
    await db.skills.insert_one(skill.model_dump())
    return skill


@api_router.put("/skills/{skill_id}", response_model=Skill)
async def update_skill(
    skill_id: str, payload: SkillInput, _user: dict = Depends(get_current_admin)
):
    result = await db.skills.update_one({"id": skill_id}, {"$set": payload.model_dump()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Skill not found")
    return await db.skills.find_one({"id": skill_id}, {"_id": 0})


@api_router.delete("/skills/{skill_id}")
async def delete_skill(skill_id: str, _user: dict = Depends(get_current_admin)):
    result = await db.skills.delete_one({"id": skill_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Skill not found")
    return {"success": True}


# ---- Experiences ----
@api_router.get("/experiences", response_model=List[Experience])
async def list_experiences():
    return await db.experiences.find({}, {"_id": 0}).sort("order", 1).to_list(1000)


@api_router.post("/experiences", response_model=Experience)
async def create_experience(
    payload: ExperienceInput, _user: dict = Depends(get_current_admin)
):
    exp = Experience(**payload.model_dump())
    await db.experiences.insert_one(exp.model_dump())
    return exp


@api_router.put("/experiences/{exp_id}", response_model=Experience)
async def update_experience(
    exp_id: str, payload: ExperienceInput, _user: dict = Depends(get_current_admin)
):
    result = await db.experiences.update_one({"id": exp_id}, {"$set": payload.model_dump()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Experience not found")
    return await db.experiences.find_one({"id": exp_id}, {"_id": 0})


@api_router.delete("/experiences/{exp_id}")
async def delete_experience(exp_id: str, _user: dict = Depends(get_current_admin)):
    result = await db.experiences.delete_one({"id": exp_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Experience not found")
    return {"success": True}


# ---- Contacts ----
@api_router.post("/contacts", response_model=ContactMessage)
async def create_contact(payload: ContactInput):
    msg = ContactMessage(**payload.model_dump())
    await db.contacts.insert_one(msg.model_dump())
    return msg


@api_router.get("/contacts", response_model=List[ContactMessage])
async def list_contacts(_user: dict = Depends(get_current_admin)):
    return await db.contacts.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)


@api_router.patch("/contacts/{contact_id}/read")
async def mark_read(contact_id: str, _user: dict = Depends(get_current_admin)):
    result = await db.contacts.update_one({"id": contact_id}, {"$set": {"read": True}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Contact not found")
    return {"success": True}


@api_router.delete("/contacts/{contact_id}")
async def delete_contact(contact_id: str, _user: dict = Depends(get_current_admin)):
    result = await db.contacts.delete_one({"id": contact_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Contact not found")
    return {"success": True}


# ---- Public aggregate endpoint ----
@api_router.get("/content")
async def get_public_content():
    profile = await db.profile.find_one({"_key": PROFILE_KEY}, {"_id": 0, "_key": 0})
    projects = await db.projects.find({}, {"_id": 0}).sort("order", 1).to_list(1000)
    skills = await db.skills.find({}, {"_id": 0}).sort("order", 1).to_list(1000)
    experiences = await db.experiences.find({}, {"_id": 0}).sort("order", 1).to_list(1000)
    return {
        "profile": profile,
        "projects": projects,
        "skills": skills,
        "experiences": experiences,
    }


@api_router.get("/")
async def root():
    return {"message": "Portfolio CMS API"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# ---------- Seed ----------
SEED_PROFILE = {
    "name": "John Asep",
    "role": "Full Stack Developer",
    "tagline": "Building clean, performant web experiences.",
    "bio": "I'm a Full Stack Developer based in Jakarta with a passion for crafting digital products that are both functional and delightful. I hold a Bachelor's degree in Computer Science and have spent the last few years shipping production apps with React, Node.js, and modern cloud tooling.",
    "email": "hello@johnasep.dev",
    "phone": "+62 812 3456 7890",
    "location": "Jakarta, Indonesia",
    "avatar_url": "https://images.unsplash.com/photo-1758534063829-a72058381e21?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzN8MHwxfHNlYXJjaHw0fHxwcm9mZXNzaW9uYWwlMjBkZXZlbG9wZXIlMjBwb3J0cmFpdCUyMG1pbmltYWxpc3R8ZW58MHx8fHwxNzc2NjkzMjk5fDA&ixlib=rb-4.1.0&q=85",
    "cv_url": "",
    "available_for_work": True,
    "social": {
        "github": "https://github.com/johnasep",
        "linkedin": "https://linkedin.com/in/johnasep",
        "twitter": "https://twitter.com/johnasep",
        "website": "",
    },
}

SEED_PROJECTS = [
    {
        "title": "Analytics Dashboard",
        "description": "A real-time analytics dashboard built for a B2B SaaS platform, handling 500k+ events per day with sub-second charts.",
        "image_url": "https://static.prod-images.emergentagent.com/jobs/ef713a13-a61f-44ce-b28a-948c6392b267/images/b548e13ae9c845d8d1566f911ceffefcaa2b1ef5a1a94676dbf61ed17e5cc2f2.png",
        "tech_stack": ["React", "TypeScript", "Recharts", "FastAPI"],
        "project_url": "https://example.com",
        "github_url": "https://github.com/johnasep/analytics",
        "featured": True,
        "order": 1,
    },
    {
        "title": "Mobile Banking App",
        "description": "Cross-platform banking experience focused on fast onboarding, biometric auth and clean transaction flows.",
        "image_url": "https://static.prod-images.emergentagent.com/jobs/ef713a13-a61f-44ce-b28a-948c6392b267/images/5507bf50cffbad97beaa01c6d602384ea607b54a38181a2dde0fab8758d234a9.png",
        "tech_stack": ["React Native", "Node.js", "PostgreSQL"],
        "project_url": "",
        "github_url": "",
        "featured": True,
        "order": 2,
    },
    {
        "title": "E-commerce Storefront",
        "description": "A performance-first storefront with 98+ Lighthouse scores, incremental static regen and headless CMS.",
        "image_url": "https://images.pexels.com/photos/8408538/pexels-photo-8408538.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "tech_stack": ["Next.js", "Tailwind", "Stripe"],
        "project_url": "https://example.com",
        "github_url": "",
        "featured": False,
        "order": 3,
    },
]

SEED_SKILLS = [
    {"category": "Frontend", "name": "React", "order": 1},
    {"category": "Frontend", "name": "TypeScript", "order": 2},
    {"category": "Frontend", "name": "Tailwind CSS", "order": 3},
    {"category": "Frontend", "name": "Next.js", "order": 4},
    {"category": "Backend", "name": "Python", "order": 5},
    {"category": "Backend", "name": "FastAPI", "order": 6},
    {"category": "Backend", "name": "Node.js", "order": 7},
    {"category": "Backend", "name": "PostgreSQL", "order": 8},
    {"category": "Backend", "name": "MongoDB", "order": 9},
    {"category": "Tools", "name": "Git", "order": 10},
    {"category": "Tools", "name": "Docker", "order": 11},
    {"category": "Tools", "name": "AWS", "order": 12},
    {"category": "Tools", "name": "Figma", "order": 13},
]

SEED_EXPERIENCES = [
    {
        "type": "work",
        "title": "Senior Full Stack Developer",
        "organization": "Nebula Labs",
        "start_date": "2023",
        "end_date": "",
        "description": "Leading the frontend platform team, shipping internal tools and customer-facing dashboards used by 12k users.",
        "order": 1,
    },
    {
        "type": "work",
        "title": "Full Stack Developer",
        "organization": "Orbit Digital",
        "start_date": "2021",
        "end_date": "2023",
        "description": "Built and maintained REST and GraphQL APIs, shipped 20+ features across web and mobile clients.",
        "order": 2,
    },
    {
        "type": "education",
        "title": "Bachelor of Computer Science",
        "organization": "University of Indonesia",
        "start_date": "2017",
        "end_date": "2021",
        "description": "Graduated with honors. Focus on software engineering, distributed systems and human-computer interaction.",
        "order": 3,
    },
]


async def seed_data():
    # Admin user
    admin_email = os.environ["ADMIN_EMAIL"].lower()
    admin_password = os.environ["ADMIN_PASSWORD"]
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        await db.users.insert_one(
            {
                "id": str(uuid.uuid4()),
                "email": admin_email,
                "password_hash": hash_password(admin_password),
                "name": "Admin",
                "role": "admin",
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
        )
        logger.info("Seeded admin user")
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(admin_password)}},
        )
        logger.info("Updated admin password from .env")

    # Profile
    if await db.profile.find_one({"_key": PROFILE_KEY}) is None:
        await db.profile.insert_one({"_key": PROFILE_KEY, **SEED_PROFILE})
        logger.info("Seeded profile")

    # Projects
    if await db.projects.count_documents({}) == 0:
        for p in SEED_PROJECTS:
            proj = Project(**p)
            await db.projects.insert_one(proj.model_dump())
        logger.info("Seeded projects")

    # Skills
    if await db.skills.count_documents({}) == 0:
        for s in SEED_SKILLS:
            sk = Skill(**s)
            await db.skills.insert_one(sk.model_dump())
        logger.info("Seeded skills")

    # Experiences
    if await db.experiences.count_documents({}) == 0:
        for e in SEED_EXPERIENCES:
            ex = Experience(**e)
            await db.experiences.insert_one(ex.model_dump())
        logger.info("Seeded experiences")

    await db.users.create_index("email", unique=True)


@app.on_event("startup")
async def on_startup():
    await seed_data()


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
