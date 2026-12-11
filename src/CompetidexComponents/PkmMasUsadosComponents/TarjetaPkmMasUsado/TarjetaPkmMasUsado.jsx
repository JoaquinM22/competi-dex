//** src\CompetidexComponents\PkmMasUsadosComponents\TarjetaPkmMasUsado\TarjetaPkmMasUsado.jsx

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { IoMdMale, IoMdFemale } from "react-icons/io";
import { pokemonRoute } from "../../../utils/competidexRoutes";
import { formatNumberWithDots, formatNumberWithDotsAndDecimals, getBaseApiKeyFromMega } from "../../../utils/competidexMeta";
import SpriteModal from "../../SharedComponents/SpriteModal/SpriteModal";
import Tipo from "../../SharedComponents/Tipo/Tipo";
import ResumenPkmMasUsadoModal from "../ResumenPkmMasUsadoModal/ResumenPkmMasUsadoModal";
import "./TarjetaPkmMasUsado.css";

function detectGenderFromName(name)
{
    const value = String(name || "").trim();

    if(value.indexOf("\u2642") !== -1) return "male";
    if(value.indexOf("\u2640") !== -1) return "female";

    const normalized = value.toLowerCase();
    if(/-male$/.test(normalized) || /\s+macho$/.test(normalized)) return "male";
    if(/-female$/.test(normalized) || /\s+hembra$/.test(normalized)) return "female";

    return "";
}

function normalizePkmNameGender(name)
{
  let s = String(name || "").trim();

  s = s.replace(/\u2642/g, " Macho");
  s = s.replace(/\u2640/g, " Hembra");

  s = s.replace(/(^|[\s-])male(?=$|[\s-])/gi, "$1Macho");
  s = s.replace(/(^|[\s-])female(?=$|[\s-])/gi, "$1Hembra");

  s = s.replace(/\s{2,}/g, " ").trim();

  return s;
}

function stripGenderFromName(name)
{
  let s = String(name || "").trim();
  s = s.replace(/[\u2642\u2640]/g, "").trim();
  s = s.replace(/-male$/i, "").replace(/-female$/i, "");
  s = s.replace(/\s+macho$/i, "").replace(/\s+hembra$/i, "");
  s = s.replace(/\s{2,}/g, " ").trim();
  return s;
}


export default function TarjetaPkmMasUsado({ pokemon = {} })
{
    const navigate = useNavigate();
    const [summaryOpen, setSummaryOpen] = useState(false);
    const rawApiKey = pokemon.apiKeyPokeAPI;
    const normalizedApiKey = typeof rawApiKey === "string"
        ? rawApiKey.trim().toLowerCase()
        : "";
    const hasValidApiKey = Boolean(
        normalizedApiKey &&
        normalizedApiKey !== "null" &&
        normalizedApiKey !== "undefined"
    );
    const apiKey = hasValidApiKey ? normalizedApiKey : "";
    const display = String(pokemon.displayES || pokemon.display || pokemon.name || apiKey || "Pokémon");
    const gender = detectGenderFromName(display);
    const baseDisplay = stripGenderFromName(display); 
    const baseDisplayTitle = normalizePkmNameGender(display);
    
    const id = Number(pokemon.idPokeAPI) || 0;
    const isFakemon = pokemon.isFakemon === true;
    const spritePath = String(pokemon.spritePath || "").trim();
    const ranking = Number(pokemon.ranking);
    const usage = Number(pokemon.usage?.real || 0) * 100;
    const types = Array.isArray(pokemon.typesPkm) ? pokemon.typesPkm.filter(Boolean) : [];

    function handleNavigateToPokemon(event)
    {
        event.stopPropagation();

        if(apiKey)
        {
            const baseApiKey = getBaseApiKeyFromMega(apiKey);
            navigate(pokemonRoute(encodeURIComponent(baseApiKey)));
        }
    }

    function openSummary()
    {
        setSummaryOpen(true);
    }

    function closeSummary()
    {
        setSummaryOpen(false);
    }

    return (
        <article
            className="tarjetaPkmMasUsadoComponent-card"
            title={`Abrir resumen de ${baseDisplayTitle}`}
            role="button"
            tabIndex={0}
            onClick={openSummary}
            onKeyDown={(event) =>
            {
                if(event.key === "Enter" || event.key === " ")
                {
                    event.preventDefault();
                    openSummary();
                }
            }}
        >
 
            {/* Bloque Superior */}
            <div className="tarjetaPkmMasUsadoComponent-main">

                {/* Posicion de Uso */}
                {Number.isFinite(ranking) && ranking > 0 ? (
                    <div className="tarjetaPkmMasUsadoComponent-rankingWrapper">
                        <span
                            className="tarjetaPkmMasUsadoComponent-ranking"
                            aria-label={`Posición en el ranking: #${ranking}`}
                            title={`Posición en el ranking: #${ranking}`}
                        >
                            #{ranking}
                        </span>
                    </div>
                ) : null}
                
                {/* Sprite del Pokémon */}
                <div className="tarjetaPkmMasUsadoComponent-sprite">
                    {!isFakemon ? (
                        <SpriteModal
                            id={id || undefined}
                            altText={display}
                            thumbSize={140}
                            disableModal={true}
                            backgrounColorSpriteContainer="#323741"
                        />
                    ) : (
                        <SpriteModal
                            isFakemon={true}
                            spritePath={spritePath}
                            altText={display}
                            thumbSize={140}
                            disableModal={true}
                            backgrounColorSpriteContainer="#323741"
                        />
                    )}
                </div>

                {/* Porcentaje de Uso (Real) del Pokémon */}
                <div className="tarjetaPkmMasUsadoComponent-usage">
                    <span className="tarjetaPkmMasUsadoComponent-usageLabel">Uso Real:</span>
                    <strong>{formatNumberWithDotsAndDecimals(usage)}%</strong>
                </div>

            </div>

            {/* Bloque Inferior */}
            <div className="tarjetaPkmMasUsadoComponent-info">
                
                {/* Fila de Nombre */}
                <div className="tarjetaPkmMasUsadoComponent-nameRow">
                    
                    {/* Id del Pokémon */}
                    <span className="tarjetaPkmMasUsadoComponent-id">{id ? `#${formatNumberWithDots(id)}` : "#-"}</span>
                    
                    {/* Nombre del Pokémon */}
                    <span
                        className={`tarjetaPkmMasUsadoComponent-name${hasValidApiKey ? " tarjetaPkmMasUsadoComponent-nameClickable" : " tarjetaPkmMasUsadoComponent-nameUnavailable"}`}
                        role={hasValidApiKey ? "button" : undefined}
                        tabIndex={hasValidApiKey ? 0 : undefined}
                        title={hasValidApiKey ? `Ver datos de Pokémon: ${baseDisplayTitle}` : undefined}
                        onClick={hasValidApiKey ? handleNavigateToPokemon : undefined}
                        onKeyDown={hasValidApiKey ? (event) =>
                        {
                            if(event.key === "Enter" || event.key === " ")
                            {
                                event.preventDefault();
                                handleNavigateToPokemon(event);
                            }
                        } : undefined}
                    >
                        
                        {baseDisplay}
                        
                        {gender === "male" ? (
                            <IoMdMale
                                className="tarjetaPkmMasUsadoComponent-genderForma tarjetaPkmMasUsadoComponent-maleForma"
                                aria-label="Macho"
                                title="Macho"
                            />
                        ) : null}
                        
                        {gender === "female" ? (
                            <IoMdFemale
                                className="tarjetaPkmMasUsadoComponent-genderForma tarjetaPkmMasUsadoComponent-femaleForma"
                                aria-label="Hembra"
                                title="Hembra"
                            />
                        ) : null}

                    </span>

                </div>

                {/* Tipos del Pokémon */}
                {types.length > 0 && (
                    <div className="tarjetaPkmMasUsadoComponent-types" aria-label={`Tipos de ${display}`}>
                        {types.map((type) =>
                            <Tipo
                                key={type}
                                tipo={type}
                                size="mini"
                            />
                        )}
                    </div>
                )}

            </div>

            {/* Modal */}
            <ResumenPkmMasUsadoModal
                open={summaryOpen}
                pokemon={pokemon}
                onClose={closeSummary}
            />

        </article>
    );

}