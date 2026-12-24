import re

from server.app import WEB, app


def test_svi_fajlovi_stranice_se_serviraju():
    c = app.test_client()
    html = (WEB / "index.html").read_text(encoding="utf-8")
    putanje = re.findall(r'(?:src|href)="([^"]+\.(?:js|css))"', html)
    assert "js/rooms/tata.js" in putanje
    assert "js/rooms/djecija.js" in putanje
    for p in putanje:
        assert c.get("/" + p).status_code == 200, p
