// Verifica los códigos HTTP reales (sin seguir redirecciones) de las rutas de anime.
// Uso: BASE_URL=http://localhost:3000 npm run check:status  (requiere `next start` + backend)
const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";

const cases = [
    ["/anime/a-154587", 200],
    ["/anime/m-52991", 308],
    ["/anime/a-999999999", 404],
];
for (const segment of ["personajes", "staff"]) {
    cases.push(
        [`/anime/a-154587/${segment}`, 200],
        [`/anime/m-52991/${segment}`, 308],
        [`/anime/a-999999999/${segment}`, 404],
        [`/anime/a-154587/${segment}?pagina=999`, 404],
    );
}
cases.push(["/anime/a-154587/personajes?pagina=5", 200]);

let failures = 0;
for (const [path, expected] of cases) {
    const res = await fetch(BASE_URL + path, { redirect: "manual" });
    await res.arrayBuffer();
    const ok = res.status === expected;
    if (!ok) failures++;
    console.log(`${ok ? "OK  " : "FAIL"} ${res.status} (esperado ${expected}) ${path}`);
}
console.log(failures ? `\n${failures} ruta(s) con código incorrecto` : "\nTodas las rutas OK");
process.exit(failures ? 1 : 0);
