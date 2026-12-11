//** src\CompetidexComponents\PkmMasUsadosComponents\FiltroPkmMasUsados\FiltroPkmMasUsados.jsx

import React, { useEffect, useMemo, useRef, useState } from "react";
import { FaFilter } from "react-icons/fa";
import { FiX } from "react-icons/fi";
import { IoMdMale, IoMdFemale } from "react-icons/io";
import { toPokemonDisplayName, formatNumberWithDots } from "../../../utils/competidexMeta";
import "./FiltroPkmMasUsados.css";

function normalizeText(value)
{
    return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

function getPokemonLabel(name, data)
{
    return String(
        data?.displayES ||
        data?.display ||
        data?.name ||
        toPokemonDisplayName(data?.apiKeyPokeAPI || name) ||
        name
    );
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

function renderGenderIcon(gender)
{
    if(gender === "male")
    {
        return <IoMdMale className="filtroPkmMasUsadosComponent-gender male" aria-label="Macho" title="Macho" />;
    }

    if(gender === "female")
    {
        return <IoMdFemale className="filtroPkmMasUsadosComponent-gender female" aria-label="Hembra" title="Hembra" />;
    }

    return null;
}

function renderHighlightedLabel(label, searchText)
{
    const text = String(label || "");
    const query = normalizeText(searchText).trim();

    if(!query) return text;

    let normalizedText = "";
    const normalizedIndexes = [];

    Array.from(text).forEach((character, index) =>
    {
        const normalizedCharacter = normalizeText(character);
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
            <span className="filtroPkmMasUsadosComponent-searchMatch">
                {text.slice(originalStart, originalEnd + 1)}
            </span>
            {text.slice(originalEnd + 1)}
        </>
    );
}

export default function FiltroPkmMasUsados({
    pokemonData = {},
    onApplyFilter,
    onClearFilter,
    activePokemonName = ""
})
{
    const [open, setOpen] = useState(false);
    const [searchText, setSearchText] = useState("");
    const [selectedOptionName, setSelectedOptionName] = useState("");
    const wrapperRef = useRef(null);

    const originalData = pokemonData && typeof pokemonData === "object" && !Array.isArray(pokemonData)
        ? pokemonData
        : {};

    const options = useMemo(() => Object.entries(originalData).map(([name, data]) =>
    {
        const label = getPokemonLabel(name, data || {});
        const gender = detectGenderFromName(label);

        return {
            name,
            data: data || {},
            label,
            baseLabel: stripGenderFromName(label),
            gender,
            displayTitle: normalizePkmNameGender(label)
        };
    }), [originalData]);

    const filteredOptions = useMemo(() =>
    {
        const needle = normalizeText(searchText).trim();
        if(!needle) return options;

        return options.filter((option) =>
            normalizeText(option.label).includes(needle)
        );
    }, [options, searchText]);

    useEffect(() =>
    {
        function handlePointerDown(event)
        {
            if(wrapperRef.current && !wrapperRef.current.contains(event.target))
            {
                setOpen(false);
            }
        }

        function handleKeyDown(event)
        {
            if(event.key === "Escape") setOpen(false);
        }

        document.addEventListener("mousedown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);

        return () =>
        {
            document.removeEventListener("mousedown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    function openFilter()
    {
        setSearchText("");
        setSelectedOptionName("");
        setOpen(true);
    }

    function handleSearchChange(event)
    {
        setSearchText(event.target.value);
    }

    function handleSelect(option)
    {
        if(normalizeText(option.name) === normalizeText(activePokemonName)) return;

        setSelectedOptionName(option.name);
        setSearchText(option.baseLabel);
    }

    function clearFilter()
    {
        setSearchText("");
        setSelectedOptionName("");
    }

    function applyFilter()
    {
        const selectedOption = options.find((option) => option.name === selectedOptionName);
        if(!selectedOption) return;

        const nextData = {
            [selectedOption.name]: selectedOption.data
        };

        onApplyFilter?.(nextData);
        setOpen(false);
    }

    function handleClearFilter()
    {
        clearFilter();
        onClearFilter?.(originalData);
        setOpen(false);
    }

    return (
        <div className="filtroPkmMasUsadosComponent-wrapper" ref={wrapperRef}>
            
            {/* Boton Filtros */}
            <button
                type="button"
                className={`filtroPkmMasUsadosComponent-toggle${open ? " isOpen" : ""}`}
                onClick={open ? () => setOpen(false) : openFilter}
                aria-expanded={open}
                aria-haspopup="dialog"
                title="Filtrar Pokémon"
            >

                <span className="filtroPkmMasUsadosComponent-toggleText">Filtrar Pokémon</span>
                <FaFilter className="filtroPkmMasUsadosComponent-toggleIcon" aria-hidden="true" />

            </button>

            {/* Modal del Filtro */}
            {open && (
                <div className="filtroPkmMasUsadosComponent-popup" role="dialog" aria-label="Filtrar Pokémon">
                    
                    {/* Bloque Superior: Titulo + Total + Boton Cerrar PopUp */}
                    <div className="filtroPkmMasUsadosComponent-drawerHeader">
                        
                        {/* Titulo + Total Filtrados */}
                        <div className="filtroPkmMasUsadosComponent-drawerHeaderText">
                            <span className="filtroPkmMasUsadosComponent-drawerTitle">Filtrar Pokémon</span>
                            <span className="filtroPkmMasUsadosComponent-drawerSubtitle">
                                {formatNumberWithDots(filteredOptions.length)} {Number(filteredOptions.length) === 1 ? "Pokémon encontrado" : "Pokémon encontrados"}
                            </span>
                        </div>
                       
                        {/* Boton cerrar Filtro */}
                        <button
                            type="button"
                            className="filtroPkmMasUsadosComponent-close"
                            onClick={() => setOpen(false)}
                            aria-label="Cerrar filtros"
                            title="Cerrar filtros"
                        >
                            <FiX className="filtroPkmMasUsadosComponent-closeIcon" aria-hidden="true" />
                        </button>

                    </div>

                    {/* Input para acotar las opciones de Pokémon */}
                    <div className="filtroPkmMasUsadosComponent-searchRow">

                        {/* Titulo */}
                        <div className="filtroPkmMasUsadosComponent-fieldSelectTitle">
                            Filtrar opciones
                        </div>

                        {/* Input */}
                        <div className="filtroPkmMasUsadosComponent-inputWrap">
                            
                            {/* Input de Texto */}
                            <input
                                type="search"
                                value={searchText}
                                onChange={handleSearchChange}
                                placeholder="Buscar Pokémon..."
                                autoFocus
                                autoComplete="off"
                                aria-label="Buscar Pokémon en la lista"
                            />

                            {/* Boton Limpiar */}
                            {searchText ? (
                                <button
                                    type="button"
                                    className="filtroPkmMasUsadosComponent-inputClear"
                                    onClick={clearFilter}
                                    aria-label="Limpiar búsqueda"
                                    title="Limpiar búsqueda"
                                >
                                    <FiX aria-hidden="true" />
                                </button>
                            ) : null}

                        </div>

                    </div>

                    {/* Lista de Opciones */}
                    <div className="filtroPkmMasUsadosComponent-optionsWrapper">
                        <div className="filtroPkmMasUsadosComponent-options" role="listbox">
                            {filteredOptions.length > 0 ? filteredOptions.map((option) => (
                                <button
                                    type="button"
                                    key={option.name}
                                    className={`filtroPkmMasUsadosComponent-option${normalizeText(option.name) === normalizeText(activePokemonName) ? " isActive" : ""}`}
                                    onClick={() => handleSelect(option)}
                                    disabled={normalizeText(option.name) === normalizeText(activePokemonName)}
                                    role="option"
                                    title={option.displayTitle}
                                >
                                    {renderHighlightedLabel(option.baseLabel, searchText)}
                                    {renderGenderIcon(option.gender)}
                                </button>
                            )) : (
                                <span className="filtroPkmMasUsadosComponent-empty">No hay coincidencias</span>
                            )}
                        </div>
                    </div>

                    {/* Botones Aplicar y Limpiar Filtros */}
                    <div className="filtroPkmMasUsadosComponent-ApplyClearActions">

                        {/* Boton Aplicar Filtros */}
                        <button
                            type="button"
                            className="filtroPkmMasUsadosComponent-filterApply"
                            onClick={applyFilter}
                            disabled={!selectedOptionName || normalizeText(selectedOptionName) === normalizeText(activePokemonName)}
                            title={!selectedOptionName
                                ? "Elige un Pokémon"
                                : normalizeText(selectedOptionName) === normalizeText(activePokemonName)
                                    ? "El Pokémon elegido ya está filtrado"
                                    : "Filtrar Pokémon"}
                        >
                            FILTRAR
                        </button>

                        {/* Boton Limpiar Filtros */}
                        <button
                            type="button"
                            className="filtroPkmMasUsadosComponent-filterClear"
                            onClick={handleClearFilter}
                            title="Limpiar Filtros"
                        >
                            LIMPIAR FILTROS
                        </button>

                    </div>

                </div>
            )}

        </div>
    );

}