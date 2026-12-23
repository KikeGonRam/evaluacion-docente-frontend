import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useResource } from "@/hooks/use-resource";

describe("useResource", () => {
  it("carga los datos al montar", async () => {
    const loader = vi.fn().mockResolvedValue([1, 2]);
    const { result } = renderHook(() => useResource(loader));
    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.data).toEqual([1, 2]);
    expect(result.current.error).toBeNull();
  });

  it("expone el mensaje cuando falla", async () => {
    const loader = vi.fn().mockRejectedValue(new Error("sin conexion"));
    const { result } = renderHook(() => useResource(loader));
    await waitFor(() => expect(result.current.error).toBe("sin conexion"));
    expect(result.current.isLoading).toBe(false);
  });

  it("usa un mensaje por defecto si el error no es Error", async () => {
    const loader = vi.fn().mockRejectedValue("raro");
    const { result } = renderHook(() => useResource(loader));
    await waitFor(() => expect(result.current.error).toBe("Ocurrió un error inesperado."));
  });

  it("recarga bajo demanda y limpia el error", async () => {
    const loader = vi.fn().mockRejectedValueOnce(new Error("x")).mockResolvedValue("ok");
    const { result } = renderHook(() => useResource(loader));
    await waitFor(() => expect(result.current.error).toBe("x"));
    await act(async () => {
      await result.current.reload();
    });
    await waitFor(() => expect(result.current.data).toBe("ok"));
    expect(result.current.error).toBeNull();
    expect(loader).toHaveBeenCalledTimes(2);
  });
});
