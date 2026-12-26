import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/config/db";

// These tests hit a real (test) database through Prisma. Point
// DATABASE_URL at a disposable test database before running `pnpm test`
// — never run this against production data.

function sessionCookie(res: request.Response): string {
  const cookies = res.headers["set-cookie"] as unknown as string[] | undefined;
  return cookies?.find((c) => c.startsWith("session=")) ?? "";
}

const testUser = {
  name: "Test User",
  email: "test.user@example.com",
  password: "correct-horse-battery-1",
};

afterEach(async () => {
  await prisma.user.deleteMany({ where: { email: testUser.email } });
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("POST /api/auth/register", () => {
  it("registers a new user and returns a token", async () => {
    const res = await request(app).post("/api/auth/register").send(testUser);
    expect(res.status).toBe(201);
    expect(sessionCookie(res)).toMatch(/HttpOnly/);
    expect(res.body.token).toBeUndefined();
    expect(res.body.user.email).toBe(testUser.email);
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it("rejects a duplicate email", async () => {
    await request(app).post("/api/auth/register").send(testUser);
    const res = await request(app).post("/api/auth/register").send(testUser);
    expect(res.status).toBe(409);
  });

  it("rejects an invalid registration (short password)", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...testUser, password: "short" });
    expect(res.status).toBe(400);
  });
});

describe("POST /api/auth/login", () => {
  beforeAll(async () => {
    await request(app).post("/api/auth/register").send(testUser);
  });

  it("logs in with correct credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: testUser.email, password: testUser.password });
    expect(res.status).toBe(200);
    expect(sessionCookie(res)).toMatch(/HttpOnly/);
  });

  it("rejects an invalid password", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: testUser.email, password: "wrong-password" });
    expect(res.status).toBe(401);
  });
});

describe("new password rules", () => {
  const attempt = (password: string) =>
    request(app).post("/api/auth/register").send({ ...testUser, password });

  it("requires letters and numbers", async () => {
    expect((await attempt("onlyletters")).status).toBe(400);
    expect((await attempt("1234567890")).status).toBe(400);
  });

  it("limits the length in bytes", async () => {
    // 27 characters, but 77 bytes.
    expect((await attempt("a1" + "த".repeat(25))).status).toBe(400);
  });
});

describe("input handling", () => {
  it("trims and lowercases email and name", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...testUser, name: "  Test User  ", email: "  Test.User@Example.com " });
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe(testUser.email);
    expect(res.body.user.name).toBe(testUser.name);
  });

  it("returns 409, not 500, for simultaneous registrations", async () => {
    const results = await Promise.all(
      [1, 2, 3, 4].map(() => request(app).post("/api/auth/register").send(testUser))
    );
    expect(results.map((r) => r.status).sort()).toEqual([201, 409, 409, 409]);
  });

  it("returns 400 for malformed JSON", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send("{bad");
    expect(res.status).toBe(400);
  });

  it("hides deactivation from a wrong password", async () => {
    await request(app).post("/api/auth/register").send(testUser);
    await prisma.user.update({ where: { email: testUser.email }, data: { isActive: false } });
    const wrong = await request(app)
      .post("/api/auth/login")
      .send({ email: testUser.email, password: "wrong-password" });
    const right = await request(app)
      .post("/api/auth/login")
      .send({ email: testUser.email, password: testUser.password });
    expect(wrong.status).toBe(401);
    expect(right.status).toBe(403);
  });
});

// Keep this block after the other login tests: it uses up the limit.
describe("login rate limit", () => {
  it("blocks after repeated failures", async () => {
    let status = 0;
    for (let i = 0; i < 11; i++) {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: testUser.email, password: "wrong-password" });
      status = res.status;
    }
    expect(status).toBe(429);
  });
});

describe("GET /api/profile", () => {
  it("rejects a request without a token", async () => {
    const res = await request(app).get("/api/profile");
    expect(res.status).toBe(401);
  });

  it("rejects a request with an invalid token", async () => {
    const res = await request(app)
      .get("/api/profile")
      .set("Cookie", "session=not-a-real-token");
    expect(res.status).toBe(401);
  });

  it("returns the profile for a valid token", async () => {
    const registerRes = await request(app).post("/api/auth/register").send(testUser);
    const res = await request(app)
      .get("/api/profile")
      .set("Cookie", sessionCookie(registerRes));

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(testUser.email);
  });
});

describe("sessions", () => {
  const register = async () =>
    sessionCookie(await request(app).post("/api/auth/register").send(testUser));
  const profile = (cookie: string) => request(app).get("/api/profile").set("Cookie", cookie);

  it("rejects a deactivated user's existing token", async () => {
    const cookie = await register();
    await prisma.user.update({ where: { email: testUser.email }, data: { isActive: false } });
    expect((await profile(cookie)).status).toBe(401);
  });

  it("rejects a copied token after logout", async () => {
    const cookie = await register();
    const res = await request(app).post("/api/auth/logout").set("Cookie", cookie);
    expect(res.status).toBe(200);
    expect((await profile(cookie)).status).toBe(401);
  });

  it("refuses state changes from another origin", async () => {
    const cookie = await register();
    const res = await request(app)
      .put("/api/profile")
      .set("Cookie", cookie)
      .set("Origin", "http://evil.example")
      .send({ name: "Changed" });
    expect(res.status).toBe(403);
  });

  it("sends security headers", async () => {
    const res = await request(app).get("/health");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
  });
});

// Keep last: uses up the sign-up limit.
describe("register rate limit", () => {
  it("blocks after too many attempts", async () => {
    let status = 0;
    for (let i = 0; i < 21 && status !== 429; i++) {
      status = (await request(app).post("/api/auth/register").send({})).status;
    }
    expect(status).toBe(429);
  });
});
