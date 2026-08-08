import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

// Keep the Discord callback reachable even if the hosting platform does not
// expand the catch-all auth route for this nested callback URL.
export const { GET, POST } = toNextJsHandler(auth);
