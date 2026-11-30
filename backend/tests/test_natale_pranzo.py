# Regression: Pranzo di Natale 2027 endpoints (/api/natale/*)
import os
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL').rstrip('/')
CLIENT = {"email": "testclient_kpi@test.com", "password": "Test123456"}
ADMIN = {"email": "danielebrufani@gmail.com", "password": "Mariavittoria23"}


def _login(creds):
    r = requests.post(f"{BASE_URL}/api/auth/login", json=creds)
    if r.status_code != 200:
        pytest.skip(f"login failed {r.status_code}")
    d = r.json()
    tok = d.get("access_token") or d.get("token")
    s = requests.Session()
    s.headers.update({"Authorization": f"Bearer {tok}"})
    return s


@pytest.fixture(scope="module")
def client():
    s = _login(CLIENT)
    yield s
    # leave client without booking: cancel (soft) — non_partecipo reset via DELETE too
    s.delete(f"{BASE_URL}/api/natale/prenota")


@pytest.fixture(scope="module")
def admin():
    return _login(ADMIN)


class TestNatale:
    def test_mia_shape(self, client):
        r = client.get(f"{BASE_URL}/api/natale/mia")
        assert r.status_code == 200
        d = r.json()
        for k in ("prenotazione", "non_partecipo", "scadenza", "chiuso", "evento_passato"):
            assert k in d
        assert d["scadenza"] == "2026-12-12"

    def test_prenota_validation(self, client):
        r = client.post(f"{BASE_URL}/api/natale/prenota", json={"coperti": 2, "nomi": ["TEST_A", ""]})
        assert r.status_code == 400
        r = client.post(f"{BASE_URL}/api/natale/prenota", json={"coperti": 11, "nomi": ["x"] * 11})
        assert r.status_code == 400
        r = client.post(f"{BASE_URL}/api/natale/prenota", json={"coperti": 0, "nomi": []})
        assert r.status_code == 400

    def test_prenota_and_get(self, client):
        r = client.post(f"{BASE_URL}/api/natale/prenota", json={"coperti": 2, "nomi": ["TEST_A", "TEST_B"]})
        assert r.status_code == 200 and r.json()["success"] is True
        d = client.get(f"{BASE_URL}/api/natale/mia").json()
        assert d["prenotazione"] == {"coperti": 2, "nomi": ["TEST_A", "TEST_B"]}
        assert d["non_partecipo"] is False

    def test_admin_lista(self, admin, client):
        r = admin.get(f"{BASE_URL}/api/natale/admin/lista")
        assert r.status_code == 200
        d = r.json()
        assert d["totale_prenotazioni"] == len(d["prenotazioni"])
        assert d["totale_coperti"] == sum(p["coperti"] for p in d["prenotazioni"])
        assert any(p["nomi"] == ["TEST_A", "TEST_B"] for p in d["prenotazioni"])

    def test_admin_lista_forbidden_for_client(self, client):
        r = client.get(f"{BASE_URL}/api/natale/admin/lista")
        assert r.status_code == 403

    def test_annulla(self, client):
        r = client.delete(f"{BASE_URL}/api/natale/prenota")
        assert r.status_code == 200
        d = client.get(f"{BASE_URL}/api/natale/mia").json()
        assert d["prenotazione"] is None and d["non_partecipo"] is False

    def test_non_partecipo(self, client):
        r = client.post(f"{BASE_URL}/api/natale/non-partecipo")
        assert r.status_code == 200
        d = client.get(f"{BASE_URL}/api/natale/mia").json()
        assert d["non_partecipo"] is True and d["prenotazione"] is None
        # reset
        client.delete(f"{BASE_URL}/api/natale/prenota")
        assert client.get(f"{BASE_URL}/api/natale/mia").json()["non_partecipo"] is False

    def test_unauth(self):
        r = requests.get(f"{BASE_URL}/api/natale/mia")
        assert r.status_code in (401, 403)
