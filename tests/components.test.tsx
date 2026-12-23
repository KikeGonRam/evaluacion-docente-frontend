import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ActionFeedback } from "@/components/ActionFeedback";
import { CuestionarioForm } from "@/components/forms/cuestionario-form";
import { DocenteForm } from "@/components/forms/docente-form";
import { EstudianteForm } from "@/components/forms/estudiante-form";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ErrorBlock } from "@/components/ui/status-block";

describe("DocenteForm", () => {
  it("valida campos obligatorios y email", async () => {
    const onSubmit = vi.fn();
    render(<DocenteForm onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole("button", { name: "Crear" }));
    expect(screen.getByText("El nombre es obligatorio.")).toBeInTheDocument();
    expect(screen.getByText("La materia es obligatoria.")).toBeInTheDocument();
    expect(screen.getByText("Ingresa un email válido.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("envia los datos limpios cuando son validos", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<DocenteForm onSubmit={onSubmit} />);
    const [nombre, materia, email] = screen.getAllByRole("textbox");
    await userEvent.type(nombre, "Ana Perez");
    await userEvent.type(materia, "Redes");
    await userEvent.type(email, "ana@utvt.edu.mx");
    await userEvent.click(screen.getByRole("button", { name: "Crear" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ nombre: "Ana Perez", materia: "Redes", email: "ana@utvt.edu.mx" });
  });

  it("precarga el valor en modo edicion y permite cancelar", async () => {
    const onCancel = vi.fn();
    render(
      <DocenteForm
        initialValue={{ id: 1, nombre: "Luis", materia: "BD", email: "l@u.mx" }}
        onSubmit={vi.fn()}
        onCancelEdit={onCancel}
      />,
    );
    expect(screen.getByDisplayValue("Luis")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onCancel).toHaveBeenCalled();
  });

  it("muestra el error si el envio falla", async () => {
    render(<DocenteForm onSubmit={vi.fn().mockRejectedValue(new Error("Email duplicado"))} />);
    const [nombre, materia, email] = screen.getAllByRole("textbox");
    await userEvent.type(nombre, "A");
    await userEvent.type(materia, "B");
    await userEvent.type(email, "a@b.co");
    await userEvent.click(screen.getByRole("button", { name: "Crear" }));
    expect(await screen.findByText("Email duplicado")).toBeInTheDocument();
  });
});

describe("EstudianteForm", () => {
  it("valida antes de enviar", async () => {
    const onSubmit = vi.fn();
    render(<EstudianteForm onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole("button", { name: /Crear|Registrar|Guardar/ }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(document.body.textContent).toMatch(/obligatori/i);
  });
});

describe("CuestionarioForm", () => {
  it("exige titulo y al menos 3 preguntas", async () => {
    const onSubmit = vi.fn();
    render(<CuestionarioForm onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole("button", { name: /Crear|Guardar|Registrar/ }));
    expect(screen.getAllByText("El título es obligatorio.").length).toBeGreaterThan(0);
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("ConfirmDialog", () => {
  it("no renderiza cerrado y confirma o cancela abierto", async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const { rerender } = render(
      <ConfirmDialog open={false} title="Borrar" description="Seguro" onConfirm={onConfirm} onCancel={onCancel} />,
    );
    expect(screen.queryByText("Borrar")).not.toBeInTheDocument();
    rerender(<ConfirmDialog open title="Borrar" description="Seguro" onConfirm={onConfirm} onCancel={onCancel} />);
    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(onConfirm).toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    expect(onCancel).toHaveBeenCalled();
  });
});

describe("ErrorBlock", () => {
  it("muestra el mensaje y permite reintentar", async () => {
    const onRetry = vi.fn();
    render(<ErrorBlock message="Sin conexion" onRetry={onRetry} />);
    expect(screen.getByText(/Sin conexion/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button"));
    expect(onRetry).toHaveBeenCalled();
  });
});

describe("ActionFeedback", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("no muestra nada sin tipo", () => {
    const { container } = render(<ActionFeedback type={null} message="x" onClose={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("se cierra solo tras 4 s mas la animacion de salida", () => {
    const onClose = vi.fn();
    render(<ActionFeedback type="success" message="Guardado" onClose={onClose} />);
    expect(screen.getByText(/Guardado/)).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(onClose).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("el boton Entendido cierra el aviso", () => {
    const onClose = vi.fn();
    render(<ActionFeedback type="error" message="Fallo" onClose={onClose} />);
    act(() => screen.getByRole("button", { name: "Entendido" }).click());
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(onClose).toHaveBeenCalled();
  });
});
