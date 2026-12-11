//** src\CompetidexComponents\PkmMasUsadosComponents\TablaCountersPkm\TablaCountersPkm.jsx

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IoMdClose } from "react-icons/io";
import { IoMdMale, IoMdFemale } from "react-icons/io";
import { GrStatusInfo } from "react-icons/gr";
import { pokemonRoute } from "../../../utils/competidexRoutes";
import {
    ERROR_404_SPRITE_IMG,
    formatNumberWithDotsAndDecimals,
    getBaseApiKeyFromMega,
    SMOGON_POKEMON_PATCH,
    slugifyPokemonForUrl,
    toPokemonDisplayName
} from "../../../utils/competidexMeta";
import { preloadCachedImage } from "../../../utils/competidexImgCache";
import SpriteModal from "../../SharedComponents/SpriteModal/SpriteModal";
import BuscadorCoincidencias from "../../SharedComponents/BuscadorCoincidencias/BuscadorCoincidencias";
import "./TablaCountersPkm.css";

function normalizeMap(map)
{
    return map && typeof map === "object" ? map : {};
}

function normalizeKey(value)
{
    return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function findPokemonEntry(pokemonMap, rawName)
{
    const normalizedKey = normalizeKey(rawName);
    if(!normalizedKey) return { apiKey: null, entry: null };

    if(pokemonMap[normalizedKey])
    {
        return { apiKey: normalizedKey, entry: pokemonMap[normalizedKey] };
    }

    const matchedKey = Object.keys(pokemonMap).find((key) =>
        String(key).toLowerCase() === normalizedKey
    );

    return matchedKey
        ? { apiKey: matchedKey, entry: pokemonMap[matchedKey] }
        : { apiKey: null, entry: null };
}

function formatPercentage(value)
{
    return `${formatNumberWithDotsAndDecimals(Number(value) * 100)}%`;
}

function normalizeSearchValue(value)
{
    return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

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

export default function TablaCountersPkm({ counters = {}, pokemonMap = {} })
{
    const navigate = useNavigate();
    const [openInfo, setOpenInfo] = useState(null);
    const [searchText, setSearchText] = useState("");
    const normalizedPokemonMap = normalizeMap(pokemonMap);

    const rows = useMemo(() =>
    {
        if(!counters || typeof counters !== "object" || Array.isArray(counters)) return [];

        return Object.entries(counters)
            .map(([rawName, rawValues]) =>
            {
                const values = Array.isArray(rawValues) ? rawValues : [];

                const pokemonPatch = SMOGON_POKEMON_PATCH?.[rawName] || {};

                const isFakemon = pokemonPatch.isFakemon === true;

                const patchedApiKey = typeof pokemonPatch.apiKeyPokeAPI === "string"
                    ? pokemonPatch.apiKeyPokeAPI
                    : null;

                const { apiKey, entry } = isFakemon
                    ? { apiKey: null, entry: null }
                    : findPokemonEntry(normalizedPokemonMap, patchedApiKey || rawName);

                const safeEntry = entry && typeof entry === "object" ? entry : {};

                const patchedId = Number(pokemonPatch.idPokeAPI);

                const rawId = Number.isFinite(patchedId) && patchedId > 0
                    ? patchedId
                    : Number(safeEntry.id);

                const display = isFakemon
                    ? rawName
                    : Object.prototype.hasOwnProperty.call(pokemonPatch, "displayES")
                        ? String(pokemonPatch.displayES)
                        : String(safeEntry.display || toPokemonDisplayName(apiKey || rawName) || rawName);
                
                const gender = detectGenderFromName(display);

                return {
                    rawName,
                    apiKey,
                    display,
                    baseDisplay: stripGenderFromName(display),
                    displayTitle: normalizePkmNameGender(display),
                    gender,
                    isFakemon,
                    spritePath: isFakemon ? String(pokemonPatch.spritePath || "").trim() : "",
                    id: Number.isFinite(rawId) && rawId > 0 ? rawId : null,
                    weightedEncounters: Number(values[0]),
                    koReceived: Number(values[1]),
                    forcedSwitches: Number(values[2])
                };
            })
            .filter((row) => Number.isFinite(row.weightedEncounters));

    }, [counters, normalizedPokemonMap]);

    const filteredRows = useMemo(() =>
    {
        const normalizedSearch = normalizeSearchValue(searchText).trim();
        if(!normalizedSearch) return rows;

        return rows.filter((row) => normalizeSearchValue(row.display).includes(normalizedSearch));
    }, [rows, searchText]);

    useEffect(() =>
    {
        preloadCachedImage(ERROR_404_SPRITE_IMG);

        rows.forEach((row) =>
        {
            if(row.isFakemon && row.spritePath)
            {
                preloadCachedImage(row.spritePath);
            }
        });
    }, [rows]);

    useEffect(() =>
    {
        if(!openInfo) return undefined;

        const timeoutId = window.setTimeout(() =>
        {
            setOpenInfo(null);
        }, 10000);

        function handleDocumentMouseDown(event)
        {
            if(event.target.closest(".tablaCountersPkmComponent-headerContent")) return;

            setOpenInfo(null);
        }

        document.addEventListener("mousedown", handleDocumentMouseDown);

        return function()
        {
            window.clearTimeout(timeoutId);
            document.removeEventListener("mousedown", handleDocumentMouseDown);
        };

    }, [openInfo]);

    function getRoute(row)
    {
        if(!row.apiKey) return "";

        return pokemonRoute(
            slugifyPokemonForUrl(getBaseApiKeyFromMega(row.apiKey)) || normalizeKey(getBaseApiKeyFromMega(row.apiKey))
        );
    }

    function handleNavigate(row)
    {
        const route = getRoute(row);
        if(route) navigate(route);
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

        const originalStart = normalizedIndexes[matchStart];
        const originalEnd = normalizedIndexes[matchStart + query.length - 1];
        if(!Number.isInteger(originalStart) || !Number.isInteger(originalEnd)) return text;

        return (
            <>
                {text.slice(0, originalStart)}
                <span className="tablaCountersPkmComponent-searchMatch">
                    {text.slice(originalStart, originalEnd + 1)}
                </span>
                {text.slice(originalEnd + 1)}
            </>
        );
    }

    function renderGenderIcon(gender)
    {
        if(gender === "male")
        {
            return <IoMdMale className="tablaCountersPkmComponent-gender male" aria-label="Macho" title="Macho" />;
        }

        if(gender === "female")
        {
            return <IoMdFemale className="tablaCountersPkmComponent-gender female" aria-label="Hembra" title="Hembra" />;
        }

        return null;
    }

    function renderInfoHeader(id, title, description)
    {
        return (
            <div className="tablaCountersPkmComponent-headerContent">
                
                {/* Titulo */}
                <span>{title}</span>
                
                {/* Boton Info */}
                <button
                    type="button"
                    className="tablaCountersPkmComponent-infoButton"
                    onClick={() => setOpenInfo((current) => current === id ? null : id)}
                    aria-label={`Información sobre ${title}`}
                    aria-expanded={openInfo === id}
                >
                    <GrStatusInfo aria-hidden="true" />
                </button>

                {openInfo === id && (
                    <div className="tablaCountersPkmComponent-infoPopup" role="dialog" aria-label={`Información sobre ${title}`}>
                        
                        {/* Boton Cerrar */}
                        <button
                            type="button"
                            className="tablaCountersPkmComponent-infoClose"
                            onClick={() => setOpenInfo(null)}
                            aria-label="Cerrar información"
                            title="Cerrar"
                        >
                            <IoMdClose aria-hidden="true" />
                        </button>

                        {/* Desc */}
                        <p>{description}</p>
                        <div className="tablaCountersPkmComponent-infoProgress" aria-hidden="true" />

                    </div>
                )}
                
            </div>
        );
    }

    return (
        <>
            <BuscadorCoincidencias
                title="Buscar Pokémon"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                onClear={() => setSearchText("")}
                matchCount={searchText ? filteredRows.length : 0}
                matchIndex={0}
                onNavigate={() => {}}
                name="tabla-counters-pokemon-search"
            />

            <div className="tablaCountersPkmComponent">
                <div className="tablaCountersPkmComponent-scroll">
                    
                    {/* Tabla */}
                    <table className="tablaCountersPkmComponent-table">
                        
                        {/* Headers */}
                        <thead>
                            <tr>
                                <th>Foto</th>
                                <th>Pokémon</th>
                                <th>
                                    {renderInfoHeader(
                                        "weightedEncounters",
                                        "Enfrentamientos ponderados",
                                        "Cantidad ponderada de veces que ambos Pokémon se enfrentaron. La ponderación tiene en cuenta el rating de los jugadores y no representa necesariamente un número entero de batallas."
                                    )}
                                </th>
                                <th>
                                    {renderInfoHeader(
                                        "koReceived",
                                        "Proporción de KO recibidos",
                                        "Porcentaje de enfrentamientos en los que el Pokémon counter consiguió un KO contra el Pokémon analizado."
                                    )}
                                </th>
                                <th>
                                    {renderInfoHeader(
                                        "forcedSwitches",
                                        "Proporción de cambios forzados",
                                        "Porcentaje de enfrentamientos en los que el Pokémon counter provocó que el Pokémon analizado tuviera que cambiar."
                                    )}
                                </th>
                            </tr>
                        </thead>

                        {/* Cuerpo */}
                        <tbody>
                            {filteredRows.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="tablaCountersPkmComponent-noData"
                                    >
                                        No hay datos para mostrar
                                    </td>
                                </tr>
                            ) : (
                                filteredRows.map((row) =>
                                {
                                    const route = getRoute(row);
                                    const canNavigate = !!route;

                                    return (
                                        <tr key={`${row.rawName}-${row.apiKey || "unknown"}`}>
                                            <td className="tablaCountersPkmComponent-imageCell">
                                                {row.isFakemon && row.spritePath ? (
                                                    <SpriteModal
                                                        isFakemon={true}
                                                        spritePath={row.spritePath}
                                                        altText={row.display}
                                                        thumbSize={80}
                                                        disableModal={false}
                                                    />
                                                ) : row.id ? (
                                                    <SpriteModal
                                                        id={row.id}
                                                        altText={row.display}
                                                        thumbSize={80}
                                                        disableModal={false}
                                                    />
                                                ) : (
                                                    <img
                                                        src={ERROR_404_SPRITE_IMG}
                                                        alt="Imagen no disponible"
                                                        className="tablaCountersPkmComponent-fallbackImage"
                                                    />
                                                )}
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    className={`tablaCountersPkmComponent-name${canNavigate ? " isNavigable" : ""}`}
                                                    onClick={canNavigate ? () => handleNavigate(row) : undefined}
                                                    disabled={!canNavigate}
                                                    title={canNavigate ? `Ver datos del Pokémon: ${row.displayTitle || row.display}` : "La navegación no está disponible"}
                                                >
                                                    {renderHighlightedDisplay(row.baseDisplay)}
                                                    {renderGenderIcon(row.gender)}
                                                </button>
                                            </td>

                                            <td className="tablaCountersPkmComponent-value">
                                                {formatNumberWithDotsAndDecimals(row.weightedEncounters)}
                                            </td>

                                            <td className="tablaCountersPkmComponent-value">
                                                {Number.isFinite(row.koReceived) ? formatPercentage(row.koReceived) : "-"}
                                            </td>

                                            <td className="tablaCountersPkmComponent-value">
                                                {Number.isFinite(row.forcedSwitches) ? formatPercentage(row.forcedSwitches) : "-"}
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