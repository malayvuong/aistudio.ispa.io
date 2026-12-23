import assert from "node:assert/strict";
import { test } from "node:test";
import { checkRateLimit } from "../rate-limit";

// Simple mock for Redis client
const createMockClient = () => {
    const data: Record<string, number> = {};
    const ttls: Record<string, number> = {};

    return {
        incr: async (key: string) => {
            data[key] = (data[key] || 0) + 1;
            return data[key];
        },
        expire: async (key: string, sec: number) => {
            ttls[key] = sec;
            return true;
        },
        ttl: async (key: string) => {
            return ttls[key] || -1;
        }
    };
};

test("checkRateLimit uses injected client", async () => {
    const client = createMockClient();

    const result = await checkRateLimit({
        userId: "u1",
        action: "login",
        limit: 1,
        client
    });

    assert.equal(result.allowed, true);

    const result2 = await checkRateLimit({
        userId: "u1",
        action: "login",
        limit: 1,
        client
    });

    assert.equal(result2.allowed, false);
});

test("checkRateLimit passes if no userId", async () => {
    const result = await checkRateLimit({ userId: "", action: "test" });
    assert.equal(result.allowed, true);
});
