import assert from "node:assert/strict";
import { test } from "node:test";
import { getCurrentUser } from "../auth/getCurrentUser";
import { requireUser } from "../auth/requireUser";
import { ensurePrismaUser } from "../auth/ensurePrismaUser";

test("getCurrentUser returns user from supabase", async () => {
    const mockUser = { id: "123", email: "test@example.com" };
    const mockSupabase = {
        auth: {
            getUser: async () => ({ data: { user: mockUser }, error: null })
        }
    };
    const mockFactory = async () => mockSupabase;

    // @ts-ignore
    const user = await getCurrentUser({ supabaseFactory: mockFactory });
    assert.deepEqual(user, mockUser);
});

test("getCurrentUser returns null on error", async () => {
    const mockSupabase = {
        auth: {
            getUser: async () => ({ data: { user: null }, error: "error" })
        }
    };
    const mockFactory = async () => mockSupabase;

    // @ts-ignore
    const user = await getCurrentUser({ supabaseFactory: mockFactory });
    assert.equal(user, null);
});

test("requireUser returns user if logged in", async () => {
    const mockUser = { id: "123", email: "test" };
    const mockGetCurrentUser = async () => mockUser;

    // @ts-ignore
    const user = await requireUser({}, { getCurrentUser: mockGetCurrentUser });
    assert.deepEqual(user, mockUser);
});

test("requireUser redirects if not logged in", async () => {
    const mockGetCurrentUser = async () => null;
    let redirectUrl = "";
    const mockRedirect = (url: string) => {
        redirectUrl = url;
    };

    // @ts-ignore
    await requireUser({}, {
        getCurrentUser: mockGetCurrentUser,
        redirect: mockRedirect
    });

    assert.equal(redirectUrl, "/login");
});

test("ensurePrismaUser calls upsert", async () => {
    let upsertCalled = false;
    const mockPrisma = {
        user: {
            upsert: async (args: any) => {
                upsertCalled = true;
                return { id: "db-id" };
            }
        }
    };

    const user = { id: "auth-id", email: "e@mail.com" };
    const result = await ensurePrismaUser(user, { prisma: mockPrisma as any });

    assert.ok(upsertCalled);
    assert.equal(result, "auth-id");
});
