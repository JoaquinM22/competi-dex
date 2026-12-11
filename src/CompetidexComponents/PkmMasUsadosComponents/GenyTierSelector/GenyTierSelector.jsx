//** src\CompetidexComponents\PkmMasUsadosComponents\GenyTierSelector\GenyTierSelector.jsx

import React, { useEffect, useMemo, useRef, useState } from "react";
import { RiArrowDownSFill } from "react-icons/ri";
import { preloadCachedImage } from "../../../utils/competidexImgCache";
import "./GenyTierSelector.css";

export default function GenyTierSelector({
    generations = [],
    initialFormatKey = "",
    onApply
})
{
    const [selectedGenerationKey, setSelectedGenerationKey] = useState("");
    const [selectedTierKey, setSelectedTierKey] = useState("");
    const [openSelect, setOpenSelect] = useState(null);
    const wrapperRef = useRef(null);
    const previousGenerationKeyRef = useRef(null);

    const normalizedGenerations = useMemo(() =>
    {
        const enabledGenerations = Array.isArray(generations)
            ? generations.filter((generation) => generation && typeof generation === "object" && String(generation.key || "").trim() && generation.enabled !== false)
            : [];

        return [...enabledGenerations].sort(
            (a, b) => Number(b.orderGen ?? 0) - Number(a.orderGen ?? 0)
        );
    }, [generations]);

    const selectedGeneration = normalizedGenerations.find(
        (generation) => String(generation.key) === String(selectedGenerationKey)
    ) || normalizedGenerations[0] || null;

    const tiers = useMemo(() =>
    {
        const enabledTiers = Array.isArray(selectedGeneration?.tierOptions)
            ? selectedGeneration.tierOptions.filter((tier) => tier && typeof tier === "object" && String(tier.key || "").trim() && tier.enabled !== false)
            : [];

        return [...enabledTiers].sort((a, b) =>
        {
            const orderA = Number.isFinite(Number(a.orderTier))
                ? Number(a.orderTier)
                : -Infinity;

            const orderB = Number.isFinite(Number(b.orderTier))
                ? Number(b.orderTier)
                : -Infinity;

            return orderB - orderA;
        });
    }, [selectedGeneration]);

    const selectedTier = tiers.find(
        (tier) => String(tier.key) === String(selectedTierKey)
    ) || tiers[0] || null;

    const hasGenerationOptions = normalizedGenerations.length > 0;
    const hasTierOptions = tiers.length > 0;
    const emptyOption = { key: "__empty__", labelEs: "-" };

    useEffect(() =>
    {
        const generationIcons = normalizedGenerations
            .map((generation) => String(generation?.icon || "").trim())
            .filter(Boolean);

        generationIcons.forEach((icon) =>
        {
            preloadCachedImage(icon);
        });

    }, [normalizedGenerations]);

    useEffect(() =>
    {
        if(!selectedGenerationKey && normalizedGenerations[0])
        {
            const match = String(initialFormatKey || "").match(/^gen(\d+)(.+)\.json$/i);
            const savedGeneration = normalizedGenerations.find(
                (generation) => generation.key === match?.[1]
            );

            setSelectedGenerationKey(String(
                savedGeneration?.key || normalizedGenerations[0].key
            ));
        }
    }, [normalizedGenerations, selectedGenerationKey, initialFormatKey]);

    useEffect(() =>
    {
        if(!selectedGenerationKey)
        {
            return;
        }

        const generationChanged = previousGenerationKeyRef.current !== selectedGenerationKey;

        if(!generationChanged)
        {
            return;
        }

        const nextTier = tiers[0] || null;
        const isInitialSelection = previousGenerationKeyRef.current === null;

        const savedTierKey = String(initialFormatKey || "")
            .match(/^gen\d+(.+)\.json$/i)?.[1];

        const savedTier = isInitialSelection && savedTierKey
            ? tiers.find((tier) => tier.key === savedTierKey)
            : null;

        previousGenerationKeyRef.current = selectedGenerationKey;
        setSelectedTierKey(String(savedTier?.key || nextTier?.key || ""));
    }, [selectedGenerationKey, tiers, initialFormatKey]);

    useEffect(() =>
    {
        function handlePointerDown(event)
        {
            if(wrapperRef.current && !wrapperRef.current.contains(event.target))
            {
                setOpenSelect(null);
            }
        }

        document.addEventListener("pointerdown", handlePointerDown);
        return () => document.removeEventListener("pointerdown", handlePointerDown);
    }, []);

    function getGenerationLabel(generation)
    {
        return generation?.labelEs || generation?.label || `Generación ${generation?.key || ""}`;
    }

    function getTierLabel(tier)
    {
        if(!tier) return "Seleccionar tier";
        return (tier.labelEs || tier.key);
    }

    function handleApply()
    {
        if(!selectedGeneration || !selectedTier) return;

        const key = `gen${selectedGeneration.key}${selectedTier.key}.json`;

        onApply?.({
            key,
            generation: selectedGeneration,
            tier: selectedTier
        });
    }

    const selectedFormatKey = selectedGeneration && selectedTier
        ? `gen${selectedGeneration.key}${selectedTier.key}.json`
        : "";
    const isCurrentFormat = !!selectedFormatKey && selectedFormatKey === String(initialFormatKey || "");

    function renderSelect(type, label, value, options, getLabel, onSelect)
    {
        const isOpen = openSelect === type;
        const hasOptions = options.length > 0;
        const displayOptions = hasOptions ? options : [emptyOption];
        const displayValue = hasOptions ? value : emptyOption;

        return (
            <div className="genyTierSelectorComponent-selectWrapper">
                
                {/* Titulo */}
                <span className="genyTierSelectorComponent-label">
                    {label} <span className="genyTierSelectorComponent-optionCount">({hasOptions ? options.length : 0})</span>
                </span>
                
                {/* Opcion Seleccionada */}
                <button
                    type="button"
                    className={`genyTierSelectorComponent-selectButton${isOpen ? " isOpen" : ""}${hasOptions ? "" : " isDisabled"}`}
                    onClick={() => hasOptions && setOpenSelect(isOpen ? null : type)}
                    aria-expanded={isOpen}
                    disabled={!hasOptions}
                    title={hasOptions ? `Ver opciones de: ${label}` : "No hay opciones disponibles"}
                >

                    {/* Valor Seleccionado */}
                    <span className="genyTierSelectorComponent-selectValue">
                        {type === "generation" && displayValue?.icon && (
                            <img
                                src={displayValue.icon}
                                alt=""
                                className="genyTierSelectorComponent-generationIcon"
                            />
                        )}
                        {getLabel(displayValue)}
                    </span>
                    
                    {/* Flecha */}
                    <span className={`genyTierSelectorComponent-caret${isOpen ? " isOpen" : ""}`}>
                        <RiArrowDownSFill />
                    </span>
                
                </button>

                {/* Desplegable de Opciones */}
                {isOpen && (
                    <div className="genyTierSelectorComponent-menu" role="listbox">
                        <div className="genyTierSelectorComponent-menuBody">
                            {displayOptions.map((option) =>
                            {
                                const selected = String(option.key) === String(value?.key);

                                return (
                                    <button
                                        type="button"
                                        key={option.key}
                                        className={`genyTierSelectorComponent-option${selected ? " selected" : ""}`}
                                        onClick={() =>
                                        {
                                            if(!hasOptions) return;

                                            onSelect(option);
                                            setOpenSelect(null);
                                        }}
                                        role="option"
                                        aria-selected={selected}
                                        disabled={!hasOptions}
                                        title={hasOptions ? getLabel(option) : "No hay opciones disponibles"}
                                    >
                                        <span className="genyTierSelectorComponent-optionValue">
                                            {type === "generation" && option?.icon && (
                                                <img
                                                    src={option.icon}
                                                    alt=""
                                                    className="genyTierSelectorComponent-generationIcon"
                                                />
                                            )}
                                            {getLabel(option)}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

            </div>
        );
    }

    return (
        <div className="genyTierSelectorComponent" ref={wrapperRef}>
            
            {/* Selector de Generación */}
            {renderSelect(
                "generation",
                "Generación",
                selectedGeneration,
                hasGenerationOptions ? normalizedGenerations : [],
                getGenerationLabel,
                (generation) => setSelectedGenerationKey(String(generation.key))
            )}

            {/* Selector de Tier */}
            {renderSelect(
                "tier",
                "Tier",
                selectedTier,
                hasTierOptions ? tiers : [],
                getTierLabel,
                (tier) => setSelectedTierKey(String(tier.key))
            )}

            {/* Botón de Aplicar */}
            <button
                type="button"
                className="genyTierSelectorComponent-applyButton"
                onClick={handleApply}
                disabled={!hasGenerationOptions || !hasTierOptions || isCurrentFormat}
                title={!hasGenerationOptions || !hasTierOptions
                    ? "No hay opciones disponibles"
                    : isCurrentFormat
                        ? "Este formato ya está aplicado"
                        : "Aplicar filtros"}
            >
                APLICAR
            </button>

        </div>
    );

}