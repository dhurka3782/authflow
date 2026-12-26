import { describe, it, expect, afterAll, beforeEach, vi } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/config/db";
import { sendPasswordResetEmail } from "../src/utils/mail";

vi.mock("../src/utils/mail", () => ({ sendPasswordResetEmail: vi.fn(async () => {}) }));

// Needs a disposable test database, like auth.test.ts.
const user = { name: "Reset User", email: "reset.user@example.com", password: "old-password-1" };
const sent = vi.mocked(sendPasswordResetEmail);

const cleanUp = () => prisma.user.deleteMany({ where: { email: user.email } });
const forgot = (email: string) => request(app).post("/api/auth/forgot-password").send({ email });
const reset = (token: string, password: string) =>
  request(app).post("/api/auth/reset-password").send({ token, password });
const login = (password: string) =>
  request(app).post("/api/auth/login").send({ email: user.email, password });
const tokenFromMail = () => sent.mock.calls.at(-1)![1].split("#token=")[1];

beforeEach(async () => {
  await cleanUp();
  sent.mockClear();
});
afterAll(async () => {
  await cleanUp();
  await prisma.$disconnect();
});

describe("password reset", () => {
  it("answers the same for unknown emails and sends nothing", async () => {
    await request(app).post("/api/auth/register").send(user);
    const known = await forgot(user.email);
    const unknown = await forgot("nobody@example.com");
    expect(unknown.status).toBe(known.status);
    expect(unknown.body).toEqual(known.body);
    expect(sent).toHaveBeenCalledTimes(1);
  });

  it("changes the password once and ends old sessions", async () => {
    const registered = await request(app).post("/api/auth/register").send(user);
    const cookie = (registered.headers["set-cookie"] as unknown as string[])[0];
    await forgot(user.email);
    const token = tokenFromMail();

    const stored = await prisma.user.findUnique({ where: { email: user.email } });
    expect(stored!.resetTokenHash).not.toBe(token);

    expect((await reset(token, "new-password-2")).status).toBe(200);
    expect((await reset(token, "other-password-3")).status).toBe(400);
    expect((await login(user.password)).status).toBe(401);
    expect((await login("new-password-2")).status).toBe(200);
    expect((await request(app).get("/api/auth/me").set("Cookie", cookie)).status).toBe(401);
  });

  it("rejects an expired token", async () => {
    await request(app).post("/api/auth/register").send(user);
    await forgot(user.email);
    await prisma.user.update({
      where: { email: user.email },
      data: { resetTokenExpiresAt: new Date(Date.now() - 1000) },
    });
    expect((await reset(tokenFromMail(), "new-password-2")).status).toBe(400);
  });

  it("does not send a second email within a minute", async () => {
    await request(app).post("/api/auth/register").send(user);
    await forgot(user.email);
    await forgot(user.email);
    expect(sent).toHaveBeenCalledTimes(1);
  });
});
