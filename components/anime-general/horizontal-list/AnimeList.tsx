import React from "react";
import { AnimeCard as AnimeCardType } from "@/types/anime/Anime";
import AnimeListCarousel from "@/components/anime-general/horizontal-list/AnimeListCarousel";


interface Props{
    category: AnimeCardType[],
    title: string
}
export default function AnimeList({ category, title }: Props) {

    return (
        <section className="flex flex-col w-full min-w-0">
            <AnimeListCarousel animes={category} title={title} />
        </section>
    );
}
