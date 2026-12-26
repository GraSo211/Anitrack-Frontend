import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MaterialReview from "@/components/administrador/games/MaterialReview";
import { getMaterials } from "@/actions/admin/games/getMaterials";
import { setMaterialStatus } from "@/actions/admin/games/setMaterialStatus";

jest.mock("@/actions/admin/games/getMaterials", () => ({ getMaterials: jest.fn() }));
jest.mock("@/actions/admin/games/setMaterialStatus", () => ({ setMaterialStatus: jest.fn() }));
const list = getMaterials as jest.Mock;
const save = setMaterialStatus as jest.Mock;

const material = (id: string, title: string) => ({
  id, status: "PENDING", difficulty: "EASY", lastUsedOn: null,
  anime: { id: 1, title, english: null, year: 2020 }, preview: { label: null, images: ["a", "b"], audio: null },
});

beforeEach(() => {
  list.mockReset().mockResolvedValue({ total: 2, items: [material("m1", "Uno"), material("m2", "Dos")] });
  save.mockReset().mockResolvedValue({ ok: true });
});

describe("MaterialReview", () => {
  it("aprobar pasa a la siguiente", async () => {
    render(<MaterialReview game="escena" />);
    expect(await screen.findByText("Uno")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Aprobar/ }));
    expect(save).toHaveBeenCalledWith("m1", "APPROVED");
    expect(await screen.findByText("Dos")).toBeInTheDocument();
    expect(screen.queryByText("Uno")).not.toBeInTheDocument();
  });

  it("si falla, la tarjeta vuelve con un mensaje", async () => {
    save.mockResolvedValue({ ok: false });
    render(<MaterialReview game="escena" />);
    await screen.findByText("Uno");
    await userEvent.click(screen.getByRole("button", { name: /Descartar/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/No se pudo guardar/);
    expect(screen.getByText("Uno")).toBeInTheDocument();
  });

  it("los atajos A y D funcionan salvo al escribir en un campo", async () => {
    render(<><input aria-label="otro" /><MaterialReview game="escena" /></>);
    await screen.findByText("Uno");
    fireEvent.keyDown(screen.getByLabelText("otro"), { key: "a" });
    fireEvent.keyDown(document.body, { key: "a", ctrlKey: true });
    expect(save).not.toHaveBeenCalled();
    fireEvent.keyDown(document.body, { key: "a" });
    await waitFor(() => expect(save).toHaveBeenCalledWith("m1", "APPROVED"));
    await screen.findByText("Dos");
    fireEvent.keyDown(document.body, { key: "d" });
    await waitFor(() => expect(save).toHaveBeenCalledWith("m2", "DISCARDED"));
  });

  it("dice cuando no queda nada por revisar", async () => {
    list.mockResolvedValue({ total: 0, items: [] });
    render(<MaterialReview game="escena" />);
    expect(await screen.findByText("No hay material pendiente")).toBeInTheDocument();
  });
});
