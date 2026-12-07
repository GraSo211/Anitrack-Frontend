export async function fetchPeoplePage<T>(kind: "characters" | "staff", id: number, page: number): Promise<T | null> {
    if (!process.env.BACKEND_URL) {
        console.error("BACKEND_URL no está definida");
        return null;
    }
    try {
        const response = await fetch(`${process.env.BACKEND_URL}/api/v1/anime/${id}/${kind}?page=${page}`, {
            method: "GET",
            next: {
                revalidate: 86400, // 1 día
            },
        });

        if (response.status === 404 || response.status === 400) {
            return null;
        }
        if (!response.ok) {
            throw new Error(`Error status: ${response.status}`);
        }

        return (await response.json()) as T;
    } catch (error) {
        console.error(`Fallo de fetch ${kind}:`, error);
        throw error;
    }
}
