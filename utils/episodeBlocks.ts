export const EPISODE_BLOCK_SIZE = 50;

export interface EpisodeBlock {
    start: number;
    end: number;
}

export function episodeBlocks(total: number): EpisodeBlock[] {
    if (total <= 0) return [];
    return Array.from({ length: Math.ceil(total / EPISODE_BLOCK_SIZE) }, (_, i) => ({
        start: i * EPISODE_BLOCK_SIZE + 1,
        end: Math.min((i + 1) * EPISODE_BLOCK_SIZE, total),
    }));
}

export function initialBlockIndex(total: number, numEpisodes: number): number {
    if (total <= 0) return 0;
    const next = Math.min(Math.max(numEpisodes, 0) + 1, total);
    return Math.floor((next - 1) / EPISODE_BLOCK_SIZE);
}
