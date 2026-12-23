import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/getCurrentUser";

type RequireUserOptions = {
  redirectTo?: string | null;
};

export const requireUser = async (
  options: RequireUserOptions = {},
  deps: {
    getCurrentUser?: () => Promise<any>;
    redirect?: (url: string) => never;
  } = {}
) => {
  const getUser = deps.getCurrentUser || getCurrentUser;
  const user = await getUser();
  if (!user) {
    if (options.redirectTo === null) {
      return null;
    }
    const redirectFn = deps.redirect || redirect;
    redirectFn(options.redirectTo ?? "/login");
  }
  return user;
};
