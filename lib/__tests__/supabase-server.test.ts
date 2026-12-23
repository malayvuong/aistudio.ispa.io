import assert from "node:assert/strict";
import { test } from "node:test";
import { createSupabaseServerClient } from "../supabase/server";

test("createSupabaseServerClient initializes with cookies", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.com";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";

    const mockCookieStore = {
        get: (name: string) => name === "foo" ? { value: "bar" } : undefined,
        set: () => { }
    };

    const mockCookies = async () => mockCookieStore;

    let capturedOptions: any;
    const mockFactory = (url: string, key: string, options: any) => {
        capturedOptions = options;
        return "server-client";
    };

    const client = await createSupabaseServerClient({
        cookies: mockCookies as any,
        factory: mockFactory as any
    });

    assert.equal(client, "server-client");
    assert.ok(capturedOptions.cookies);
    assert.equal(capturedOptions.cookies.get("foo"), "bar");
});
