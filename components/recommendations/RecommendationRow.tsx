import RecommendationCard from "@/components/recommendations/RecommendationCard";
import type { Recommendation } from "@/types/anime/Recommendation";

interface Props {
  items: Recommendation[];
  headingLevel: "h3" | "h4";
}

export default function RecommendationRow({ items, headingLevel }: Props) {
  return (
    <ul className="-m-1 flex snap-x scroll-px-1 gap-3 overflow-x-auto p-1 pb-3">
      {items.map((item) => (
        <li key={item.anime.id} className="grid w-40 shrink-0 snap-start sm:w-48">
          <RecommendationCard {...item} headingLevel={headingLevel} sizes="(max-width: 640px) 160px, 192px" />
        </li>
      ))}
    </ul>
  );
}
