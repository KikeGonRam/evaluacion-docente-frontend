import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CuestionarioForm } from "@/components/forms/cuestionario-form";
import { EstudianteForm } from "@/components/forms/estudiante-form";
import { EvaluacionForm } from "@/components/forms/evaluacion-form";
import { DataTable } from "@/components/ui/table";
import { api } from "@/lib/api";

describe("EstudianteForm", () => {
  it("envia y limpia el formulario al crear", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<EstudianteForm onSubmit={onSubmit} />);
    const [nombre, matricula, email] = screen.getAllByRole("textbox");
    await userEvent.type(nombre, " Eva ");
    await userEvent.type(matricula, "2020123");
    await userEvent.type(email, "eva@utvt.edu.mx");
    await userEvent.click(screen.getByRole("button", { name: /Crear|Registrar|Guardar/ }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ nombre: "Eva", matricula: "2020123", email: "eva@utvt.edu.mx" }));
    await waitFor(() => expect(nombre).toHaveValue(""));
  });

  it("muestra el error del servidor y conserva los datos", async () => {
    render(<EstudianteForm onSubmit={vi.fn().mockRejectedValue(new Error("Matricula repetida"))} />);
    const [nombre, matricula, email] = screen.getAllByRole("textbox");
    await userEvent.type(nombre, "Eva");
    await userEvent.type(matricula, "1");
    await userEvent.type(email, "e@u.mx");
    await userEvent.click(screen.getByRole("button", { name: /Crear|Registrar|Guardar/ }));
    expect(await screen.findByText("Matricula repetida")).toBeInTheDocument();
    expect(nombre).toHaveValue("Eva");
  });
});

describe("CuestionarioForm", () => {
  it("agrega y quita preguntas y envia con 3 o mas", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<CuestionarioForm onSubmit={onSubmit} />);
    await userEvent.type(screen.getByPlaceholderText(/Evaluación de Desempeño/), "Cuestionario 1");
    await userEvent.type(screen.getByPlaceholderText("Escribe la pregunta #1..."), "Puntualidad");
    await userEvent.type(screen.getByPlaceholderText("Escribe la pregunta #2..."), "Claridad");
    await userEvent.click(screen.getByRole("button", { name: /Agregar Pregunta/ }));
    await userEvent.type(screen.getByPlaceholderText("Escribe la pregunta #4..."), "Trato");
    await userEvent.type(screen.getByPlaceholderText("Escribe la pregunta #3..."), "Dominio");
    await userEvent.click(screen.getByRole("button", { name: /Crear|Guardar|Registrar/ }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toEqual({
      titulo: "Cuestionario 1",
      preguntas: ["Puntualidad", "Claridad", "Dominio", "Trato"],
    });
  });

  it("rechaza menos de 3 preguntas", async () => {
    const onSubmit = vi.fn();
    render(<CuestionarioForm onSubmit={onSubmit} />);
    await userEvent.type(screen.getByPlaceholderText(/Evaluación de Desempeño/), "T");
    await userEvent.type(screen.getByPlaceholderText("Escribe la pregunta #1..."), "Solo una");
    await userEvent.click(screen.getByRole("button", { name: /Crear|Guardar|Registrar/ }));
    expect(await screen.findByText("Debes registrar al menos 3 preguntas.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("EvaluacionForm", () => {
  const props = {
    docentes: [{ id: 1, nombre: "Ana", materia: "Redes", email: "a@u.mx" }],
    estudiantes: [{ id: 2, nombre: "Eva", matricula: "1", email: "e@u.mx" }],
    cuestionarios: [{ id: 3, titulo: "Q1", preguntas: ["a", "b", "c"] }],
  };

  it("pide seleccionar estudiante, docente y cuestionario", async () => {
    const onSubmit = vi.fn();
    render(<EvaluacionForm {...props} onSubmit={onSubmit} />);
    await userEvent.click(screen.getAllByRole("button").at(-1)!);
    expect(await screen.findByText("Debes seleccionar estudiante, docente y cuestionario.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("envia la evaluacion con respuestas por defecto de 3", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<EvaluacionForm {...props} onSubmit={onSubmit} />);
    const [estudiante, docente, cuestionario] = screen.getAllByRole("combobox");
    await userEvent.selectOptions(estudiante, "2");
    await userEvent.selectOptions(docente, "1");
    await userEvent.selectOptions(cuestionario, "3");
    await userEvent.type(screen.getByRole("textbox"), "Buen trabajo");
    await userEvent.click(screen.getAllByRole("button").at(-1)!);
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toEqual({
      evaluadorId: 2,
      evaluadoId: 1,
      cuestionarioId: 3,
      respuestas: [3, 3, 3],
      comentarioGeneral: "Buen trabajo",
    });
  });

  it("exige el comentario general", async () => {
    render(<EvaluacionForm {...props} onSubmit={vi.fn()} />);
    const [estudiante, docente, cuestionario] = screen.getAllByRole("combobox");
    await userEvent.selectOptions(estudiante, "2");
    await userEvent.selectOptions(docente, "1");
    await userEvent.selectOptions(cuestionario, "3");
    await userEvent.click(screen.getAllByRole("button").at(-1)!);
    expect(await screen.findByText("El comentario general es obligatorio.")).toBeInTheDocument();
  });
});

describe("DataTable", () => {
  it("pinta encabezados y filas", () => {
    render(
      <DataTable
        columns={[
          { key: "n", header: "Nombre", render: (r: { n: string }) => r.n },
        ]}
        rows={[{ n: "Ana" }, { n: "Luis" }]}
      />,
    );
    expect(screen.getByText("Nombre")).toBeInTheDocument();
    expect(screen.getByText("Luis")).toBeInTheDocument();
  });
});

describe("api: demas recursos", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("llama a los endpoints esperados", async () => {
    const fetchMock = vi.fn().mockImplementation(async () => new Response("[]", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await api.cuestionarios.getAll();
    await api.cuestionarios.create({ titulo: "t", preguntas: ["a", "b", "c"] });
    await api.cuestionarios.update(1, { titulo: "t", preguntas: ["a", "b", "c"] });
    await api.estudiantes.getAll();
    await api.estudiantes.create({ nombre: "n", matricula: "m", email: "e" });
    await api.estudiantes.remove(2);
    await api.docentes.update(3, { nombre: "n", materia: "m", email: "e" });
    await api.docentes.remove(3);
    await api.evaluaciones.getAll();
    await api.evaluaciones.create({ evaluadorId: 1, evaluadoId: 2, cuestionarioId: 3, respuestas: [1, 2, 3], comentarioGeneral: "c" });
    const calls = fetchMock.mock.calls.map(([url, init]) => `${init.method ?? "GET"} ${url}`);
    expect(calls).toEqual([
      "GET /backend/cuestionarios",
      "POST /backend/cuestionarios",
      "PUT /backend/cuestionarios/1",
      "GET /backend/estudiantes",
      "POST /backend/estudiantes",
      "DELETE /backend/estudiantes/2",
      "PUT /backend/docentes/3",
      "DELETE /backend/docentes/3",
      "GET /backend/evaluaciones",
      "POST /backend/evaluaciones",
    ]);
  });
});
