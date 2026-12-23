import assert from "node:assert/strict";
import { test } from "node:test";
import { getLang } from "../i18n/getLang";

test("getLang returns 'vi' when cookie is set to 'vi'", async () => {
    const mockCookies = async () => ({
        get: (name: string) => name === "lang" ? { value: "vi" } : undefined
    });

    const lang = await getLang({ cookies: mockCookies });
    assert.equal(lang, "vi");
});

test("getLang returns 'en' when cookie is 'en'", async () => {
    const mockCookies = async () => ({
        get: (name: string) => name === "lang" ? { value: "en" } : undefined
    });

    const lang = await getLang({ cookies: mockCookies });
    assert.equal(lang, "en");
});

test("getLang returns 'en' when cookie is missing", async () => {
    const mockCookies = async () => ({
        get: (name: string) => undefined
    });

    const lang = await getLang({ cookies: mockCookies });
    assert.equal(lang, "en");
});
