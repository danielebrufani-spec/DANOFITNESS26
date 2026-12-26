"""Backend tests for BUONI PROPOSITI 2027 feature."""
import os
import datetime as dt
from concurrent.futures import ThreadPoolExecutor

import pytest
import requests
from bson import ObjectId
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv("/app/backend/.env")
load_dotenv("/app/frontend/.env")

BASE_URL = os.environ["REACT_APP_BACKEND_URL"].rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "danielebrufani@gmail.com"
ADMIN_PASSWORD = "Mariavittoria23"
CLIENT_EMAIL = "testclient_kpi@test.com"
CLIENT_PASSWORD = "Test123456"


# ----- Mongo helpers -----
@pytest.fixture(scope="module")
def mongo():
    client = MongoClient(os.environ["MONGO_URL"])
    db = client[os.environ["DB_NAME"]]
    yield db
    client.close()


@pytest.fixture(scope="module")
def user_id(mongo):
    u = mongo.users.find_one({"email": CLIENT_EMAIL})
    assert u, "test client user missing"
    return str(u["_id"])


@pytest.fixture(scope="module")
def initial_wheel(mongo, user_id):
    """Snapshot of current wheel_tickets rows for the client, to restore at end."""
    rows = list(mongo.wheel_tickets.find({"user_id": user_id}))
    return [{"mese": r["mese"], "biglietti": r.get("biglietti", 0)} for r in rows]


def _reset_user(mongo, user_id):
    """Remove propositi doc, wheel_tickets added by propositi, and _test_propositi bookings."""
    doc = mongo.propositi.find_one({"user_id": user_id})
    if doc:
        for s in doc.get("scelte", []):
            if s.get("biglietti") and s.get("mese_biglietti"):
                mongo.wheel_tickets.update_one(
                    {"user_id": user_id, "mese": s["mese_biglietti"]},
                    {"$inc": {"biglietti": -s["biglietti"]}},
                )
    mongo.propositi.delete_one({"user_id": user_id})
    mongo.bookings.delete_many({"user_id": user_id, "_test_propositi": True})


@pytest.fixture
def clean_user(mongo, user_id):
    _reset_user(mongo, user_id)
    yield
    _reset_user(mongo, user_id)


# ----- Auth helpers -----
def _login(email, password):
    r = requests.post(f"{API}/auth/login", json={"email": email, "password": password}, timeout=20)
    assert r.status_code == 200, f"login failed: {r.status_code} {r.text}"
    return r.json()["token"]


@pytest.fixture(scope="module")
def client_token():
    return _login(CLIENT_EMAIL, CLIENT_PASSWORD)


@pytest.fixture(scope="module")
def admin_token():
    return _login(ADMIN_EMAIL, ADMIN_PASSWORD)


def _h(tok):
    return {"Authorization": f"Bearer {tok}"}


# ----- Booking helpers -----
def _add_booking(mongo, user_id, data_lezione, orario="18:00", tipo="circuito"):
    mongo.bookings.insert_one({
        "user_id": user_id,
        "lesson_id": "test",
        "data_lezione": data_lezione,
        "abbonamento_scaduto": False,
        "confermata": True,
        "lezione_scalata": True,
        "created_at": dt.datetime.utcnow(),
        "lesson_data": {"giorno": "x", "orario": orario, "tipo_attivita": tipo, "coach": "Daniele"},
        "_test_propositi": True,
    })


# ===================== TESTS =====================

class TestPropositiMioInitial:
    def test_unauthorized(self):
        r = requests.get(f"{API}/propositi/mio", timeout=10)
        assert r.status_code in (401, 403)

    def test_initial_state(self, clean_user, client_token):
        r = requests.get(f"{API}/propositi/mio", headers=_h(client_token), timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert data["aperto"] is True
        assert data["completati"] == 0
        assert data["biglietti_vinti"] == 0
        assert data["premio_totale"] == 30
        assert len(data["livelli"]) == 5
        premi = [l["premio"] for l in data["livelli"]]
        assert premi == [3, 3, 6, 6, 12]
        l1 = data["livelli"][0]
        assert l1["stato"] == "da_scegliere"
        ids = {o["id"] for o in l1["opzioni"]}
        assert ids == {"l1_lezioni", "l1_settimane", "l1_varieta", "l1_mattina", "l1_powerfunk"}
        for liv in data["livelli"][1:]:
            assert liv["stato"] == "bloccato"
            assert liv["opzioni"] == []


class TestPropositiScegliValidation:
    def test_404_invalid_id(self, clean_user, client_token):
        r = requests.post(f"{API}/propositi/scegli", headers=_h(client_token),
                          json={"obiettivo_id": "l1_fake"}, timeout=10)
        assert r.status_code == 404

    def test_400_wrong_level(self, clean_user, client_token):
        r = requests.post(f"{API}/propositi/scegli", headers=_h(client_token),
                          json={"obiettivo_id": "l2_lezioni"}, timeout=10)
        assert r.status_code == 400

    def test_cannot_change_choice(self, clean_user, client_token):
        r = requests.post(f"{API}/propositi/scegli", headers=_h(client_token),
                          json={"obiettivo_id": "l1_lezioni"}, timeout=10)
        assert r.status_code == 200
        # try another (same level even)
        r2 = requests.post(f"{API}/propositi/scegli", headers=_h(client_token),
                           json={"obiettivo_id": "l1_mattina"}, timeout=10)
        assert r2.status_code == 400

    def test_extra_fields_ignored(self, clean_user, client_token, user_id, mongo):
        r = requests.post(f"{API}/propositi/scegli", headers=_h(client_token),
                          json={"obiettivo_id": "l1_lezioni", "user_id": "fake", "biglietti": 999},
                          timeout=10)
        assert r.status_code == 200
        doc = mongo.propositi.find_one({"user_id": user_id})
        assert doc is not None
        assert doc["user_id"] == user_id
        assert doc["scelte"][0]["obiettivo_id"] == "l1_lezioni"
        # no biglietti until reached
        assert not doc["scelte"][0].get("biglietti")


class TestPropositiProgress:
    def test_progress_and_only_after_choice(self, clean_user, client_token, mongo, user_id):
        # choose l1_lezioni (target 4)
        r = requests.post(f"{API}/propositi/scegli", headers=_h(client_token),
                          json={"obiettivo_id": "l1_lezioni"}, timeout=10)
        assert r.status_code == 200

        # booking in the past (should not count): use 2025 date
        _add_booking(mongo, user_id, "2025-01-01", "18:00")
        # 3 future bookings
        for d in ("2027-01-10", "2027-01-11", "2027-01-12"):
            _add_booking(mongo, user_id, d, "18:00")

        r = requests.get(f"{API}/propositi/mio", headers=_h(client_token), timeout=10)
        assert r.status_code == 200
        l1 = r.json()["livelli"][0]
        assert l1["stato"] == "attivo"
        assert l1["progresso"]["target"] == 4
        assert l1["progresso"]["valore"] == 3

    def test_idempotent_reward_parallel(self, clean_user, client_token, mongo, user_id):
        r = requests.post(f"{API}/propositi/scegli", headers=_h(client_token),
                          json={"obiettivo_id": "l1_lezioni"}, timeout=10)
        assert r.status_code == 200

        # read initial wheel
        mese = dt.datetime.utcnow().strftime("%Y-%m")
        w0_row = mongo.wheel_tickets.find_one({"user_id": user_id, "mese": mese})
        w0 = (w0_row or {}).get("biglietti", 0)

        # add 4 future bookings to hit target
        for d in ("2027-02-01", "2027-02-02", "2027-02-03", "2027-02-04"):
            _add_booking(mongo, user_id, d, "18:00")

        # parallel GETs
        def _get():
            return requests.get(f"{API}/propositi/mio", headers=_h(client_token), timeout=20).json()

        with ThreadPoolExecutor(max_workers=6) as ex:
            results = list(ex.map(lambda _: _get(), range(6)))

        for res in results:
            l1 = res["livelli"][0]
            assert l1["stato"] == "completato"
            assert l1["raggiunto_il"]

        w1_row = mongo.wheel_tickets.find_one({"user_id": user_id, "mese": mese})
        w1 = (w1_row or {}).get("biglietti", 0)
        assert w1 - w0 == 3, f"Expected +3 tickets, got {w1 - w0}"

        # level 2 should now be da_scegliere
        data = results[-1]
        assert data["livelli"][1]["stato"] == "da_scegliere"
        assert len(data["livelli"][1]["opzioni"]) == 5
        assert data["biglietti_vinti"] == 3
        assert data["completati"] == 1


class TestPropositiMetrics:
    """Test 4+ different metrics work (varieta, mattina, settimane, attivita)."""

    def test_attivita_diverse(self, clean_user, client_token, mongo, user_id):
        r = requests.post(f"{API}/propositi/scegli", headers=_h(client_token),
                          json={"obiettivo_id": "l1_varieta"}, timeout=10)
        assert r.status_code == 200
        _add_booking(mongo, user_id, "2027-03-01", "18:00", "circuito")
        _add_booking(mongo, user_id, "2027-03-02", "18:00", "pilates")
        r = requests.get(f"{API}/propositi/mio", headers=_h(client_token), timeout=10)
        l1 = r.json()["livelli"][0]
        assert l1["stato"] == "completato"

    def test_mattina(self, clean_user, client_token, mongo, user_id):
        r = requests.post(f"{API}/propositi/scegli", headers=_h(client_token),
                          json={"obiettivo_id": "l1_mattina"}, timeout=10)
        assert r.status_code == 200
        # evening booking should not count
        _add_booking(mongo, user_id, "2027-04-01", "18:00", "circuito")
        _add_booking(mongo, user_id, "2027-04-02", "09:00", "circuito")
        _add_booking(mongo, user_id, "2027-04-03", "10:30", "pilates")
        r = requests.get(f"{API}/propositi/mio", headers=_h(client_token), timeout=10)
        l1 = r.json()["livelli"][0]
        assert l1["stato"] == "completato"

    def test_settimane(self, clean_user, client_token, mongo, user_id):
        r = requests.post(f"{API}/propositi/scegli", headers=_h(client_token),
                          json={"obiettivo_id": "l1_settimane"}, timeout=10)
        assert r.status_code == 200
        # Need 2 weeks with at least 2 lessons each
        # Week 1: 2027-01-04 (Mon) to 2027-01-10 (Sun)
        _add_booking(mongo, user_id, "2027-01-05", "18:00")
        _add_booking(mongo, user_id, "2027-01-07", "18:00")
        # Week 2: 2027-01-11 to 2027-01-17
        _add_booking(mongo, user_id, "2027-01-12", "18:00")
        _add_booking(mongo, user_id, "2027-01-14", "18:00")
        r = requests.get(f"{API}/propositi/mio", headers=_h(client_token), timeout=10)
        l1 = r.json()["livelli"][0]
        assert l1["stato"] == "completato", f"got {l1}"

    def test_attivita_powerfunk(self, clean_user, client_token, mongo, user_id):
        r = requests.post(f"{API}/propositi/scegli", headers=_h(client_token),
                          json={"obiettivo_id": "l1_powerfunk"}, timeout=10)
        assert r.status_code == 200
        _add_booking(mongo, user_id, "2027-05-01", "18:00", "circuito")  # doesn't count
        _add_booking(mongo, user_id, "2027-05-02", "18:00", "power_funk")
        _add_booking(mongo, user_id, "2027-05-03", "18:00", "power_funk")
        r = requests.get(f"{API}/propositi/mio", headers=_h(client_token), timeout=10)
        l1 = r.json()["livelli"][0]
        assert l1["stato"] == "completato"


class TestPropositiFullPath:
    """Complete all 5 levels, verify 30 tickets, further scegli returns 400."""

    def test_complete_all_levels(self, clean_user, client_token, mongo, user_id):
        # L1_lezioni (4), L2_lezioni (8), L3_lezioni (15), L4_lezioni (22), L5_lezioni (30)
        plan = [
            ("l1_lezioni", 4, "2027-06"),
            ("l2_lezioni", 8, "2027-07"),
            ("l3_lezioni", 15, "2027-08"),
            ("l4_lezioni", 22, "2027-09"),
            ("l5_lezioni", 30, "2027-10"),
        ]
        day = 1
        for ob_id, target, prefix in plan:
            r = requests.post(f"{API}/propositi/scegli", headers=_h(client_token),
                              json={"obiettivo_id": ob_id}, timeout=10)
            assert r.status_code == 200, f"{ob_id}: {r.text}"
            for i in range(target):
                d = dt.date.fromisoformat(f"{prefix}-01") + dt.timedelta(days=i)
                _add_booking(mongo, user_id, d.isoformat(), "18:00")
            # trigger verifica
            r = requests.get(f"{API}/propositi/mio", headers=_h(client_token), timeout=15)
            assert r.status_code == 200
            data = r.json()
        assert data["completati"] == 5
        assert data["biglietti_vinti"] == 30
        # all levels completed
        for liv in data["livelli"]:
            assert liv["stato"] == "completato"
        # trying to choose more → 400
        r = requests.post(f"{API}/propositi/scegli", headers=_h(client_token),
                          json={"obiettivo_id": "l1_lezioni"}, timeout=10)
        assert r.status_code == 400


class TestPropositiAdmin:
    def test_client_forbidden(self, client_token):
        r = requests.get(f"{API}/propositi/admin/lista", headers=_h(client_token), timeout=10)
        assert r.status_code == 403

    def test_no_token(self):
        r = requests.get(f"{API}/propositi/admin/lista", timeout=10)
        assert r.status_code in (401, 403)

    def test_admin_lista_coherent(self, clean_user, client_token, admin_token, mongo, user_id):
        # client picks l1_lezioni and does 2/4 lessons
        requests.post(f"{API}/propositi/scegli", headers=_h(client_token),
                      json={"obiettivo_id": "l1_lezioni"}, timeout=10)
        _add_booking(mongo, user_id, "2027-11-01", "18:00")
        _add_booking(mongo, user_id, "2027-11-02", "18:00")
        r = requests.get(f"{API}/propositi/admin/lista", headers=_h(admin_token), timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert "totale" in data and "percorsi_completati" in data and "biglietti_assegnati" in data
        assert "partecipanti" in data
        # find our client
        me = next((p for p in data["partecipanti"]
                   if p.get("attivo") and p["attivo"]["titolo"] == "Si parte!"
                   and p["completati"] == 0), None)
        assert me is not None, f"client not found: {data['partecipanti']}"
        assert me["attivo"]["livello"] == 1
        assert me["attivo"]["target"] == 4
        assert me["attivo"]["valore"] == 2
        assert me["biglietti_vinti"] == 0


# ----- Cleanup: restore wheel_tickets -----
@pytest.fixture(scope="module", autouse=True)
def final_cleanup(mongo, user_id, initial_wheel):
    yield
    _reset_user(mongo, user_id)
    # Ensure wheel_tickets rows match snapshot for the user
    for row in initial_wheel:
        mongo.wheel_tickets.update_one(
            {"user_id": user_id, "mese": row["mese"]},
            {"$set": {"biglietti": row["biglietti"]}},
            upsert=True,
        )
