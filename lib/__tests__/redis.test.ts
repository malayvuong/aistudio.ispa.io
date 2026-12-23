import assert from "node:assert/strict";
import { test } from "node:test";
import { getRedisUrl, getSocketOptions } from "../redis";

test("getRedisUrl returns URL if set", () => {
    process.env.REDIS_URL = "redis://test";
    assert.equal(getRedisUrl(), "redis://test");
});

test("getRedisUrl throws if not set", () => {
    delete process.env.REDIS_URL;
    assert.throws(() => getRedisUrl(), /REDIS_URL/);
});

test("getSocketOptions configures TLS correctly", () => {
    process.env.REDIS_CONNECT_TIMEOUT_MS = "5000";

    // Normal
    const opts1 = getSocketOptions("redis://localhost");
    assert.equal(opts1.tls, undefined);
    assert.equal(opts1.connectTimeout, 5000);

    // TLS
    const opts2 = getSocketOptions("rediss://localhost");
    assert.equal(opts2.tls, true);

    // TLS Env
    process.env.REDIS_TLS = "true";
    const opts3 = getSocketOptions("redis://localhost");
    assert.equal(opts3.tls, true);
});
