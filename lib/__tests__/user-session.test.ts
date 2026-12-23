import assert from "node:assert/strict";
import { test } from "node:test";
import { getOrCreateUserId } from "../user-session";

test("getOrCreateUserId returns existing user id from cookie", async () => {
    const req = {
        cookies: {
            get: (name: string) => name === "uid" ? { value: "existing-uid" } : undefined
        }
    };

    // Mock prisma to avoid failure return
    const mockDb = {
        user: { upsert: async () => ({ id: "existing-uid" }) }
    };

    // Pass mock cookies and prisma
    const mockResCookies = { set: () => { } };
    // @ts-ignore
    const userId = await getOrCreateUserId(req as any, mockResCookies, { prisma: mockDb });
    assert.equal(userId, "existing-uid");
});

test("getOrCreateUserId generates new user id and sets cookie", async () => {
    const req = {
        cookies: {
            get: () => undefined
        }
    };

    let cookieSet = false;
    const mockResCookies = {
        set: (name: string, val: string) => {
            if (name === "uid") cookieSet = true;
        }
    };

    const mockDb = {
        user: { upsert: async () => ({ id: "new-id" }) }
    };

    // @ts-ignore
    const userId = await getOrCreateUserId(req as any, mockResCookies, { prisma: mockDb });

    assert.ok(userId);
    assert.ok(cookieSet);
});
