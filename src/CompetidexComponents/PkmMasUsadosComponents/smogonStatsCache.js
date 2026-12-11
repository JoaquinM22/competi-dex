//** src\CompetidexComponents\PkmMasUsadosComponents\smogonStatsCache.js

import { SMOGON_STATS } from "../../config/endpoints";
import {
    getSmogonStatsFormatsMeta,
    SMOGON_POKEMON_PATCH
} from "../../utils/competidexMeta";

const SMOGON_STATS_INDEX_CACHE_KEY = "competidex:smogon:stats:index:v1";
const SMOGON_STATS_INDEX_CACHED_AT_KEY = "competidex:smogon:stats:indexAt:v1";
const SMOGON_SELECTED_FORMAT_CACHE_KEY = "competidex:smogon:selected-format:v1";
const SMOGON_HAS_APPLIED_CACHE_KEY = "competidex:smogon:has-applied:v1";

let smogonFormatsPromise = null;
const smogonPokemonPromises = new Map();
const smogonPokemonMemoryCache = new Map();

function normalizePokemonLookupValue(value)
{
    return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[♀]/g, "-female")
        .replace(/[♂]/g, "-male")
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function enrichSmogonPokemonData(pokemonData, pokemonMap)
{
    const map = pokemonMap && typeof pokemonMap === "object" ? pokemonMap : {};
    const lookup = new Map();
    const patchMap = SMOGON_POKEMON_PATCH && typeof SMOGON_POKEMON_PATCH === "object"
        ? SMOGON_POKEMON_PATCH
        : {};

    Object.entries(map).forEach(([apiKey, entry]) =>
    {
        const safeEntry = entry && typeof entry === "object" ? entry : {};
        const apiKeyPokeAPI = normalizePokemonLookupValue(apiKey);
        if(apiKeyPokeAPI)
        {
            lookup.set(normalizePokemonLookupValue(apiKeyPokeAPI), {
                apiKeyPokeAPI,
                entry: safeEntry
            });
        }
    });

    const enrichedEntries = Object.entries(pokemonData || {}).map(([smogonName, stats]) =>
    {
        const normalizedSmogonName = normalizePokemonLookupValue(smogonName);
        const patch = patchMap[smogonName] || {};
        const isFakemon = patch.isFakemon === true;
        const patchedApiKey = typeof patch.apiKeyPokeAPI === "string"
            ? patch.apiKeyPokeAPI
            : null;
        const lookupKey = patchedApiKey
            ? normalizePokemonLookupValue(patchedApiKey)
            : normalizedSmogonName;
        const match = isFakemon ? null : lookup.get(lookupKey);
        const entry = match?.entry || {};
        const mapId = Number(entry.id);
        const patchedId = Number(patch.idPokeAPI);
        const idPokeAPI = Number.isFinite(patchedId) && patchedId > 0
            ? patchedId
            : mapId;
        const hasValidMapEntry = !!match
            && Number.isFinite(idPokeAPI)
            && idPokeAPI > 0;
        const mapTypes = Array.isArray(entry.types) ? entry.types.slice() : [];
        const mapGeneration = String(entry.generation || "").trim() || null;
        const mapDisplay = String(entry.display || smogonName);
        const hasPatchedTypes = Array.isArray(patch.typesPkm);
        const hasPatchedGeneration = Object.prototype.hasOwnProperty.call(patch, "generationPkm");
        const hasPatchedDisplay = Object.prototype.hasOwnProperty.call(patch, "displayES");

        return [smogonName, {
            ...(stats || {}),
            apiKeyPokeAPI: hasValidMapEntry ? match.apiKeyPokeAPI : null,
            idPokeAPI: isFakemon
                ? (Number.isFinite(patchedId) && patchedId > 0 ? patchedId : null)
                : (hasValidMapEntry ? idPokeAPI : null),
            typesPkm: isFakemon
                ? (hasPatchedTypes ? patch.typesPkm.slice() : [])
                : (hasPatchedTypes ? patch.typesPkm.slice() : mapTypes),
            generationPkm: isFakemon
                ? (hasPatchedGeneration ? patch.generationPkm : null)
                : (hasPatchedGeneration ? patch.generationPkm : mapGeneration),
            displayES: isFakemon
                ? (hasPatchedDisplay ? patch.displayES : smogonName)
                : (hasPatchedDisplay ? patch.displayES : mapDisplay),
            ...(isFakemon
                ? {
                    isFakemon: true,
                    ...(Object.prototype.hasOwnProperty.call(patch, "spritePath")
                        ? { spritePath: patch.spritePath }
                        : {})
                }
                : {})
        }];
    });

    enrichedEntries.sort(([, a], [, b]) =>
        (Number(b.usage?.real) || 0) - (Number(a.usage?.real) || 0)
    );

    const enriched = Object.fromEntries(
        enrichedEntries.map(([smogonName, pokemon], index) => [
            smogonName,
            {
                ...pokemon,
                ranking: index + 1
            }
        ])
    );

    return enriched;
}

export function getCachedSmogonSelectedFormatKey()
{
    return window.sessionStorage.getItem(SMOGON_SELECTED_FORMAT_CACHE_KEY) || "";
}

export function setCachedSmogonSelectedFormatKey(formatKey)
{
    if(formatKey)
    {
        window.sessionStorage.setItem(
            SMOGON_SELECTED_FORMAT_CACHE_KEY,
            String(formatKey)
        );
    }
}

export function getCachedSmogonHasAppliedFormat()
{
    return window.sessionStorage.getItem(SMOGON_HAS_APPLIED_CACHE_KEY) === "true";
}

export function setCachedSmogonHasAppliedFormat()
{
    window.sessionStorage.setItem(SMOGON_HAS_APPLIED_CACHE_KEY, "true");
}

export async function getCachedSmogonPokemonData(fileName, pokemonMap = {})
{
    if(smogonPokemonMemoryCache.has(fileName))
    {
        const cachedPokemonData = smogonPokemonMemoryCache.get(fileName);
        const pokemon = enrichSmogonPokemonData(cachedPokemonData, pokemonMap);
        smogonPokemonMemoryCache.set(fileName, pokemon);

        return pokemon;
    }

    if(smogonPokemonPromises.has(fileName))
    {
        return smogonPokemonPromises.get(fileName);
    }

    const pokemonPromise = fetch(SMOGON_STATS.byFile(fileName))
        .then((response) =>
        {
            if(!response.ok)
            {
                throw new Error(`No se pudieron obtener las estadísticas de ${fileName}`);
            }

            return response.json();
        })
        .then((statsData) =>
        {
            const pokemon = enrichSmogonPokemonData(statsData?.pokemon || {}, pokemonMap);

            smogonPokemonMemoryCache.set(fileName, pokemon);
            return pokemon;
        })
        .finally(() =>
        {
            smogonPokemonPromises.delete(fileName);
        });

    smogonPokemonPromises.set(fileName, pokemonPromise);

    return pokemonPromise;
}

async function fetchSmogonStatsIndex()
{
    let cachedIndex = null;
    let cachedAt = 0;

    try
    {
        cachedIndex = window.localStorage.getItem(SMOGON_STATS_INDEX_CACHE_KEY);
        cachedAt = Number(
            window.localStorage.getItem(SMOGON_STATS_INDEX_CACHED_AT_KEY)
        ) || 0;

    }catch(error)
    {
        console.warn("[Smogon] No se pudo leer el índice desde localStorage:", error);
    }

    const now = new Date();
    const isRefreshWindow = now.getDate() <= 2 || (now.getDate() >= 14 && now.getDate() <= 15);

    function hasOneMonthElapsed(timestamp)
    {
        const cachedDate = new Date(timestamp);
        if(Number.isNaN(cachedDate.getTime())) return true;

        const nextMonth = new Date(cachedDate);
        const originalDay = cachedDate.getDate();
        nextMonth.setDate(1);
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        const lastDayOfNextMonth = new Date(
            nextMonth.getFullYear(),
            nextMonth.getMonth() + 1,
            0
        ).getDate();
        nextMonth.setDate(Math.min(originalDay, lastDayOfNextMonth));

        return now >= nextMonth;
    }

    const cacheIsUsable = cachedIndex && cachedAt > 0;
    const cacheIsRecent = cacheIsUsable && !hasOneMonthElapsed(cachedAt);
    const shouldUseCache = cacheIsRecent || (cacheIsUsable && !isRefreshWindow);

    if(shouldUseCache)
    {
        try
        {
            const statsIndex = JSON.parse(cachedIndex);
            return statsIndex;

        }catch(error)
        {
            console.warn("[Smogon] Índice cacheado inválido; se descargará uno nuevo:", error);
        }
    }

    const response = await fetch(SMOGON_STATS.index());

    if(!response.ok)
    {
        throw new Error("No se pudo obtener el índice de estadísticas de Smogon");
    }

    const statsIndex = await response.json();

    try
    {
        window.localStorage.setItem(
            SMOGON_STATS_INDEX_CACHE_KEY,
            JSON.stringify(statsIndex)
        );
        
        window.localStorage.setItem(
            SMOGON_STATS_INDEX_CACHED_AT_KEY,
            String(Date.now())
        );

    }catch(error)
    {
        console.warn("[Smogon] No se pudo guardar el índice en localStorage:", error);
    }

    return statsIndex;
}

export function getCachedSmogonStatsFormatsMeta()
{
    if(!smogonFormatsPromise)
    {
        smogonFormatsPromise = fetchSmogonStatsIndex()
            .then((statsIndex) => getSmogonStatsFormatsMeta(statsIndex))
            .catch((error) =>
            {
                smogonFormatsPromise = null;
                throw error;
            });
    }

    return smogonFormatsPromise;
}
