import assert from "node:assert/strict";
import { test } from "node:test";
import { getUnlockedProviders, setUnlockedProviders } from "../vault/session";

test("setUnlockedProviders stores data in redis", async () => {
    let capturedKey = "";
    let capturedVal = "";
    const mockRedis = {
        set: async (key: string, val: string) => {
            capturedKey = key;
            capturedVal = val;
        }
    };

    await setUnlockedProviders("sid1", { provider: "key" }, 3600, {
        getRedisClient: async () => mockRedis as any
    });

    assert.ok(capturedKey?.includes("sid1"));
    assert.ok(capturedVal?.includes("key"));
});

test("getUnlockedProviders retrieves data from redis", async () => {
    const mockRedis = {
        get: async () => JSON.stringify({ provider: "key" })
    };

    const result = await getUnlockedProviders("sid1", {
        getRedisClient: async () => mockRedis as any
    });

    assert.deepEqual(result, { provider: "key" });
});

test("getUnlockedProviders returns null if empty", async () => {
    const mockRedis = {
        get: async () => null
    };

    const result = await getUnlockedProviders("sid1", {
        getRedisClient: async () => mockRedis as any
    });

    assert.equal(result, null);
});
