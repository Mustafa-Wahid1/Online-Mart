import { http, HttpResponse } from "msw";

const BASE = "http://localhost:3000/api/v1";
/** Example backend responses. Add the real NestJS endpoints here as they are built. */
export const handlers = [
  http.get(`${BASE}/health`, () => HttpResponse.json({ status: "ok" })),
  http.get(`${BASE}/products/missing`, () => HttpResponse.json({ message: "Product not found" }, { status: 404 })),
];
