//** src\CompetidexComponents\SharedComponents\BuscadorCoincidencias\BuscadorCoincidencias.jsx

import React from "react";
import { IoIosArrowUp, IoIosArrowDown } from "react-icons/io";
import "./BuscadorCoincidencias.css";

export default function BuscadorCoincidencias({
    title = "Buscar",
    value = "",
    onChange,
    onNavigate,
    onClear,
    matchCount = 0,
    matchIndex = 0,
    placeholder = "Escribí un nombre... (Enter = siguiente)",
    inputRef,
    name = "coincidencias-search"
})
{
    const hasMatches = Number(matchCount) > 0;
    const displayedIndex = hasMatches
        ? Math.min(Math.max(Number(matchIndex) || 0, 0), Number(matchCount) - 1) + 1
        : 0;

    function handleKeyDown(event)
    {
        if(event.key === "Enter")
        {
            event.preventDefault();
            onNavigate?.(event.shiftKey ? -1 : 1);
        }

        if(event.key === "Escape")
        {
            event.preventDefault();
            onClear?.();
        }
    }

    return (
        <div className="buscadorCoincidenciasComponent-shell">
            <div className="buscadorCoincidenciasComponent-bar">
                
                <div className="buscadorCoincidenciasComponent-left">
                    
                    {/* Titulo */}
                    <span className="buscadorCoincidenciasComponent-label">{title}</span>

                    {/* Input Buscador */}
                    <input
                        inputMode="search"
                        enterKeyHint="search"
                        type="search"
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        name={name}
                        ref={inputRef}
                        className="buscadorCoincidenciasComponent-input"
                        value={value}
                        onChange={onChange}
                        onKeyDown={handleKeyDown}
                        placeholder={placeholder}
                    />

                </div>

                <div className="buscadorCoincidenciasComponent-right">
                    
                    {/* Contador de Coincidencias */}
                    <span className={`buscadorCoincidenciasComponent-count${hasMatches ? " has" : ""}`}>
                        {hasMatches ? `${displayedIndex}/${matchCount}` : "0/0"}
                    </span>

                    {/* Boton subir */}
                    <button
                        type="button"
                        className="buscadorCoincidenciasComponent-button"
                        onClick={() => onNavigate?.(-1)}
                        disabled={!hasMatches}
                        title="Anterior (Shift+Enter)"
                    >
                        <IoIosArrowUp />
                    </button>

                    {/* Boton Bajar */}
                    <button
                        type="button"
                        className="buscadorCoincidenciasComponent-button"
                        onClick={() => onNavigate?.(1)}
                        disabled={!hasMatches}
                        title="Siguiente (Enter)"
                    >
                        <IoIosArrowDown />
                    </button>

                    {/* Boton Limpiar */}
                    <button
                        type="button"
                        className="buscadorCoincidenciasComponent-button clear"
                        onClick={onClear}
                        disabled={!value}
                        title="Limpiar (Esc)"
                    >
                        Limpiar
                    </button>

                </div>

            </div>
        </div>
    );

}