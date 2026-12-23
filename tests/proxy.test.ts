import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DELETE, GET, POST, PUT } from "@/app/backend/[...path]/route";

afterEach(() => vi.unstubAllGlobals());

const ctx = (...path: string[]) => ({ params: Promise.resolve({ path }) });

describe("proxy /backend", () => {
  it("reenvia GET con la query al backend", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("[]", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const res = await GET(new NextRequest("http://localhost:3000/backend/docentes?page=2"), ctx("docentes"));
    expect(res.status).toBe(200);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe("http://localhost:8080/api/docentes?page=2");
    expect(init.method).toBe("GET");
    expect(init.body).toBeUndefined();
    expect(new Headers(init.headers).has("host")).toBe(false);
  });

  it.each([
    ["POST", POST],
    ["PUT", PUT],
  ])("reenvia el cuerpo en %s", async (method, handler) => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    const req = new NextRequest("http://localhost:3000/backend/docentes/1", {
      method,
      body: JSON.stringify({ nombre: "Ana" }),
      headers: { "Content-Type": "application/json" },
    });
    const res = await handler(req, ctx("docentes", "1"));
    expect(res.status).toBe(201);
    const init = fetchMock.mock.calls[0][1];
    expect(init.method).toBe(method);
    expect(new TextDecoder().decode(init.body)).toBe('{"nombre":"Ana"}');
  });

  it("propaga el estado del backend y quita cabeceras de compresion", async () => {
    const upstream = new Response(null, {
      status: 404,
      headers: { "content-encoding": "gzip", "content-length": "99", "x-test": "1" },
    });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(upstream));
    const res = await DELETE(new NextRequest("http://localhost:3000/backend/docentes/9", { method: "DELETE" }), ctx("docentes", "9"));
    expect(res.status).toBe(404);
    expect(res.headers.has("content-encoding")).toBe(false);
    expect(res.headers.get("x-test")).toBe("1");
  });
});
