import assert from "node:assert/strict";
import { test } from "node:test";
import { withApiGuard } from "../security/guard";
import { NextRequest, NextResponse } from "next/server";

// Helper to create a request using our mock
const createReq = (init: any = {}) => {
    return new NextRequest("http://localhost", init);
};

const mockPolicy = {
    name: "test:policy",
    methods: ["POST"],
    authRequired: false,
    jsonMethods: ["POST"],
    bodyMaxBytes: 1000
};

test("withApiGuard allows valid request", async () => {
    const req = createReq({
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ foo: "bar" })
    });

    const handler = async (ctx: any) => {
        return NextResponse.json({ success: true });
    };


    const res = await withApiGuard(req, mockPolicy, handler);
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { success: true });
});

test("withApiGuard rejects wrong method", async () => {
    const req = createReq({ method: "GET" });

    const res = await withApiGuard(req, mockPolicy, async () => NextResponse.json({}));
    assert.equal(res.status, 405);
    assert.equal(res.body.code, "METHOD_NOT_ALLOWED");
});

test("withApiGuard rejects missing content-type for JSON methods", async () => {
    const req = createReq({ method: "POST", headers: {} });

    const res = await withApiGuard(req, mockPolicy, async () => NextResponse.json({}));
    assert.equal(res.status, 415);
    assert.equal(res.body.code, "INVALID_CONTENT_TYPE");
});

test("withApiGuard processes dependencies (redis rate limit)", async () => {
    let rateLimitCalled = false;
    const mockRateLimit = async () => {
        rateLimitCalled = true;
    };

    const mockRedis = { get: async () => null }; // not blocked

    const policyWithRateLimit = {
        ...mockPolicy,
        rateLimit: { perIp: { limit: 10, windowSeconds: 60 } }
    };

    const req = createReq({
        method: "POST",
        headers: {
            "content-type": "application/json",
            "x-forwarded-for": "1.2.3.4"
        },
        body: "{}"
    });

    await withApiGuard(req, policyWithRateLimit, async () => NextResponse.json({}), {
        getRedisClient: async () => mockRedis as any,
        rateLimitOrThrow: mockRateLimit
    });

    assert.ok(rateLimitCalled);
});

test("withApiGuard handles auth requirement", async () => {
    const policyAuth = { ...mockPolicy, authRequired: true };
    const req = createReq({
        method: "POST",
        headers: {
            "content-type": "application/json",
            "x-forwarded-for": "1.2.3.4"
        }
    });

    // Case 1: No user
    const res1 = await withApiGuard(req, policyAuth, async () => NextResponse.json({}), {
        requireUser: async () => null
    });
    assert.equal(res1.status, 401);

    // Case 2: User exists
    const mockUser = { id: "u1" };
    const res2 = await withApiGuard(req, policyAuth, async () => NextResponse.json({ ok: true }), {
        requireUser: async () => mockUser,
        ensurePrismaUser: async () => "u1", // returns userId
        getRedisClient: async () => ({ get: async () => null }) as any
    });
    assert.equal(res2.status, 200);
});
