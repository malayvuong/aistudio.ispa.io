// import "server-only";

import { cookies } from "next/headers";

import type { Lang } from "@/i18n";

export const getLang = async (
  deps: { cookies?: () => Promise<any> } = {}
): Promise<Lang> => {
  const cookieFn = deps.cookies || cookies;
  const cookieStore = await cookieFn();
  const value = cookieStore.get("lang")?.value;
  return value === "vi" ? "vi" : "en";
};
