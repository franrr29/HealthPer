import request from "supertest";
import app from "../app";
import { conexionDB } from "../config/db";
import { createTestDoctor, deleteTestDoctors, TEST_PASSWORD, TestDoctor } from "./helpers/auth.helper";

const cookieNames = (cookies: string[]) => cookies.map((cookie) => cookie.split("=")[0]);

const SESSION_COOKIE = "healthper.session_token";

describe("Auth API", () => {

    let doctor: TestDoctor;
    const createdDoctorIds: number[] = [];

    beforeAll(async () => {
        doctor = await createTestDoctor(app, "auth");
        createdDoctorIds.push(doctor.id);
    });

    afterAll(async () => {
        await deleteTestDoctors(createdDoctorIds);
        await conexionDB.end();
    });

    describe("POST /auth/register", () => {

        test("registers a doctor", async () => {
            const email = `auth.register.${Date.now()}@test.com`;

            const res = await request(app)
                .post("/auth/register")
                .set("X-Requested-With", "XMLHttpRequest")
                .send({ name: "Doctor Register", email, password: TEST_PASSWORD });

            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.insertId).toEqual(expect.any(Number));

            createdDoctorIds.push(res.body.data.insertId);
        });

        test("409 rejects an email that is already registered", async () => {
            const res = await request(app)
                .post("/auth/register")
                .set("X-Requested-With", "XMLHttpRequest")
                .send({ name: "Duplicado", email: doctor.email, password: TEST_PASSWORD });

            expect(res.status).toBe(409);
            expect(res.body).toEqual({ success: false, message: "Doctor already exists" });
        });

        test("400 rejects invalid data with the validation messages", async () => {
            const res = await request(app)
                .post("/auth/register")
                .set("X-Requested-With", "XMLHttpRequest")
                .send({ name: "Sin email valido", email: "no-es-un-email", password: "123" });

            expect(res.status).toBe(400);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toContain("email");
            expect(res.body.message).toContain("password");
        });
    });

    describe("POST /auth/login", () => {

        test("sets an httpOnly session cookie and no token in the body", async () => {
            const res = await request(app)
                .post("/auth/login")
                .set("X-Requested-With", "XMLHttpRequest")
                .send({ email: doctor.email, password: doctor.password });

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data).toEqual({ id: doctor.id, name: expect.any(String), email: doctor.email, role: "doctor" });

            const cookies = res.headers["set-cookie"] as unknown as string[];

            expect(cookieNames(cookies)).toContain(SESSION_COOKIE);
            cookies.forEach((cookie) => expect(cookie).toContain("HttpOnly"));
        });

        test("401 rejects a wrong password", async () => {
            const res = await request(app)
                .post("/auth/login")
                .set("X-Requested-With", "XMLHttpRequest")
                .send({ email: doctor.email, password: "wrongpassword" });

            expect(res.status).toBe(401);
            expect(res.body).toEqual({ success: false, message: "Invalid credentials" });
        });

        test("401 answers the same for an email that does not exist", async () => {
            const res = await request(app)
                .post("/auth/login")
                .set("X-Requested-With", "XMLHttpRequest")
                .send({ email: "noexiste.123@test.com", password: TEST_PASSWORD });

            expect(res.status).toBe(401);
            expect(res.body).toEqual({ success: false, message: "Invalid credentials" });
        });
    });

    describe("protected routes", () => {

        test("401 without a session cookie", async () => {
            const res = await request(app).get("/patients");

            expect(res.status).toBe(401);
            expect(res.body).toEqual({ success: false, message: "Not authenticated" });
        });

        test("401 with an invented session cookie", async () => {
            const res = await request(app)
                .get("/patients")
                .set("Cookie", [`${SESSION_COOKIE}=tokenInventado123`]);

            expect(res.status).toBe(401);
        });

        test("200 with the cookies of a logged in doctor", async () => {
            const res = await doctor.agent.get("/doctor/me");

            expect(res.status).toBe(200);
            expect(res.body.data.email).toBe(doctor.email);
        });
    });

    describe("POST /auth/logout", () => {

        test("revokes the session so the old cookie stops working", async () => {
            const login = await request(app)
                .post("/auth/login")
                .set("X-Requested-With", "XMLHttpRequest")
                .send({ email: doctor.email, password: doctor.password });
            const cookies = login.headers["set-cookie"] as unknown as string[];

            const logout = await request(app)
                .post("/auth/logout")
                .set("X-Requested-With", "XMLHttpRequest")
                .set("Cookie", cookies);
            const after = await request(app).get("/patients").set("Cookie", cookies);

            expect(logout.status).toBe(200);
            expect(after.status).toBe(401);
        });
    });

    describe("password reset", () => {

        const post = (path: string, body: object) =>
            request(app).post(path).set("X-Requested-With", "XMLHttpRequest").send(body);

        test("answers the same for an unknown email", async () => {
            const known = await post("/auth/forgot-password", { email: doctor.email });
            const unknown = await post("/auth/forgot-password", { email: "noexiste.456@test.com" });

            expect(known.status).toBe(200);
            expect(unknown.body).toEqual(known.body);
        });

        test("changes the password once and closes the open sessions", async () => {
            const target = await createTestDoctor(app, "reset");
            createdDoctorIds.push(target.id);

            await post("/auth/forgot-password", { email: target.email });
            const [rows] = await conexionDB.query<any[]>(
                "SELECT identifier FROM auth_verifications WHERE value = ?", [String(target.id)]
            );
            const token = rows[0].identifier.replace("reset-password:", "");

            const reset = await post("/auth/reset-password", { token, password: "newpassword123" });

            expect(reset.status).toBe(200);
            expect((await target.agent.get("/patients")).status).toBe(401);
            expect((await post("/auth/login", { email: target.email, password: "newpassword123" })).status).toBe(200);
            expect((await post("/auth/reset-password", { token, password: "otherpassword" })).status).toBe(400);
        });
    });

    describe("google", () => {

        test("redirects to google with a state cookie", async () => {
            const res = await request(app).get("/auth/google");

            expect(res.status).toBe(302);
            expect(res.headers.location).toContain("accounts.google.com");
            expect(res.headers.location).toContain(encodeURIComponent("/api/auth/callback/google"));
            expect(res.headers["set-cookie"]).toBeDefined();
        });

        test("the library sign up endpoint is not exposed", async () => {
            const res = await request(app)
                .post("/api/auth/sign-up/email")
                .set("X-Requested-With", "XMLHttpRequest")
                .send({ name: "x", email: "x@test.com", password: "123456" });

            expect(res.status).toBe(404);
        });
    });
});
