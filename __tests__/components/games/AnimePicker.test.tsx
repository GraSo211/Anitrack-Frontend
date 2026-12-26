import { act, fireEvent, render, screen } from "@testing-library/react";
import AnimePicker from "@/components/games/AnimePicker";

const option = (id: number, title: string) => ({ id, title, english: null, year: 2013 });
const reply = (body: unknown) => ({ ok: true, json: async () => body }) as Response;
const fetchMock = jest.fn();

beforeEach(() => {
  jest.useFakeTimers();
  fetchMock.mockReset();
  global.fetch = fetchMock;
});
afterEach(() => jest.useRealTimers());

const type = async (text: string) => {
  fireEvent.change(screen.getByRole("combobox"), { target: { value: text } });
  await act(async () => { jest.advanceTimersByTime(300); });
};

describe("AnimePicker", () => {
  it("se elige con flechas y Enter", async () => {
    const onChange = jest.fn();
    fetchMock.mockResolvedValue(reply([option(1, "Naruto"), option(2, "Naruto Shippuuden")]));
    render(<AnimePicker label="Anime" value={null} onChange={onChange} />);
    await type("naru");
    const input = screen.getByRole("combobox", { name: "Anime" });
    expect(input).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(screen.getAllByRole("option")[1]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).toHaveBeenLastCalledWith(option(2, "Naruto Shippuuden"));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("Escape cierra la lista sin elegir", async () => {
    const onChange = jest.fn();
    fetchMock.mockResolvedValue(reply([option(1, "Naruto")]));
    render(<AnimePicker label="Anime" value={null} onChange={onChange} />);
    await type("naru");
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Escape" });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalledWith(expect.objectContaining({ id: 1 }));
  });

  it("escribir después de elegir quita la elección", async () => {
    const onChange = jest.fn();
    fetchMock.mockResolvedValue(reply([]));
    render(<AnimePicker label="Anime" value={option(1, "Naruto")} onChange={onChange} />);
    await type("Narut");
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("una respuesta vieja no pisa a la nueva", async () => {
    let old: (r: Response) => void = () => {};
    fetchMock.mockReturnValueOnce(new Promise((r) => { old = r; })).mockResolvedValueOnce(reply([option(2, "Bleach")]));
    render(<AnimePicker label="Anime" value={null} onChange={jest.fn()} />);
    await type("na");
    await type("blea");
    await act(async () => { old(reply([option(1, "Naruto")])); });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByRole("option")).toHaveTextContent("Bleach");
  });
});
