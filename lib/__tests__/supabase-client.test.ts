import assert from "node:assert/strict";
import { test } from "node:test";
import { createSupabaseBrowserClient } from "../supabase/client";

test("createSupabaseBrowserClient uses env vars", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.com";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";

    let calledUrl, calledKey;
    const mockFactory = (url: string, key: string) => {
        calledUrl = url;
        calledKey = key;
        return "client";
    };

    const client = createSupabaseBrowserClient({ factory: mockFactory as any });

    assert.equal(client, "client");
    assert.equal(calledUrl, "https://example.com");
    assert.equal(calledKey, "anon-key");
});
