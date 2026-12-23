import assert from "node:assert/strict";
import { test } from "node:test";
import { rateLimitOrThrow } from "../security/rateLimit";

const createMockRedis = () => {
    let store: Record<string, number> = {};
    let ttls: Record<string, number> = {};
    return {
        incr: async (key: string) => {
            store[key] = (store[key] || 0) + 1;
            return store[key];
        },
        expire: async (key: string, secs: number) => {
            ttls[key] = secs;
            return true;
        },
        ttl: async (key: string) => {
            return ttls[key] ?? -1;
        },
        _reset: () => {
            store = {};
            ttls = {};
        }
    };
};

test("rateLimitOrThrow passes within limit", async () => {
    const redis = createMockRedis();
    await rateLimitOrThrow({ key: "test", limit: 5, windowSeconds: 60, redis: redis as any });
    // Should not throw
});

test("rateLimitOrThrow sets expiry on first hit", async () => {
    const redis = createMockRedis();
    await rateLimitOrThrow({ key: "test", limit: 5, windowSeconds: 60, redis: redis as any });
    const ttl = await redis.ttl("test");
    assert.equal(ttl, 60);
});

test("rateLimitOrThrow throws when limit exceeded", async () => {
    const redis = createMockRedis();
    // Use up limit
    for (let i = 0; i < 5; i++) {
        await rateLimitOrThrow({ key: "test", limit: 5, windowSeconds: 60, redis: redis as any });
    }

    // Next one should throw
    await assert.rejects(
        rateLimitOrThrow({ key: "test", limit: 5, windowSeconds: 60, redis: redis as any }),
        (err: any) => {
            assert.equal(err.code, "RATE_LIMITED");
            assert.equal(err.status, 429);
            return true;
        }
    );
});
