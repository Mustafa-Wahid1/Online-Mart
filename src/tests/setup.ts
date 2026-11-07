import { afterAll, afterEach, beforeAll, beforeEach } from "vitest";
import { setupServer } from "msw/node";
import { handlers } from "./handlers";
import { useAuthStore } from "@/stores/auth-store";

export const server = setupServer(...handlers);
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
beforeEach(() => { localStorage.clear(); useAuthStore.setState({ token: null, user: null }); });
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
