import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://portfolio-cms-34.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"
ADMIN_EMAIL = "admin@portfolio.com"
ADMIN_PASSWORD = "admin123"


@pytest.fixture(scope="session")
def token():
    r = requests.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=15)
    assert r.status_code == 200, r.text
    return r.json()["access_token"]


@pytest.fixture
def auth(token):
    return {"Authorization": f"Bearer {token}"}


# ---- Auth ----
def test_login_bad_creds():
    r = requests.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong"}, timeout=15)
    assert r.status_code == 401


def test_auth_me(auth):
    r = requests.get(f"{API}/auth/me", headers=auth, timeout=15)
    assert r.status_code == 200
    assert r.json()["email"] == ADMIN_EMAIL


def test_auth_me_no_token():
    r = requests.get(f"{API}/auth/me", timeout=15)
    assert r.status_code == 401


# ---- Public content ----
def test_get_content():
    r = requests.get(f"{API}/content", timeout=15)
    assert r.status_code == 200
    d = r.json()
    assert d["profile"]["name"] == "John Asep"
    assert len(d["projects"]) >= 3
    assert len(d["skills"]) >= 13
    assert any("Computer Science" in e["title"] for e in d["experiences"])


def test_get_profile():
    r = requests.get(f"{API}/profile", timeout=15)
    assert r.status_code == 200
    assert r.json()["name"] == "John Asep"


# ---- Admin protection ----
def test_put_profile_unauth():
    r = requests.put(f"{API}/profile", json={"name": "X", "role": "x", "tagline": "x", "bio": "x", "email": "a@b.c"}, timeout=15)
    assert r.status_code == 401


def test_post_project_unauth():
    r = requests.post(f"{API}/projects", json={"title": "X", "description": "Y"}, timeout=15)
    assert r.status_code == 401


# ---- Projects CRUD ----
def test_projects_crud(auth):
    r = requests.get(f"{API}/projects", timeout=15)
    assert r.status_code == 200
    payload = {"title": "TEST_Proj", "description": "desc", "tech_stack": ["A", "B"]}
    c = requests.post(f"{API}/projects", json=payload, headers=auth, timeout=15)
    assert c.status_code == 200
    pid = c.json()["id"]
    u = requests.put(f"{API}/projects/{pid}", json={**payload, "title": "TEST_ProjU"}, headers=auth, timeout=15)
    assert u.status_code == 200 and u.json()["title"] == "TEST_ProjU"
    d = requests.delete(f"{API}/projects/{pid}", headers=auth, timeout=15)
    assert d.status_code == 200


# ---- Skills CRUD ----
def test_skills_crud(auth):
    r = requests.get(f"{API}/skills", timeout=15)
    assert r.status_code == 200
    c = requests.post(f"{API}/skills", json={"category": "Tools", "name": "TEST_Vim", "order": 99}, headers=auth, timeout=15)
    assert c.status_code == 200
    sid = c.json()["id"]
    d = requests.delete(f"{API}/skills/{sid}", headers=auth, timeout=15)
    assert d.status_code == 200


# ---- Experiences CRUD ----
def test_experiences_crud(auth):
    c = requests.post(f"{API}/experiences", json={"type": "work", "title": "TEST_Eng", "organization": "X", "start_date": "2024"}, headers=auth, timeout=15)
    assert c.status_code == 200
    eid = c.json()["id"]
    d = requests.delete(f"{API}/experiences/{eid}", headers=auth, timeout=15)
    assert d.status_code == 200


# ---- Contacts ----
def test_contacts_flow(auth):
    c = requests.post(f"{API}/contacts", json={"name": "TEST_User", "email": "t@t.com", "message": "hi"}, timeout=15)
    assert c.status_code == 200
    cid = c.json()["id"]
    lst = requests.get(f"{API}/contacts", headers=auth, timeout=15)
    assert lst.status_code == 200 and any(x["id"] == cid for x in lst.json())
    p = requests.patch(f"{API}/contacts/{cid}/read", headers=auth, timeout=15)
    assert p.status_code == 200
    d = requests.delete(f"{API}/contacts/{cid}", headers=auth, timeout=15)
    assert d.status_code == 200


def test_contacts_list_unauth():
    r = requests.get(f"{API}/contacts", timeout=15)
    assert r.status_code == 401
