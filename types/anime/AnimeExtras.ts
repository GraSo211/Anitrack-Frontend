export type AnimeRanking = {
    rank: number;
    type: "RATED" | "POPULAR";
    format: string;
    year: number | null;
    season: string | null;
    allTime: boolean;
};

export type AnimeTag = {
    name: string;
    rank: number;
    category: string | null;
    spoiler: boolean;
};

export type StreamingLink = {
    site: string;
    url: string;
    icon: string | null;
    color: string | null;
    language: string | null;
};

export type VoiceActor = {
    id: number;
    name: string;
    nativeName: string | null;
    image: string | null;
};

export type AnimeCharacter = {
    id: number;
    name: string;
    nativeName: string | null;
    image: string | null;
    role: "MAIN" | "SUPPORTING" | "BACKGROUND";
    voiceActor: VoiceActor | null;
};

export type StaffMember = {
    id: number;
    name: string;
    nativeName: string | null;
    image: string | null;
    roles: string[];
};

export type PageResult<T> = {
    items: T[];
    page: number;
    hasNextPage: boolean;
    total: number | null;
};
