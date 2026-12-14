"""Integration smoke test; run ONLY against a fresh isolated demo database."""
import http.cookiejar
import json
import urllib.request
import urllib.error

BASE = "http://localhost:8000/api"

class Client:
    def __init__(self):
        self.opener = urllib.request.build_opener(
            urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar())
        )
        self.csrf = ""

    def call(self, path, method="GET", data=None, expected=200, token=True):
        headers = {"Accept": "application/json"}
        if method != "GET" and token:
            headers["X-CSRF-Token"] = self.csrf
        body = None if data is None else json.dumps(data).encode()
        if body is not None:
            headers["Content-Type"] = "application/json"
        request = urllib.request.Request(BASE + path, body, headers, method=method)
        try:
            response = self.opener.open(request, timeout=10)
        except urllib.error.HTTPError as error:
            response = error
        result = json.load(response)
        assert response.status == expected, (path, response.status, result)
        if "csrfToken" in result:
            self.csrf = result["csrfToken"]
        return result

    def login(self, email):
        self.call("/state")
        return self.call("/login", "POST", {"email": email, "password": "Demo1234!"})

guest = Client()
state = guest.call("/state")
assert state["userId"] is None
assert len(state["db"]["establishments"]) == 5
assert state["db"]["rides"]
assert all("email" not in u and "phone" not in u and "mot_de_passe" not in u for u in state["db"]["users"])
guest.call("/reservations", expected=401)
guest.call("/login", "POST", {"email": "sara@example.com", "password": "Demo1234!"}, expected=403, token=False)

member = Client()
state = member.login("sara@example.com")
assert state["userId"] == "2"
member.call("/admin/statistiques", expected=403)
member.call("/reservations", "POST", {"rideId": "5", "seats": 1}, expected=403)
member.call("/reservations", "POST", {"rideId": "1", "seats": 1}, expected=409)
member.call("/reservations", "POST", {"rideId": "3", "seats": 1}, expected=409)
state = member.call("/reservations", "POST", {"rideId": "4", "seats": 1})
booking = next(b for b in state["db"]["reservations"] if b["rideId"] == "4" and b["userId"] == "2")
assert booking["status"] == "CONFIRMED"
member.call("/avis", "POST", {"reservationId": booking["id"], "score": 5, "comment": "Too early"}, expected=403)
state = member.call("/reservations/" + booking["id"] + "/annuler", "POST")
assert next(b for b in state["db"]["reservations"] if b["id"] == booking["id"])["status"] == "CANCELLED"
member.call("/logout", "POST")
member.call("/user", expected=401)

admin = Client()
state = admin.login("admin@example.com")
assert state["userId"] == "11"
assert len(state["db"]["users"]) == 11
admin.call("/admin/statistiques")
assert all("mot_de_passe" not in u for u in state["db"]["users"])
print("Database seed, public state, sessions, CSRF, permissions and reservation lifecycle passed.")
