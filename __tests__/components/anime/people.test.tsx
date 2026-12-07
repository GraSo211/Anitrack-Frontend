import { render, screen } from "@testing-library/react";
import CharacterCard from "@/components/anime/people/CharacterCard";
import StaffCard from "@/components/anime/people/StaffCard";
import CharactersPreview from "@/components/anime/people/CharactersPreview";
import StaffPreview from "@/components/anime/people/StaffPreview";
import type { AnimeCharacter, StaffMember, PageResult } from "@/types/anime/AnimeExtras";

const frieren: AnimeCharacter = {
    id: 1,
    name: "Frieren",
    nativeName: null,
    image: "https://s4.anilist.co/file/frieren.png",
    role: "MAIN",
    voiceActor: { id: 10, name: "Atsumi Tanezaki", nativeName: null, image: "https://s4.anilist.co/file/va.png" },
};
const stark: AnimeCharacter = { ...frieren, id: 2, name: "Stark", role: "SUPPORTING", voiceActor: null };
const staff: StaffMember = {
    id: 5,
    name: "Keiichiro Saito",
    nativeName: null,
    image: null,
    roles: ["Director", "Storyboard (ep 1)"],
};

const page = <T,>(items: T[], hasNextPage: boolean): PageResult<T> => ({ items, page: 1, hasNextPage, total: 500 });

describe("people", () => {
    it("CharacterCard muestra personaje y seiyuu", () => {
        render(<CharacterCard character={frieren} />);
        expect(screen.getByText("Frieren")).toBeInTheDocument();
        expect(screen.getByText("Atsumi Tanezaki")).toBeInTheDocument();
    });

    it("CharacterCard sin seiyuu muestra solo el personaje", () => {
        render(<CharacterCard character={stark} />);
        expect(screen.getByText("Stark")).toBeInTheDocument();
        expect(screen.getAllByRole("presentation")).toHaveLength(1);
        expect(screen.queryByText("Atsumi Tanezaki")).not.toBeInTheDocument();
    });

    it("StaffCard pone el nombre en title y las imágenes son decorativas", () => {
        render(<StaffCard member={{ ...staff, image: "https://s4.anilist.co/file/s.png" }} />);
        expect(screen.getByText("Keiichiro Saito")).toHaveAttribute("title", "Keiichiro Saito");
        expect(screen.queryByRole("img")).toBeNull();
    });

    it("CharacterCard con showRole traduce el rol", () => {
        render(<CharacterCard character={frieren} showRole />);
        expect(screen.getByText("Principal")).toBeInTheDocument();
    });

    it("CharacterCard pone el nombre completo en title y permite dos líneas", () => {
        render(<CharacterCard character={frieren} />);
        const name = screen.getByText("Frieren");
        expect(name).toHaveAttribute("title", "Frieren");
        expect(name.className).toContain("line-clamp-2");
        expect(name.className).not.toContain("break-words");
        expect(screen.getByText("Atsumi Tanezaki")).toHaveAttribute("title", "Atsumi Tanezaki");
    });

    it("CharactersPreview limita la grilla a 2 columnas", () => {
        const { container } = render(<CharactersPreview animeId={1} characters={page([frieren], false)} />);
        const grid = container.querySelector(".grid")!;
        expect(grid.className).toContain("sm:grid-cols-2");
        expect(grid.className).not.toContain("xl:grid-cols-3");
    });

    it("StaffCard une los roles", () => {
        render(<StaffCard member={staff} />);
        expect(screen.getByText("Director, Storyboard (ep 1)")).toBeInTheDocument();
    });

    it("CharactersPreview enlaza a /personajes solo si hay más", () => {
        const { rerender } = render(<CharactersPreview animeId={154587} characters={page([frieren], true)} />);
        expect(screen.getByRole("heading", { name: "Personajes" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Ver todos/ })).toHaveAttribute("href", "/anime/a-154587/personajes");
        rerender(<CharactersPreview animeId={154587} characters={page([frieren], false)} />);
        expect(screen.queryByRole("link")).not.toBeInTheDocument();
    });

    it("StaffPreview enlaza a /staff solo si hay más", () => {
        const { rerender } = render(<StaffPreview animeId={154587} staff={page([staff], true)} />);
        expect(screen.getByRole("heading", { name: "Staff" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Ver todos/ })).toHaveAttribute("href", "/anime/a-154587/staff");
        rerender(<StaffPreview animeId={154587} staff={page([staff], false)} />);
        expect(screen.queryByRole("link")).not.toBeInTheDocument();
    });

    it("los adelantos no renderizan nada sin items", () => {
        const { container } = render(
            <>
                <CharactersPreview animeId={1} characters={page<AnimeCharacter>([], false)} />
                <CharactersPreview animeId={1} characters={null} />
                <StaffPreview animeId={1} staff={undefined} />
                <StaffPreview animeId={1} staff={page<StaffMember>([], true)} />
            </>
        );
        expect(container).toBeEmptyDOMElement();
    });
});
