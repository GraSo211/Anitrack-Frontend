import type { Status } from "@/types/anime/Anime";

export const LIST_STATUS_ORDER: Status[] = ["watching", "completed", "on_hold", "dropped", "plan_to_watch"];

export const LIST_STATUS_LABELS: Record<Status, string> = {
  watching: "Viendo",
  completed: "Completado",
  on_hold: "En pausa",
  dropped: "Abandonado",
  plan_to_watch: "Pendiente",
};

export const isListStatus = (value: string | null | undefined): value is Status =>
  !!value && (LIST_STATUS_ORDER as string[]).includes(value);
