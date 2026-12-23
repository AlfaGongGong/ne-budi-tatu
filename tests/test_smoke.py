from server.app import app


def test_pocetna_i_health():
    c = app.test_client()
    assert c.get("/").status_code == 200
    assert c.get("/health").get_json() == {"ok": True}
