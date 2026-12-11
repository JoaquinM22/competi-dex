//** src\CompetidexComponents\PkmMasUsadosComponents\ResumenPkmMasUsadoModal\ResumenPkmMasUsadoModal.jsx

import React, { useEffect, useState } from "react";
import { RiArrowDownSFill } from "react-icons/ri";
import { getTypeColor, formatNumberWithDotsAndDecimals } from "../../../utils/competidexMeta";
import { useMoves } from "../../MovimientosComponents/MovesProvider";
import { usePokemon } from "../../PokemonComponents/PokemonProvider";
import { useItems } from "../../ItemsComponents/ItemsProvider";
import { useAbilities } from "../../HabilidadesComponents/AbilitiesProvider";
import Modal from "../../SharedComponents/Modal/Modal";
import SpriteModal from "../../SharedComponents/SpriteModal/SpriteModal";
import GeneracionPkm from "../../SharedComponents/GeneracionPkm/GeneracionPkm";
import Tipo from "../../SharedComponents/Tipo/Tipo";
import NombreIDPkm from "../../PokemonComponents/VistaPokemon/DataPokemon/NombreIDPkm/NombreIDPkm";
import TituloMasValorPkm from "../../SharedComponents/TituloMasValorPkm/TituloMasValorPkm";
import TablaValorYPorcentaje from "../TablaValorYPorcentaje/TablaValorYPorcentaje";
import TablaCountersPkm from "../TablaCountersPkm/TablaCountersPkm";
import TablaSpreadsPkm from "../TablaSpreadsPkm/TablaSpreadsPkm";
import "./ResumenPkmMasUsadoModal.css";

function renderLabelSubrayado(texto)
{
    const parts = String(texto || "").match(/[A-Za-zÁÉÍÓÚáéíóúÑñ0-9]+|[^A-Za-zÁÉÍÓÚáéíóúÑñ0-9]+/g) || [];

    if(!parts.length)
    {
        return null;
    }

    return parts.map(function(part, index)
    {
        const isWord = /[A-Za-zÁÉÍÓÚáéíóúÑñ0-9]/.test(part);

        return (
            <React.Fragment key={`${part}-${index}`}>
                {isWord ? (
                    <span className="resumenPkmMasUsadoModalComponent-underline">{part}</span>
                ) : (
                    part
                )}
            </React.Fragment>
        );
    });

}

function getViewportWidth()
{
    if(typeof window === "undefined") return 1024;
    return Number(window.innerWidth) || 1024;
}

export default function ResumenPkmMasUsadoModal({ open, pokemon = {}, onClose })
{
    // ID, Gen, Display Español y Tipos
    const parsedId = Number(pokemon.idPokeAPI);
    const id = Number.isFinite(parsedId) && parsedId > 0
        ? parsedId
        : null;

    const isFakemon = pokemon.isFakemon === true;
    const spritePath = String(pokemon.spritePath || "").trim();
    const generation = String(pokemon.generationPkm || "").trim() || null;
    const display = String(pokemon.displayES || pokemon.display || pokemon.name || "Pokémon");
    const types = Array.isArray(pokemon.typesPkm) ? pokemon.typesPkm.filter(Boolean) : [];

    // Cantidad de Apariciones del Pokémon
    const count = Number(pokemon.count);
    
    // Peso del Pokémon
    const weight = Number(pokemon.weight);

    // Viabilidad del Pokémon
    const viability = Array.isArray(pokemon.viability) ? pokemon.viability : [];
    const viabilityValues = [0, 1, 2, 3].map((index) => Number(viability[index]));
    const hasViabilityData = viabilityValues.some((value) => Number.isFinite(value));

    // Porcentaje de uso
    const usage = pokemon.usage && typeof pokemon.usage === "object" ? pokemon.usage : {};
    
    // Porcentaje de Lider
    const lead = pokemon.lead && typeof pokemon.lead === "object" ? pokemon.lead : {};

    // Counters
    const counters = pokemon.counters && typeof pokemon.counters === "object"
        ? pokemon.counters
        : {};

    // Builds más usadas
    const spreads = pokemon.spreads && typeof pokemon.spreads === "object"
        ? pokemon.spreads
        : {};
    
    // Habilidades
    const abilities = pokemon.abilities && typeof pokemon.abilities === "object" ? pokemon.abilities : {};
    const { abilityMap = {} } = useAbilities();

    // Movimientos e items
    const moves = pokemon.moves && typeof pokemon.moves === "object" ? pokemon.moves : {};
    const { movesMap = {} } = useMoves();

    const items = pokemon.items && typeof pokemon.items === "object" ? pokemon.items : {};
    const { itemMap = {} } = useItems();
    
    // Compañeros
    const teammates = pokemon.teammates && typeof pokemon.teammates === "object" ? pokemon.teammates : {};
    const { pokemonMap = {} } = usePokemon();

    // Felicidad
    const happinesses = pokemon.happinesses && typeof pokemon.happinesses === "object"
        ? pokemon.happinesses
        : {};
    const happinessRows = Object.entries(happinesses).filter(([, value]) =>
        Number.isFinite(Number(value))
    );

    // Teratipos
    const teraTypes = pokemon.teraTypes && typeof pokemon.teraTypes === "object"
        ? pokemon.teraTypes
        : {};
    const teraTypeRows = Object.entries(teraTypes).filter(([typeName, value]) =>
        String(typeName).trim().toLowerCase() !== "nothing" && Number.isFinite(Number(value))
    );

    const [viewportWidth, setViewportWidth] = useState(getViewportWidth);
    const [allowTituloMasValorWrap, setAllowTituloMasValorWrap] = useState(
        getViewportWidth() <= 500
    );

    // Estados para mostrar u ocultar los bloques
    const [mostrarMovsMasUsados, setMostrarMovsMasUsados] = useState(true);
    const [mostrarItemsMasUsados, setMostrarItemsMasUsados] = useState(true);
    const [mostrarTeammatesMasUsados, setMostrarTeammatesMasUsados] = useState(true);
    const [mostrarPorcentajesUso, setMostrarPorcentajesUso] = useState(true);
    const [mostrarPorcentajesLider, setMostrarPorcentajesLider] = useState(true);
    const [mostrarHabilidadesMasUsadas, setMostrarHabilidadesMasUsadas] = useState(true);
    const [mostrarFelicidades, setMostrarFelicidades] = useState(true);
    const [mostrarTeraTypes, setMostrarTeraTypes] = useState(true);
    const [mostrarPeso, setMostrarPeso] = useState(true);
    const [mostrarViability, setMostrarViability] = useState(true);
    const [mostrarCounters, setMostrarCounters] = useState(true);
    const [mostrarCount, setMostrarCount] = useState(true);
    const [mostrarSpreads, setMostrarSpreads] = useState(true);

    useEffect(() =>
    {
        function handleResize()
        {
            setViewportWidth(getViewportWidth());
        }

        handleResize();
        window.addEventListener("resize", handleResize);

        return function()
        {
            window.removeEventListener("resize", handleResize);
        };
    
    }, []);

    useEffect(() =>
    {
        if(!open) return;

        setMostrarMovsMasUsados(true);
        setMostrarItemsMasUsados(true);
        setMostrarTeammatesMasUsados(true);
        setMostrarPorcentajesUso(true);
        setMostrarPorcentajesLider(true);
        setMostrarFelicidades(true);
        setMostrarHabilidadesMasUsadas(true);
        setMostrarTeraTypes(true);
        setMostrarPeso(true);
        setMostrarViability(true);
        setMostrarCounters(true);
        setMostrarCount(true);
        setMostrarSpreads(true);

    }, [open, pokemon?.apiKeyPokeAPI, pokemon?.name, pokemon?.displayES]);

    useEffect(() =>
    {
        setAllowTituloMasValorWrap(viewportWidth <= 500);

    }, [viewportWidth]);

    const isTinyScreen = viewportWidth <= 375;
    const isSmallScreen = viewportWidth <= 500;
    const contentSize = isSmallScreen ? "small" : "normal";
    const typeSize = isTinyScreen ? "small" : (isSmallScreen ? "small" : "normal");
    const spriteThumbSize = isTinyScreen ? 220 : (isSmallScreen ? 250 : 300);

    function formatUsagePercentage(value)
    {
        return `${formatNumberWithDotsAndDecimals(Number(value || 0) * 100)}%`;
    }

    function renderTypesBlock(size = "normal")
    {
        if(!types.length) return null;

        return (
            <div className="resumenPkmMasUsadoModalComponent-types" aria-label={`Tipos de ${display}`}>
                {types.map(function(tipo)
                {
                    const bg = getTypeColor(tipo) || "#68A090";

                    return (
                        <div key={tipo} className="resumenPkmMasUsadoModalComponent-tipoWrap" style={{ backgroundColor: bg }}>
                            <Tipo tipo={tipo} size={size} />
                        </div>
                    );
                })}
            </div>
        );
    }

    return (
        <Modal
            open={!!open}
            title="Resumen del Pokémon"
            onClose={onClose}
            closeOnlyWithButton={true}
            modalStyle={{
                width: "1800px",
                maxWidth: "1800px"
            }}
        >
            <div className="resumenPkmMasUsadoModalComponent">
                
                {/* ID + Nombre + Sprite */}
                <div className="resumenPkmMasUsadoModalComponent-ContIdDisplay">
                    <NombreIDPkm id={id} nombre={display} tipos={types} />
                </div>

                {/* Bloque 1: (Gen + Sprite + Tipos) + (Builds más usadas) */}
                <div className="resumenPkmMasUsadoModalComponent-blockGrid resumenPkmMasUsadoModalComponent-mainAndSpreadsGrid">

                    {/* Gen + Sprite + Tipos */}
                    <div className="resumenPkmMasUsadoModalComponent-mainRow">
                        <div className="resumenPkmMasUsadoModalComponent-spriteYGen">
                            
                            {/* Generación */}
                            {generation ? (
                                <GeneracionPkm
                                    generacion={generation}
                                    size={contentSize}
                                />
                            ) : null}

                            {/* Sprite del Pokémon */}
                            <div className="resumenPkmMasUsadoModalComponent-spriteWrap">
                                {!isFakemon ? (
                                    <SpriteModal
                                        id={id || undefined}
                                        altText={display}
                                        thumbSize={spriteThumbSize}
                                        disableModal={false}
                                    />
                                ) : (
                                    <SpriteModal
                                        isFakemon={true}
                                        spritePath={spritePath}
                                        altText={display}
                                        thumbSize={spriteThumbSize}
                                        disableModal={false}
                                    />
                                )}
                            </div>

                            {/* Tipos del Pokémon */}
                            {renderTypesBlock(typeSize)}

                        </div>
                    </div>

                    {/* Builds más usadas */}
                    <div className="resumenPkmMasUsadoModalComponent-contendorGrupo">

                        {/* Titulo */}
                        <div className="resumenPkmMasUsadoModalComponent-subTitleToggleRow">
                            <h2 className="resumenPkmMasUsadoModalComponent-subTitle">
                                {renderLabelSubrayado("Builds más usadas")}
                            </h2>

                            <button
                                type="button"
                                className="resumenPkmMasUsadoModalComponent-toggleSubTitle"
                                onClick={() => setMostrarSpreads((visible) => !visible)}
                                aria-expanded={mostrarSpreads}
                                aria-controls="resumenPkmMasUsadoModalComponent-SpreadsSubTitleId"
                                title={mostrarSpreads ? "Ocultar builds más usadas" : "Mostrar builds más usadas"}
                            >
                                <span className={`resumenPkmMasUsadoModalComponent-caret${mostrarSpreads ? " isOpen" : ""}`}>
                                    <RiArrowDownSFill aria-hidden="true" />
                                </span>
                            </button>
                        </div>

                        {/* Tabla */}
                        <div
                            id="resumenPkmMasUsadoModalComponent-SpreadsSubTitleId"
                            className={mostrarSpreads ? "visible" : "oculto"}
                        >
                            <div className="resumenPkmMasUsadoModalComponent-countersScroll">
                                <TablaSpreadsPkm spreads={spreads} />
                            </div>
                        </div>

                    </div>

                </div>

                {/* Bloque 2: (Apariciones brutas del Pokémon) + (Peso del Pokémon) */}
                <div className="resumenPkmMasUsadoModalComponent-blockGrid">

                    {/* Apariciones brutas del Pokémon */}
                    <div className="resumenPkmMasUsadoModalComponent-contendorGrupo">

                        {/* Titulo */}
                        <div className="resumenPkmMasUsadoModalComponent-subTitleToggleRow">
                        
                            <h2 className="resumenPkmMasUsadoModalComponent-subTitle">
                                {renderLabelSubrayado("Apariciones del Pokémon")}
                            </h2>

                            <button
                                type="button"
                                className="resumenPkmMasUsadoModalComponent-toggleSubTitle"
                                onClick={() => setMostrarCount((visible) => !visible)}
                                aria-expanded={mostrarCount}
                                aria-controls="resumenPkmMasUsadoModalComponent-CountSubTitleId"
                                title={mostrarCount ? "Ocultar apariciones del Pokémon" : "Mostrar apariciones del Pokémon"}
                            >
                                <span className={`resumenPkmMasUsadoModalComponent-caret${mostrarCount ? " isOpen" : ""}`}>
                                    <RiArrowDownSFill aria-hidden="true" />
                                </span>
                            </button>

                        </div>

                        {/* Dato */}
                        <div
                            id="resumenPkmMasUsadoModalComponent-CountSubTitleId"
                            className={mostrarCount ? "visible" : "oculto"}
                        >
                            {Number.isFinite(count) ? (
                                <TituloMasValorPkm
                                    label="Conteo"
                                    value={formatNumberWithDotsAndDecimals(count)}
                                    size="normal"
                                    tooltip="Conteo (Count): Cantidad bruta de veces que el Pokémon apareció en los equipos analizados. Puede incluir apariciones en las que no llegó a salir al campo de batalla."
                                    valueTextAlign="center"
                                    allowWrap={allowTituloMasValorWrap}
                                />
                            ) : (
                                <span className="resumenPkmMasUsadoModalComponent-noData">
                                    No hay datos para mostrar
                                </span>
                            )}
                        </div>

                    </div>

                    {/* Peso del Pokémon */}
                    <div className="resumenPkmMasUsadoModalComponent-contendorGrupo">

                        {/* Titulo */}
                        <div className="resumenPkmMasUsadoModalComponent-subTitleToggleRow">

                            <h2 className="resumenPkmMasUsadoModalComponent-subTitle">
                                {renderLabelSubrayado("Peso del Pokémon")}
                            </h2>

                            <button
                                type="button"
                                className="resumenPkmMasUsadoModalComponent-toggleSubTitle"
                                onClick={() => setMostrarPeso((visible) => !visible)}
                                aria-expanded={mostrarPeso}
                                aria-controls="resumenPkmMasUsadoModalComponent-WeightSubTitleId"
                                title={mostrarPeso ? "Ocultar peso del Pokémon" : "Mostrar peso del Pokémon"}
                            >
                                <span className={`resumenPkmMasUsadoModalComponent-caret${mostrarPeso ? " isOpen" : ""}`}>
                                    <RiArrowDownSFill aria-hidden="true" />
                                </span>
                            </button>

                        </div>

                        {/* Dato */}
                        <div
                            id="resumenPkmMasUsadoModalComponent-WeightSubTitleId"
                            className={mostrarPeso ? "visible" : "oculto"}
                        >
                            {Number.isFinite(weight) ? (
                                <TituloMasValorPkm
                                    label="Peso promedio"
                                    value={formatUsagePercentage(weight)}
                                    size="normal"
                                    tooltip="Peso promedio (Weight): Ponderación media de las batallas en las que apareció el Pokémon, calculada según el rating de los jugadores."
                                    valueTextAlign="center"
                                    allowWrap={allowTituloMasValorWrap}
                                />
                            ) : (
                                <span className="resumenPkmMasUsadoModalComponent-noData">
                                    No hay datos para mostrar
                                </span>
                            )}
                        </div>

                    </div>

                </div>

                {/* Bloque 3: (Porcentajes de Uso) + (Porcentajes de Líder) */}
                <div className="resumenPkmMasUsadoModalComponent-blockGrid">

                    {/* Porcentajes de Uso */}
                    <div className="resumenPkmMasUsadoModalComponent-contendorGrupo">
                        
                        {/* Titulo */}
                        <div className="resumenPkmMasUsadoModalComponent-subTitleToggleRow">
                            
                            <h2 className="resumenPkmMasUsadoModalComponent-subTitle">
                                {renderLabelSubrayado("Porcentaje de Uso")}
                            </h2>

                            <button
                                type="button"
                                className="resumenPkmMasUsadoModalComponent-toggleSubTitle"
                                onClick={() => setMostrarPorcentajesUso((visible) => !visible)}
                                aria-expanded={mostrarPorcentajesUso}
                                aria-controls="resumenPkmMasUsadoModalComponent-UsageSubTitleId"
                                title={mostrarPorcentajesUso ? "Ocultar porcentajes de uso" : "Mostrar porcentajes de uso"}
                            >
                                <span className={`resumenPkmMasUsadoModalComponent-caret${mostrarPorcentajesUso ? " isOpen" : ""}`}>
                                    <RiArrowDownSFill aria-hidden="true" />
                                </span>
                            </button>

                        </div>

                        {/* Lista */}
                        <div id="resumenPkmMasUsadoModalComponent-UsageSubTitleId" className={mostrarPorcentajesUso ? "visible" : "oculto"}>
                            
                            {/* Uso Crudo */}
                            <TituloMasValorPkm
                                label="Uso Crudo"
                                value={formatUsagePercentage(usage.raw)}
                                size={"normal"}
                                tooltip="Uso Crudo (Raw): Uso calculado a partir del conteo bruto de apariciones del Pokémon en las batallas analizadas, sin ponderar por rating."
                                valueTextAlign="center"
                                allowWrap={allowTituloMasValorWrap}
                            />

                            {/* Uso Real */}
                            <TituloMasValorPkm
                                label="Uso Real"
                                value={formatUsagePercentage(usage.real)}
                                size={"normal"}
                                tooltip="Uso Real: Uso ajustado para representar la proporción real de equipos que utilizaron al Pokémon en las batallas analizadas."
                                valueTextAlign="center"
                                allowWrap={allowTituloMasValorWrap}
                            />

                            {/* Uso Ponderado */}
                            <TituloMasValorPkm
                                label="Uso Ponderado"
                                value={formatUsagePercentage(usage.weighted)}
                                size={"normal"}
                                tooltip="Uso Ponderado (Weighted): Uso ponderado según el nivel de rating de los jugadores; da más peso a las batallas de jugadores con mayor rating."
                                valueTextAlign="center"
                                allowWrap={allowTituloMasValorWrap}
                            />

                        </div>

                    </div>

                    {/* Porcentajes de Líder (Lead) */}
                    <div className="resumenPkmMasUsadoModalComponent-contendorGrupo">

                        {/* Titulo */}
                        <div className="resumenPkmMasUsadoModalComponent-subTitleToggleRow">
                            
                            <h2 className="resumenPkmMasUsadoModalComponent-subTitle">
                                {renderLabelSubrayado("Porcentaje de Líder")}
                            </h2>

                            <button
                                type="button"
                                className="resumenPkmMasUsadoModalComponent-toggleSubTitle"
                                onClick={() => setMostrarPorcentajesLider((visible) => !visible)}
                                aria-expanded={mostrarPorcentajesLider}
                                aria-controls="resumenPkmMasUsadoModalComponent-LeadSubTitleId"
                                title={mostrarPorcentajesLider ? "Ocultar porcentajes de líder" : "Mostrar porcentajes de líder"}
                            >
                                <span className={`resumenPkmMasUsadoModalComponent-caret${mostrarPorcentajesLider ? " isOpen" : ""}`}>
                                    <RiArrowDownSFill aria-hidden="true" />
                                </span>
                            </button>

                        </div>

                        {/* Lista */}
                        <div id="resumenPkmMasUsadoModalComponent-LeadSubTitleId" className={mostrarPorcentajesLider ? "visible" : "oculto"}>
                            
                            {/* Líder Crudo */}
                            <TituloMasValorPkm
                                label="Lider Crudo"
                                value={formatUsagePercentage(lead.raw)}
                                size={"normal"}
                                tooltip="Líder Crudo (Raw): Porcentaje de veces que el Pokémon comenzó la batalla, calculado a partir del conteo bruto y sin ponderar por rating."
                                valueTextAlign="center"
                                allowWrap={allowTituloMasValorWrap}
                            />

                            {/* Líder Real */}
                            <TituloMasValorPkm
                                label="Líder Real"
                                value={formatUsagePercentage(lead.real)}
                                size={"normal"}
                                tooltip="Líder Real: Porcentaje normalizado de veces que el Pokémon fue utilizado como líder inicial en las batallas analizadas."
                                valueTextAlign="center"
                                allowWrap={allowTituloMasValorWrap}
                            />

                            {/* Líder Ponderado */}
                            <TituloMasValorPkm
                                label="Líder Ponderado"
                                value={formatUsagePercentage(lead.weighted)}
                                size={"normal"}
                                tooltip="Líder Ponderado (Weighted): Porcentaje de lideres dando más peso a las batallas de jugadores con mayor rating."
                                valueTextAlign="center"
                                allowWrap={allowTituloMasValorWrap}
                            />

                        </div>

                    </div>

                </div>    

                {/* Compañeros más frecuentes */}
                <div className="resumenPkmMasUsadoModalComponent-contendorGrupo">
                    
                    {/* Titulo */}
                    <div className="resumenPkmMasUsadoModalComponent-subTitleToggleRow">
                        
                        <h2 className="resumenPkmMasUsadoModalComponent-subTitle">
                            {renderLabelSubrayado("Compañeros más frecuentes")}
                        </h2>

                        <button
                            type="button"
                            className="resumenPkmMasUsadoModalComponent-toggleSubTitle"
                            onClick={() => setMostrarTeammatesMasUsados((visible) => !visible)}
                            aria-expanded={mostrarTeammatesMasUsados}
                            aria-controls="resumenPkmMasUsadoModalComponent-TeammatesSubTitleId"
                            title={mostrarTeammatesMasUsados ? "Ocultar compañeros más frecuentes" : "Mostrar compañeros más frecuentes"}
                        >
                            <span className={`resumenPkmMasUsadoModalComponent-caret${mostrarTeammatesMasUsados ? " isOpen" : ""}`}>
                                <RiArrowDownSFill aria-hidden="true" />
                            </span>
                        </button>

                    </div>

                    {/* Tabla de valores y porcentajes */}
                    <div id="resumenPkmMasUsadoModalComponent-TeammatesSubTitleId" className={mostrarTeammatesMasUsados ? "visible" : "oculto"}>
                        
                        <TablaValorYPorcentaje
                            data={teammates}
                            type="pokemon"
                            pokemonMap={pokemonMap}
                            columnTitles={{
                                image: "Foto",
                                name: "Pokémon",
                                percentage: "Porcentaje de Uso"
                            }}
                        />

                    </div>

                </div>

                {/* Counters del Pokémon */}
                <div className="resumenPkmMasUsadoModalComponent-contendorGrupo">

                    {/* Titulo */}
                    <div className="resumenPkmMasUsadoModalComponent-subTitleToggleRow">
                        
                        <h2 className="resumenPkmMasUsadoModalComponent-subTitle">
                            {renderLabelSubrayado("Counters del Pokémon")}
                        </h2>

                        <button
                            type="button"
                            className="resumenPkmMasUsadoModalComponent-toggleSubTitle"
                            onClick={() => setMostrarCounters((visible) => !visible)}
                            aria-expanded={mostrarCounters}
                            aria-controls="resumenPkmMasUsadoModalComponent-CountersSubTitleId"
                            title={mostrarCounters ? "Ocultar counters del Pokémon" : "Mostrar counters del Pokémon"}
                        >
                            <span className={`resumenPkmMasUsadoModalComponent-caret${mostrarCounters ? " isOpen" : ""}`}>
                                <RiArrowDownSFill aria-hidden="true" />
                            </span>
                        </button>

                    </div>

                    {/* Tabla */}
                    <div
                        id="resumenPkmMasUsadoModalComponent-CountersSubTitleId"
                        className={mostrarCounters ? "visible" : "oculto"}
                    >
                        <div className="resumenPkmMasUsadoModalComponent-countersScroll">
                            <TablaCountersPkm
                                counters={counters}
                                pokemonMap={pokemonMap}
                            />
                        </div>
                    </div>

                </div>

                {/* Habilidades más usadas */}
                <div className="resumenPkmMasUsadoModalComponent-contendorGrupo">
                    
                    {/* Titulo */}
                    <div className="resumenPkmMasUsadoModalComponent-subTitleToggleRow">
                        
                        <h2 className="resumenPkmMasUsadoModalComponent-subTitle">
                            {renderLabelSubrayado("Habilidades más usadas")}
                        </h2>

                        <button
                            type="button"
                            className="resumenPkmMasUsadoModalComponent-toggleSubTitle"
                            onClick={() => setMostrarHabilidadesMasUsadas((visible) => !visible)}
                            aria-expanded={mostrarHabilidadesMasUsadas}
                            aria-controls="resumenPkmMasUsadoModalComponent-AbilitiesSubTitleId"
                            title={mostrarHabilidadesMasUsadas ? "Ocultar habilidades más usadas" : "Mostrar habilidades más usadas"}
                        >
                            <span className={`resumenPkmMasUsadoModalComponent-caret${mostrarHabilidadesMasUsadas ? " isOpen" : ""}`}>
                                <RiArrowDownSFill aria-hidden="true" />
                            </span>
                        </button>

                    </div>

                    {/* Tabla */}
                    <div id="resumenPkmMasUsadoModalComponent-AbilitiesSubTitleId" className={mostrarHabilidadesMasUsadas ? "visible" : "oculto"}>
                        
                        <TablaValorYPorcentaje
                            data={abilities}
                            type="ability"
                            abilitiesMap={abilityMap}
                            columnTitles={{
                                name: "Habilidad",
                                percentage: "Porcentaje de Uso"
                            }}
                        />
                        
                    </div>
                    
                </div>

                {/* Bloque 4: (Movimientos más usados) + (Objetos más usados) */}
                <div className="resumenPkmMasUsadoModalComponent-blockGrid">
   
                    {/* Movimientos más usados */}
                    <div className="resumenPkmMasUsadoModalComponent-contendorGrupo">
                    
                        {/* Titulo */} 
                        <div className="resumenPkmMasUsadoModalComponent-subTitleToggleRow">

                            <h2 className="resumenPkmMasUsadoModalComponent-subTitle">
                                {renderLabelSubrayado("Movimientos más usados")}
                            </h2>

                            <button
                                type="button"
                                className="resumenPkmMasUsadoModalComponent-toggleSubTitle"
                                onClick={() => setMostrarMovsMasUsados((visible) => !visible)}
                                aria-expanded={mostrarMovsMasUsados}
                                aria-controls="resumenPkmMasUsadoModalComponent-MovsSubTitleId"
                                title={mostrarMovsMasUsados ? "Ocultar movimientos más usados" : "Mostrar movimientos más usados"}
                            >
                                <span className={`resumenPkmMasUsadoModalComponent-caret${mostrarMovsMasUsados ? " isOpen" : ""}`}>
                                    <RiArrowDownSFill aria-hidden="true" />
                                </span>
                            </button>

                        </div> 

                        {/* Tabla de valores y porcentajes */}
                        <div id="resumenPkmMasUsadoModalComponent-MovsSubTitleId" className={mostrarMovsMasUsados ? "visible" : "oculto"}>          
                            
                            <TablaValorYPorcentaje
                                data={moves}
                                type="move"
                                movesMap={movesMap}
                                columnTitles={{
                                    image: "Clase",
                                    name: "Movimiento",
                                    percentage: "Porcentaje de Uso"
                                }}
                            />
                            
                        </div>

                    </div>

                    {/* Objetos más usados */}
                    <div className="resumenPkmMasUsadoModalComponent-contendorGrupo">
                        
                        {/* Titulo */}
                        <div className="resumenPkmMasUsadoModalComponent-subTitleToggleRow">
                            
                            <h2 className="resumenPkmMasUsadoModalComponent-subTitle">
                                {renderLabelSubrayado("Objetos más usados")}
                            </h2>

                            <button
                                type="button"
                                className="resumenPkmMasUsadoModalComponent-toggleSubTitle"
                                onClick={() => setMostrarItemsMasUsados((visible) => !visible)}
                                aria-expanded={mostrarItemsMasUsados}
                                aria-controls="resumenPkmMasUsadoModalComponent-ItemsSubTitleId"
                                title={mostrarItemsMasUsados ? "Ocultar objetos más usados" : "Mostrar objetos más usados"}
                            >
                                <span className={`resumenPkmMasUsadoModalComponent-caret${mostrarItemsMasUsados ? " isOpen" : ""}`}>
                                    <RiArrowDownSFill aria-hidden="true" />
                                </span>
                            </button>

                        </div>

                        {/* Tabla de valores y porcentajes */}
                        <div id="resumenPkmMasUsadoModalComponent-ItemsSubTitleId" className={mostrarItemsMasUsados ? "visible" : "oculto"}>
                            
                            <TablaValorYPorcentaje
                                data={items}
                                type="item"
                                itemsMap={itemMap}
                                columnTitles={{
                                    image: "Foto",
                                    name: "Objeto",
                                    percentage: "Porcentaje de Uso"
                                }}
                            />

                        </div>

                    </div>

                </div>          

                {/* Felicidad más usada */}
                <div className="resumenPkmMasUsadoModalComponent-contendorGrupo">
                        
                    {/* Titulo */}
                    <div className="resumenPkmMasUsadoModalComponent-subTitleToggleRow">
                        
                        <h2 className="resumenPkmMasUsadoModalComponent-subTitle">
                            {renderLabelSubrayado("Felicidad más usada")}
                        </h2>

                        <button
                            type="button"
                            className="resumenPkmMasUsadoModalComponent-toggleSubTitle"
                            onClick={() => setMostrarFelicidades((visible) => !visible)}
                            aria-expanded={mostrarFelicidades}
                            aria-controls="resumenPkmMasUsadoModalComponent-HappinessSubTitleId"
                            title={mostrarFelicidades ? "Ocultar felicidad más usada" : "Mostrar felicidad más usada"}
                        >
                            <span className={`resumenPkmMasUsadoModalComponent-caret${mostrarFelicidades ? " isOpen" : ""}`}>
                                <RiArrowDownSFill aria-hidden="true" />
                            </span>
                        </button>

                    </div>

                    {/* Tabla */}
                    <div id="resumenPkmMasUsadoModalComponent-HappinessSubTitleId" className={mostrarFelicidades ? "visible" : "oculto"}>
                        
                        {happinessRows.length > 0 ? happinessRows.map(([happiness, percentage]) => (
                               
                            <TituloMasValorPkm
                                key={happiness}
                                label={happiness}
                                value={formatUsagePercentage(percentage)}
                                size="normal"
                                valueTextAlign="center"
                                allowWrap={allowTituloMasValorWrap}
                            />

                        )) : (
                            
                            <span className="resumenPkmMasUsadoModalComponent-noData">
                                No hay datos para mostrar
                            </span>

                        )}

                    </div>

                </div>

                {/* Teratipos más usados */}
                {teraTypeRows.length > 0 && (
                    <div className="resumenPkmMasUsadoModalComponent-contendorGrupo">

                        {/* Titulo */}
                        <div className="resumenPkmMasUsadoModalComponent-subTitleToggleRow">
                            
                            <h2 className="resumenPkmMasUsadoModalComponent-subTitle">
                                {renderLabelSubrayado("Teratipos más usados")}
                            </h2>

                            <button
                                type="button"
                                className="resumenPkmMasUsadoModalComponent-toggleSubTitle"
                                onClick={() => setMostrarTeraTypes((visible) => !visible)}
                                aria-expanded={mostrarTeraTypes}
                                aria-controls="resumenPkmMasUsadoModalComponent-TeraTypesSubTitleId"
                                title={mostrarTeraTypes ? "Ocultar teratipos más usados" : "Mostrar teratipos más usados"}
                            >
                                <span className={`resumenPkmMasUsadoModalComponent-caret${mostrarTeraTypes ? " isOpen" : ""}`}>
                                    <RiArrowDownSFill aria-hidden="true" />
                                </span>
                            </button>

                        </div>

                        {/* Tabla */}
                        <div
                            id="resumenPkmMasUsadoModalComponent-TeraTypesSubTitleId"
                            className={mostrarTeraTypes ? "visible" : "oculto"}
                        >
                            
                            <TablaValorYPorcentaje
                                data={teraTypes}
                                type="type"
                                columnTitles={{
                                    image: "Tipo",
                                    percentage: "Porcentaje de Uso"
                                }}
                            />

                        </div>

                    </div>
                )}
   
                {/* Viabilidad del Pokémon */}
                <div className="resumenPkmMasUsadoModalComponent-contendorGrupo">

                    {/* Titulo */}
                    <div className="resumenPkmMasUsadoModalComponent-subTitleToggleRow">

                        <h2 className="resumenPkmMasUsadoModalComponent-subTitle">
                            {renderLabelSubrayado("Viabilidad del Pokémon")}
                        </h2>

                        <button
                            type="button"
                            className="resumenPkmMasUsadoModalComponent-toggleSubTitle"
                            onClick={() => setMostrarViability((visible) => !visible)}
                            aria-expanded={mostrarViability}
                            aria-controls="resumenPkmMasUsadoModalComponent-ViabilitySubTitleId"
                            title={mostrarViability ? "Ocultar viabilidad del Pokémon" : "Mostrar viabilidad del Pokémon"}
                        >
                            <span className={`resumenPkmMasUsadoModalComponent-caret${mostrarViability ? " isOpen" : ""}`}>
                                <RiArrowDownSFill aria-hidden="true" />
                            </span>
                        </button>

                    </div>

                    {/* Lista */}
                    <div
                        id="resumenPkmMasUsadoModalComponent-ViabilitySubTitleId"
                        className={mostrarViability ? "visible" : "oculto"}
                    >
                        
                        {hasViabilityData ? (
                            [
                                ["GXE promedio", viabilityValues[0], "GXE promedio: estimación media del nivel de los jugadores que utilizaron el Pokémon."],
                                ["GXE máximo", viabilityValues[1], "GXE máximo: mayor nivel de GXE registrado entre los jugadores que utilizaron el Pokémon."],
                                ["GXE del 1% superior", viabilityValues[2], "GXE del 1% superior: GXE correspondiente al grupo superior de jugadores que utilizó el Pokémon."],
                                ["GXE del 20% superior", viabilityValues[3], "GXE del 20% superior: GXE correspondiente al grupo superior del 20% de jugadores que utilizó el Pokémon."]
                            ].map(([label, value, tooltip]) => Number.isFinite(value) ? (
                                <TituloMasValorPkm
                                    key={label}
                                    label={label}
                                    value={`${formatNumberWithDotsAndDecimals(value)}%`}
                                    size="normal"
                                    tooltip={tooltip}
                                    valueTextAlign="center"
                                    allowWrap={allowTituloMasValorWrap}
                                />
                            ) : null)
                        ) : (
                            <span className="resumenPkmMasUsadoModalComponent-noData">
                                No hay datos para mostrar
                            </span>
                        )}

                        {hasViabilityData && (
                            <p className="resumenPkmMasUsadoModalComponent-glosario">
                                <strong>GXE:</strong> Glicko X-Act Estimate. Es una estimación de la probabilidad de que un jugador gane contra un oponente promedio de la escalera de Pokémon Showdown.
                            </p>
                        )}

                    </div>

                </div> 

            </div>
        </Modal>
    );

}