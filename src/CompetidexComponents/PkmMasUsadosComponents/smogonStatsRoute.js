//** src\CompetidexComponents\PkmMasUsadosComponents\smogonStatsRoute.js

export function buildSmogonFormatKey(generationKey, tierKey)
{
    const generation = String(generationKey || "").trim();
    const tier = String(tierKey || "").trim();

    return generation && tier ? `gen${generation}${tier}.json` : "";
}

export function parseSmogonFormatKeyFromSearch(search)
{
    const params = new URLSearchParams(String(search || ""));
    const generation = params.get("gen");
    const tier = params.get("tier");

    return buildSmogonFormatKey(generation, tier);
}

export function getSmogonFormatSearch(formatKey)
{
    const match = String(formatKey || "").match(/^gen(\d+)(.+)\.json$/i);
    if(!match) return "";

    const params = new URLSearchParams({
        gen: match[1],
        tier: match[2]
    });

    return `?${params.toString()}`;
}