import unittest
from app import create_app
from config import Config


class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"


class ApiTest(unittest.TestCase):
    def setUp(self):
        self.app = create_app(TestConfig)
        self.ctx = self.app.app_context()
        self.ctx.push()
        from seed.seed import run
        run(reset=True)
        self.c = self.app.test_client()

    def tearDown(self):
        self.ctx.pop()

    def register(self, email="a@b.com"):
        return self.c.post("/api/auth/register", json={"name": "Asha", "email": email, "password": "password123", "education_level": "12th", "stream": "science"})

    def auth(self, token):
        return {"Authorization": f"Bearer {token}"}

    def test_health_and_careers(self):
        self.assertEqual(self.c.get("/api/health").status_code, 200)
        r = self.c.get("/api/careers?q=pilot").get_json()
        self.assertTrue(r["total"] >= 1)
        self.assertTrue(self.c.get("/api/careers/after-10th").get_json()["total"] >= 3)
        self.assertEqual(self.c.get("/api/careers/9999").status_code, 404)
        self.assertTrue(len(self.c.get("/api/careers/1").get_json()["eligibility"]) >= 1)

    def test_auth_flow(self):
        self.assertEqual(self.register().status_code, 201)
        self.assertEqual(self.register().status_code, 409)
        self.assertEqual(self.c.post("/api/auth/register", json={"name": "X", "email": "bad", "password": "1"}).status_code, 400)
        self.assertEqual(self.c.get("/api/user/profile").status_code, 401)
        t = self.c.post("/api/auth/login", json={"email": "a@b.com", "password": "password123"}).get_json()["token"]
        self.assertEqual(self.c.get("/api/user/profile", headers=self.auth(t)).status_code, 200)
        self.assertEqual(self.c.post("/api/auth/login", json={"email": "a@b.com", "password": "wrong"}).status_code, 401)

    def test_saved_and_ai(self):
        t = self.register().get_json()["token"]
        h = self.auth(t)
        self.assertEqual(self.c.post("/api/saved-careers", json={"career_id": 1}, headers=h).status_code, 201)
        self.assertEqual(self.c.post("/api/saved-careers", json={"career_id": 1}, headers=h).status_code, 409)
        saved = self.c.get("/api/saved-careers", headers=h).get_json()
        self.assertEqual(self.c.delete(f"/api/saved-careers/{saved[0]['id']}", headers=h).status_code, 200)
        r = self.c.post("/api/ai/recommendations", json={"education_level": "12th", "stream": "science", "interests": "aeroplanes flying"}, headers=h)
        self.assertEqual(r.status_code, 200)
        self.assertTrue(len(r.get_json()["recommendations"]) > 0)
        self.assertEqual(len(self.c.get("/api/ai/history", headers=h).get_json()), 1)
        self.assertEqual(self.c.post("/api/ai/recommendations", json={}).status_code, 400)

    def test_admin_rules(self):
        t = self.register().get_json()["token"]
        self.assertEqual(self.c.get("/api/admin/dashboard", headers=self.auth(t)).status_code, 403)
        at = self.c.post("/api/auth/login", json={"email": "admin@careerpath.local", "password": "ChangeMe123!"}).get_json()["token"]
        h = self.auth(at)
        self.assertEqual(self.c.get("/api/admin/dashboard", headers=h).status_code, 200)
        r = self.c.post("/api/admin/scholarships", json={"name": "Test Scholarship"}, headers=h)
        self.assertEqual(r.status_code, 201)
        self.assertEqual(self.c.post("/api/admin/scholarships", json={}, headers=h).status_code, 400)
        self.assertEqual(self.c.put(f"/api/admin/scholarships/{r.get_json()['id']}", json={"provider": "X"}, headers=h).status_code, 200)
        self.assertEqual(self.c.delete(f"/api/admin/scholarships/{r.get_json()['id']}", headers=h).status_code, 200)
        self.assertEqual(self.c.get("/api/admin/nothing", headers=h).status_code, 404)

    def test_content(self):
        self.assertTrue(self.c.get("/api/government-jobs?category=Defence").get_json()["total"] >= 5)
        self.assertTrue(self.c.get("/api/exams").get_json()["total"] >= 5)
        self.assertEqual(self.c.post("/api/contact", json={"name": "A", "email": "x"}).status_code, 400)


if __name__ == "__main__":
    unittest.main()
