//** src\CompetidexComponents\PkmMasUsadosComponents\TablaValorYPorcentaje\TablaValorYPorcentaje.jsx

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IoMdMale, IoMdFemale } from "react-icons/io";
import { abilityRoute, itemRoute, moveRoute, pokemonRoute } from "../../../utils/competidexRoutes";
import { formatNumberWithDotsAndDecimals, getBaseApiKeyFromMega, getMoveClassIcon, getMoveClassLabelEs, getTypeMeta, slugifyPokemonForUrl, toPokemonDisplayName, ERROR_404_SPRITE_IMG, SMOGON_POKEMON_PATCH } from "../../../utils/competidexMeta";
import { preloadCachedImage } from "../../../utils/competidexImgCache";
import SpriteModal from "../../SharedComponents/SpriteModal/SpriteModal";
import Tipo from "../../SharedComponents/Tipo/Tipo";
import SpriteItem from "../../ItemsComponents/VistaItem/DataItem/SpriteItem/SpriteItem";
import BuscadorCoincidencias from "../../SharedComponents/BuscadorCoincidencias/BuscadorCoincidencias";
import "./TablaValorYPorcentaje.css";

const VALID_TYPES = new Set(["pokemon", "move", "item", "ability", "type"]);

function detectGenderFromName(name)
{
    const value = String(name || "").trim();
    if(value.includes("♂")) return "male";
    if(value.includes("♀")) return "female";

    const normalized = value.toLowerCase();
    if(/-male$/.test(normalized) || /\s+macho$/.test(normalized)) return "male";
    if(/-female$/.test(normalized) || /\s+hembra$/.test(normalized)) return "female";
    return "";
}

function stripGenderFromName(name)
{
    return String(name || "")
        .trim()
        .replace(/[♂♀]/g, "")
        .replace(/-male$/i, "")
        .replace(/-female$/i, "")
        .replace(/\s+macho$/i, "")
        .replace(/\s+hembra$/i, "")
        .replace(/\s{2,}/g, " ")
        .trim();
}

function normalizePkmNameGender(name)
{
    return String(name || "")
        .trim()
        .replace(/♂/g, " Macho")
        .replace(/♀/g, " Hembra")
        .replace(/(^|[\s-])male(?=$|[\s-])/gi, "$1Macho")
        .replace(/(^|[\s-])female(?=$|[\s-])/gi, "$1Hembra")
        .replace(/\s{2,}/g, " ")
        .trim();
}

function normalizeType(type)
{
    const normalized = String(type || "").trim().toLowerCase();
    return VALID_TYPES.has(normalized) ? normalized : "pokemon";
}

function normalizeMap(map)
{
    return map && typeof map === "object" ? map : {};
}

function findMapEntry(map, apiKey)
{
    const normalizedKey = normalizeLookupKey(apiKey);
    if(!normalizedKey) return { apiKey: null, entry: null };

    if(map[normalizedKey]) return { apiKey: normalizedKey, entry: map[normalizedKey] };

    const matchedKey = Object.keys(map).find((key) => normalizeLookupKey(key) === normalizedKey);
    return matchedKey
        ? { apiKey: matchedKey, entry: map[matchedKey] }
        : { apiKey: null, entry: null };
}

function getMapMatchByMode(mode, isFakemon, map, lookupKey)
{
    if(mode === "type" || isFakemon)
    {
        return { apiKey: null, entry: null };
    }

    return findMapEntry(map, lookupKey);
}

function normalizeLookupKey(value)
{
    return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function getDisplayByMode({
    mode,
    rawKey,
    apiKey,
    safeEntry,
    pokemonPatch,
    isNothingItem,
    isNothingMove,
    isNoAbility
})
{
    if(isNothingItem)
    {
        return "Sin Objeto";
    }

    if(isNothingMove)
    {
        return "Sin Movimiento";
    }

    if(isNoAbility)
    {
        return "Sin Habilidad";
    }

    if(mode === "type")
    {
        return String(rawKey);
    }

    if(mode === "pokemon")
    {
        if(Object.prototype.hasOwnProperty.call(pokemonPatch, "displayES"))
        {
            return String(pokemonPatch.displayES);
        }

        return String(safeEntry.display || toPokemonDisplayName(apiKey || rawKey) || rawKey);
    }

    return String(
        safeEntry.display
        || safeEntry.display_es
        || safeEntry.displayES
        || apiKey
        || rawKey
    );
}

function slugifyForRoute(value)
{
    return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function getMoveDamageClass(entry)
{
    const raw = entry?.damage_class;
    return raw && typeof raw === "object" ? raw.name : raw;
}

function normalizeSearchValue(value)
{
    return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

export default function TablaValorYPorcentaje({
    data = {},
    type = "pokemon",
    pokemonMap = {},
    movesMap = {},
    itemsMap = {},
    abilitiesMap = {},
    columnTitles = {}
})
{
    const navigate = useNavigate();
    const [searchText, setSearchText] = useState("");
    const normalizedType = normalizeType(type);

    function getMapByMode(mode)
    {
        switch(mode)
        {
            case "pokemon":
                return normalizeMap(pokemonMap);
            case "move":
                return normalizeMap(movesMap);
            case "item":
                return normalizeMap(itemsMap);
            case "ability":
                return normalizeMap(abilitiesMap);
            default:
                return {};
        }
    }

    const map = getMapByMode(normalizedType);

    const rows = useMemo(() =>
    {
        if(!data || typeof data !== "object" || Array.isArray(data)) return [];

        return Object.entries(data)
            .map(([rawKey, rawPercentage]) =>
            {
                const pokemonPatch = normalizedType === "pokemon"
                    ? (SMOGON_POKEMON_PATCH?.[rawKey] || {})
                    : {};

                const isFakemon = normalizedType === "pokemon"
                    && pokemonPatch.isFakemon === true;

                const patchedApiKey = typeof pokemonPatch.apiKeyPokeAPI === "string"
                    ? pokemonPatch.apiKeyPokeAPI
                    : null;

                const lookupKey = patchedApiKey || rawKey;

                const { apiKey, entry } = getMapMatchByMode(
                    normalizedType,
                    isFakemon,
                    map,
                    lookupKey
                );

                const safeEntry = entry && typeof entry === "object" ? entry : {};

                const isNothingItem = normalizedType === "item" && String(rawKey).trim().toLowerCase() === "nothing";

                const isNothingMove = normalizedType === "move" && String(rawKey).trim().toLowerCase() === "nothing";
                
                const isNoAbility = normalizedType === "ability" && String(rawKey).trim().toLowerCase() === "no ability";
                
                const display = getDisplayByMode({
                    mode: normalizedType,
                    rawKey,
                    apiKey,
                    safeEntry,
                    pokemonPatch,
                    isNothingItem,
                    isNothingMove,
                    isNoAbility
                });
                
                const searchDisplay = normalizedType === "type"
                    ? String(getTypeMeta(rawKey)?.labelEs || rawKey)
                    : display;

                const gender = normalizedType === "pokemon" ? detectGenderFromName(display) : "";
                const baseDisplay = normalizedType === "pokemon" ? stripGenderFromName(display) : display;
                const displayTitle = normalizedType === "pokemon" ? normalizePkmNameGender(display) : display;
                const patchedId = Number(pokemonPatch.idPokeAPI);
                
                const rawId = normalizedType === "pokemon" && Number.isFinite(patchedId) && patchedId > 0
                    ? patchedId
                    : Number(safeEntry.id);
                    
                const resolvedApiKey = isNothingItem ? null : apiKey;

                return {
                    rawKey,
                    apiKey: resolvedApiKey,
                    hasMapEntry: !!entry,
                    display,
                    baseDisplay,
                    displayTitle,
                    gender,
                    searchDisplay,
                    isFakemon,
                    spritePath: isFakemon ? String(pokemonPatch.spritePath || "").trim() : "",
                    id: Number.isFinite(rawId) && rawId > 0 ? rawId : null,
                    percentage: `${formatNumberWithDotsAndDecimals(Number(rawPercentage) * 100)}%`,
                    damageClass: getMoveDamageClass(safeEntry)
                };
            });

    }, [data, map, normalizedType]);

    const filteredRows = useMemo(() =>
    {
        const normalizedSearch = String(searchText || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();

        if(!normalizedSearch) return rows;

        return rows.filter((row) => String(row.searchDisplay || row.display || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .includes(normalizedSearch));
    }, [rows, searchText]);

    useEffect(() =>
    {
        preloadCachedImage(ERROR_404_SPRITE_IMG);

        rows.forEach((row) =>
        {
            const icon = normalizedType === "move" ? getMoveClassIcon(row.damageClass) : "";
            if(icon) preloadCachedImage(icon);
            if(normalizedType === "pokemon" && row.isFakemon && row.spritePath)
            {
                preloadCachedImage(row.spritePath);
            }
        });

    }, [rows, normalizedType]);

    function getRoute(row)
    {
        if(!row.apiKey) return "";

        if(normalizedType === "pokemon")
        {
            const baseApiKey = getBaseApiKeyFromMega(row.apiKey);
            return pokemonRoute(
                slugifyPokemonForUrl(baseApiKey) || slugifyForRoute(baseApiKey)
            );
        }

        const slug = slugifyForRoute(row.apiKey || row.display);
        if(normalizedType === "move") return moveRoute(slug);
        if(normalizedType === "item") return itemRoute(slug);
        return abilityRoute(slug);
    }

    function handleNavigate(row)
    {
        const route = getRoute(row);
        if(route) navigate(route);
    }

    function getNavigationTitle(row, canNavigate)
    {
        if(!canNavigate) return "La navegación no está disponible";

        const entityLabel = normalizedType === "pokemon"
            ? "Pokémon"
            : normalizedType === "item"
                ? "Objeto"
                : normalizedType === "move"
                    ? "Movimiento"
                    : normalizedType === "item"
                        ? "Objeto"
                        : "Habilidad";

        return `Ver datos de ${entityLabel}: ${row.displayTitle || row.display}`;
    }

    function renderHighlightedDisplay(display)
    {
        const text = String(display || "");
        const query = normalizeSearchValue(searchText).trim();

        if(!query) return text;

        let normalizedText = "";
        const normalizedIndexes = [];

        Array.from(text).forEach((character, index) =>
        {
            const normalizedCharacter = normalizeSearchValue(character);
            normalizedText += normalizedCharacter;

            for(let offset = 0; offset < normalizedCharacter.length; offset += 1)
            {
                normalizedIndexes.push(index);
            }
        });

        const matchStart = normalizedText.indexOf(query);
        if(matchStart < 0) return text;

        const matchEnd = matchStart + query.length - 1;
        const originalStart = normalizedIndexes[matchStart];
        const originalEnd = normalizedIndexes[matchEnd];

        if(!Number.isInteger(originalStart) || !Number.isInteger(originalEnd)) return text;

        return (
            <>
                {text.slice(0, originalStart)}
                <span className="tablaValorYPorcentajeComponent-searchMatch">
                    {text.slice(originalStart, originalEnd + 1)}
                </span>
                {text.slice(originalEnd + 1)}
            </>
        );
    }

    function renderPokemonGenderIcon(gender)
    {
        if(gender === "male")
        {
            return <IoMdMale className="tablaValorYPorcentajeComponent-gender male" aria-label="Macho" title="Macho" />;
        }

        if(gender === "female")
        {
            return <IoMdFemale className="tablaValorYPorcentajeComponent-gender female" aria-label="Hembra" title="Hembra" />;
        }

        return null;
    }

    function renderImage(row)
    {
        if(normalizedType === "type")
        {
            return (
                <div className="tablaValorYPorcentajeComponent-typeWrap">
                    <Tipo
                        tipo={row.rawKey}
                        size="normal"
                    />
                </div>
            );
        }

        if(normalizedType === "ability") return null;

        if(normalizedType === "pokemon")
        {
            if(row.isFakemon && row.spritePath)
            {
                return (
                    <SpriteModal
                        isFakemon={true}
                        spritePath={row.spritePath}
                        altText={row.display}
                        thumbSize={80}
                        disableModal={false}
                    />
                );
            }

            return row.id ? (
                <SpriteModal
                    id={row.id}
                    altText={row.display}
                    thumbSize={80}
                    disableModal={false}
                />
            ) : (
                <img
                    className="tablaValorYPorcentajeComponent-fallbackImage-pokemon"
                    src={ERROR_404_SPRITE_IMG}
                    alt="Imagen no disponible"
                />
            );
         
        }

        if(normalizedType === "item")
        {
            return row.apiKey ? (
                <SpriteItem
                    apiName={row.apiKey}
                    thumbSize={52}
                    altText={row.display}
                    disabledModal={false}
                />
            ) : (
                <img
                    className="tablaValorYPorcentajeComponent-fallbackImage-item"
                    src={ERROR_404_SPRITE_IMG}
                    alt="Imagen no disponible"
                />
            );
        }

        const icon = getMoveClassIcon(row.damageClass);
        return icon ? (
            <img
                className="tablaValorYPorcentajeComponent-moveIcon"
                src={icon}
                alt={String(getMoveClassLabelEs(row.damageClass) || "Clase de movimiento")}
                title={String(getMoveClassLabelEs(row.damageClass) || "Clase de movimiento")}
            />
        ) : (
            <img
                className="tablaValorYPorcentajeComponent-fallbackImage-move"
                src={ERROR_404_SPRITE_IMG}
                alt="Imagen no disponible"
            />
        );
    }

    const imageTitle = columnTitles.image || "Foto";
    const nameTitle = columnTitles.name || "Nombre";
    const percentageTitle = columnTitles.percentage || "Porcentaje";
    const searchTitle = normalizedType === "pokemon"
        ? "Buscar Pokémon"
        : normalizedType === "item"
            ? "Buscar Objeto"
            : normalizedType === "move"
                ? "Buscar Movimiento"
                : normalizedType === "ability"
                    ? "Buscar Habilidad"
                    : "Buscar Tipo";

    return (
        <>
            <BuscadorCoincidencias
                title={searchTitle}
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                onClear={() => setSearchText("")}
                matchCount={searchText ? filteredRows.length : 0}
                matchIndex={0}
                onNavigate={() => {}}
                name={`tabla-${normalizedType}-search`}
            />

            <div className="tablaValorYPorcentajeComponent">
                <div className="tablaValorYPorcentajeComponent-scroll">
                    <table className={`tablaValorYPorcentajeComponent-table tablaValorYPorcentajeComponent-table--${normalizedType}`}>
                        
                        {/* Headers */}
                        <thead>
                            <tr>
                                {normalizedType !== "ability" && <th>{imageTitle}</th>}
                                {normalizedType !== "type" && <th>{nameTitle}</th>}
                                <th>{percentageTitle}</th>
                            </tr>
                        </thead>

                        {/* Cuerpo */}
                        <tbody>
                            {filteredRows.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={normalizedType === "ability" || normalizedType === "type" ? 2 : 3}
                                        className="tablaValorYPorcentajeComponent-noData"
                                    >
                                        No hay datos para mostrar
                                    </td>
                                </tr>
                            ) : (
                                filteredRows.map((row) =>
                                {
                                    const canNavigate = !!getRoute(row);

                                    return (
                                        <tr key={`${row.rawKey}-${row.apiKey}`}>
                                            
                                            {/* Foto */}
                                            {normalizedType !== "ability" && normalizedType !== "type" && (
                                                <td className="tablaValorYPorcentajeComponent-imageCell">
                                                    {renderImage(row)}
                                                </td>
                                            )}
                                            
                                            {/* Nombre con Navegación / tipo sin navegación */}
                                            {normalizedType === "type" ? (
                                                <td className="tablaValorYPorcentajeComponent-typeNameCell">
                                                    {renderImage(row)}
                                                </td>
                                            ) : (
                                                <td>
                                                    <button
                                                        type="button"
                                                        className={`tablaValorYPorcentajeComponent-name${canNavigate ? " isNavigable" : ""}`}
                                                        onClick={canNavigate ? () => handleNavigate(row) : undefined}
                                                        disabled={!canNavigate}
                                                        title={getNavigationTitle(row, canNavigate)}
                                                    >
                                                    {normalizedType === "pokemon"
                                                        ? <>
                                                            {renderHighlightedDisplay(row.baseDisplay)}
                                                            {renderPokemonGenderIcon(row.gender)}
                                                        </>
                                                        : renderHighlightedDisplay(row.display)}
                                                    </button>
                                                </td>
                                            )}
                                            
                                            {/* Porcentaje */}
                                            <td className="tablaValorYPorcentajeComponent-percentage">
                                                {row.percentage}
                                            </td>

                                        </tr>
                                    );
                                })
                            )}
                        </tbody>

                    </table>
                </div>
            </div>
        </>
    );

}