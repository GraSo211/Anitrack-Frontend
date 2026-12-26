export const hoursOf = (minutes: number) => Math.round(minutes / 60);

export const plural = (count: number, one: string, many: string) => `${count.toLocaleString("es-AR")} ${count === 1 ? one : many}`;
