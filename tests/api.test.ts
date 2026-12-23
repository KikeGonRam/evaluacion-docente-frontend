import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, api, getErrorMessage } from "@/lib/api";

function mockFetch(response: Response) {
  const fn = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fn);
  return fn;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

afterEach(() => vi.unstubAllGlobals());

describe("api", () => {
  it("lista docentes con GET a /backend/docentes", async () => {
    const fetchMock = mockFetch(json([{ id: 1, nombre: "Ana", materia: "Redes", email: "a@b.c" }]));
    const result = await api.docentes.getAll();
    expect(result).toHaveLength(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/backend/docentes");
    expect(init.cache).toBe("no-store");
    expect(init.headers.Accept).toBe("application/json");
  });

  it("crea con POST y cuerpo JSON", async () => {
    const fetchMock = mockFetch(json({ id: 2 }, 201));
    await api.docentes.create({ nombre: "Luis", materia: "BD", email: "l@u.mx" });
    const [, init] = fetchMock.mock.calls[0];
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({ nombre: "Luis", materia: "BD", email: "l@u.mx" });
  });

  it("actualiza con PUT al id indicado", async () => {
    const fetchMock = mockFetch(json({ id: 3 }));
    await api.estudiantes.update(3, { nombre: "Eva", matricula: "123", email: "e@u.mx" });
    expect(fetchMock.mock.calls[0][0]).toBe("/backend/estudiantes/3");
    expect(fetchMock.mock.calls[0][1].method).toBe("PUT");
  });

  it("borra con DELETE y acepta 204 sin cuerpo", async () => {
    const fetchMock = mockFetch(new Response(null, { status: 204 }));
    await expect(api.cuestionarios.remove(5)).resolves.toBeUndefined();
    expect(fetchMock.mock.calls[0][1].method).toBe("DELETE");
  });

  it("acepta respuestas 200 con cuerpo vacio", async () => {
    mockFetch(new Response("   ", { status: 200 }));
    await expect(api.evaluaciones.remove(1)).resolves.toBeUndefined();
  });

  it("usa el mensaje del backend cuando existe", async () => {
    mockFetch(json({ message: "Email duplicado", details: ["email"] }, 409));
    const error = await api.docentes.create({ nombre: "x", materia: "y", email: "z" }).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(409);
    expect(error.message).toBe("Email duplicado");
    expect(error.details).toEqual(["email"]);
  });

  it.each([
    [400, /inválida/],
    [404, /no existe/],
    [409, /conflicto/],
    [500, /backend falló/],
    [418, /No fue posible/],
  ])("da un mensaje amable para %i sin cuerpo JSON", async (status, pattern) => {
    mockFetch(new Response("no es json", { status }));
    const error = await api.docentes.getAll().catch((e) => e);
    expect(error.message).toMatch(pattern);
  });
});

describe("getErrorMessage", () => {
  it("lee el mensaje de ApiError y de Error", () => {
    expect(getErrorMessage(new ApiError("hola", 400))).toBe("hola");
    expect(getErrorMessage(new Error("fallo"))).toBe("fallo");
  });
  it("tiene un mensaje por defecto", () => {
    expect(getErrorMessage("texto")).toBe("Ocurrió un error inesperado.");
  });
});
