import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeIp, getClientIp } from "../security/ip";

test("normalizeIp handles IPv6 mapped IPv4", () => {
    assert.equal(normalizeIp("::ffff:127.0.0.1"), "127.0.0.1");
});

test("normalizeIp handles empty strings", () => {
    assert.equal(normalizeIp(" "), "unknown");
    assert.equal(normalizeIp(""), "unknown");
});

test("getClientIp prioritizes cf-connecting-ip", () => {
    const headers = new Map();
    headers.set("cf-connecting-ip", "1.1.1.1");
    headers.set("x-forwarded-for", "2.2.2.2");

    assert.equal(getClientIp(headers as any), "1.1.1.1");
});

test("getClientIp falls back to x-forwarded-for", () => {
    const headers = new Map();
    headers.set("x-forwarded-for", "2.2.2.2, 3.3.3.3");

    assert.equal(getClientIp(headers as any), "2.2.2.2");
});

test("getClientIp falls back to x-real-ip", () => {
    const headers = new Map();
    headers.set("x-real-ip", "3.3.3.3");

    assert.equal(getClientIp(headers as any), "3.3.3.3");
});

test("getClientIp returns unknown if no headers", () => {
    const headers = new Map();
    assert.equal(getClientIp(headers as any), "unknown");
});
