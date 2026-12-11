//** src\CompetidexComponents\PkmMasUsadosComponents\ListaPkmMasUsadosPaginada\ListaPkmMasUsadosPaginada.jsx

import React, { useEffect, useMemo, useRef, useState } from "react";
import { RiArrowDownSFill } from "react-icons/ri";
import { MdOutlineNavigateBefore, MdOutlineNavigateNext } from "react-icons/md";
import { ERROR_404_SPRITE_IMG, formatNumberWithDots } from "../../../utils/competidexMeta";
import TarjetaPkmMasUsado from "../TarjetaPkmMasUsado/TarjetaPkmMasUsado";
import FiltroPkmMasUsados from "../FiltroPkmMasUsados/FiltroPkmMasUsados";
import "./ListaPkmMasUsadosPaginada.css";

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

export default function ListaPkmMasUsadosPaginada({
    pokemonData = {},
    emptyText = "No hay Pokémon para mostrar"
})
{
    const [page, setPage] = useState(1);
    const [jumpPageInput, setJumpPageInput] = useState("1");
    const [currentPageSize, setCurrentPageSize] = useState(10);
    const [openPageSize, setOpenPageSize] = useState(false);
    const [visiblePokemonData, setVisiblePokemonData] = useState(pokemonData);
    const pageSizeDropdownRef = useRef(null);

    useEffect(() =>
    {
        setVisiblePokemonData(pokemonData);
    }, [pokemonData]);

    const pokemonList = useMemo(() => (
        Object.entries(visiblePokemonData || {})
            .map(([name, data]) => ({ ...(data || {}), name }))
    ), [visiblePokemonData]);

    const activePokemonName = pokemonList.length === 1 ? pokemonList[0].name : "";

    const totalPages = Math.max(1, Math.ceil(pokemonList.length / currentPageSize));

    const pageItems = useMemo(() =>
    {
        const start = (page - 1) * currentPageSize;
        return pokemonList.slice(start, start + currentPageSize);
    }, [pokemonList, page, currentPageSize]);

    useEffect(() =>
    {
        setPage((currentPage) => Math.min(Math.max(1, currentPage), totalPages));
        setJumpPageInput((currentPage) => String(Math.min(Math.max(1, Number(currentPage) || 1), totalPages)));
    }, [totalPages]);

    useEffect(() =>
    {
        setPage(1);
        setJumpPageInput("1");
    }, [visiblePokemonData]);

    useEffect(() =>
    {
        function handlePointerDown(event)
        {
            if(pageSizeDropdownRef.current && !pageSizeDropdownRef.current.contains(event.target))
            {
                setOpenPageSize(false);
            }
        }

        document.addEventListener("mousedown", handlePointerDown);
        return () => document.removeEventListener("mousedown", handlePointerDown);
    }, []);

    function goToPage(nextPage)
    {
        const numericPage = Number(nextPage);
        if(!Number.isFinite(numericPage)) return;

        const next = Math.min(totalPages, Math.max(1, numericPage));
        setPage(next);
        setJumpPageInput(String(next));
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function handleJumpInputChange(event)
    {
        const digits = String(event.target.value || "").replace(/[^\d]/g, "");
        if(!digits)
        {
            setJumpPageInput("");
            return;
        }

        setJumpPageInput(String(Math.min(totalPages, Math.max(1, Number(digits)))));
    }

    function handlePageSizeChange(size)
    {
        setCurrentPageSize(size);
        setPage(1);
        setJumpPageInput("1");
        setOpenPageSize(false);
    }

    function renderPagination(suffix = "")
    {
        const isTop = suffix === "-arriba";

        return (
            <div className={`vistaPkmMasUsadosComponent-paginationBlock${suffix}`}>
                
                {/* Paginación */}
                <div className={`vistaPkmMasUsadosComponent-footer${isTop ? " vistaPkmMasUsadosComponent-footer-arriba" : ""}`}>
                    
                    {/* Boton Pagina Anterior */}
                    <button
                        type="button"
                        className="vistaPkmMasUsadosComponent-btn vistaPkmMasUsadosComponent-btnIcon"
                        onClick={() => goToPage(page - 1)}
                        disabled={page <= 1}
                        aria-label="Anterior"
                        title="Anterior"
                    >
                        <MdOutlineNavigateBefore aria-hidden="true" className="vistaPkmMasUsadosComponent-icon" />
                    </button>

                    {/* Info Pagina */}
                    <div className="vistaPkmMasUsadosComponent-pageInfo">
                        <span>Página</span>
                        <span className="vistaPkmMasUsadosComponent-pageCountNumber">{formatNumberWithDots(page)}</span>
                        <span>de</span>
                        <span className="vistaPkmMasUsadosComponent-pageCountNumber">{formatNumberWithDots(totalPages)}</span>
                    </div>

                    {/* Boton Pagina Siguiente */}
                    <button
                        type="button"
                        className="vistaPkmMasUsadosComponent-btn vistaPkmMasUsadosComponent-btnIcon"
                        onClick={() => goToPage(page + 1)}
                        disabled={page >= totalPages}
                        aria-label="Siguiente"
                        title="Siguiente"
                    >
                        <MdOutlineNavigateNext aria-hidden="true" className="vistaPkmMasUsadosComponent-icon" />
                    </button>

                </div>

                {/* Salto de página */}
                <div className={`vistaPkmMasUsadosComponent-jumpRow${isTop ? " vistaPkmMasUsadosComponent-jumpRow-arriba" : ""}`}>
                    
                    {/* Texto */}
                    <span className="vistaPkmMasUsadosComponent-jumpLabel">Ir a página</span>
                    
                    {/* Input Numerico de Nro de Pagina */}
                    <input
                        type="search"
                        inputMode="numeric"
                        value={jumpPageInput}
                        onChange={handleJumpInputChange}
                        onKeyDown={(event) => event.key === "Enter" && goToPage(jumpPageInput)}
                        className="vistaPkmMasUsadosComponent-numberInput"
                        min="1"
                        step={1}
                        pattern="[0-9]*"
                        enterKeyHint="done"
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        max={totalPages}
                        aria-label={`Ir a una página entre 1 y ${totalPages}`}
                        title={`Ir a una página entre 1 y ${totalPages}`}
                    />
                    
                    {/* Botón Confirmar Salto de Pagina */}
                    <button
                        type="button"
                        className="vistaPkmMasUsadosComponent-btn"
                        onClick={() => goToPage(jumpPageInput)}
                        disabled={!jumpPageInput || Number(jumpPageInput) < 1 || Number(jumpPageInput) > totalPages}
                        aria-label="Confirmar salto de página"
                        title="Confirmar salto de página"
                    >
                        Ir
                    </button>
                
                </div>

            </div>
        );
    }

    return (
        <section className="vistaPkmMasUsadosComponent-listaPaginada">
            
            {/* Bloque Superior */}
            <div className="vistaPkmMasUsadosComponent-toolbar">
                
                {/* Bloque de Paginación + Salto de Pagina */}
                {renderPagination("-arriba")}

                {/* Selector de Tamaño de Página */}
                <div className="vistaPkmMasUsadosComponent-pageSizeSelectWrap" ref={pageSizeDropdownRef}>
                    
                    {/* Texto 1 */}
                    <span className="vistaPkmMasUsadosComponent-pageSizeLabel">Mostrar</span>
                    
                    {/* Selector de Paginacion */}
                    <div className="vistaPkmMasUsadosComponent-pageSizePickWrap">
                        
                        {/* Boton Selector que abre la lista de opciones */}
                        <button
                            type="button"
                            className={`vistaPkmMasUsadosComponent-pageSizePick${openPageSize ? " isOpen" : ""}`}
                            onClick={() => setOpenPageSize((open) => !open)}
                            aria-haspopup="listbox"
                            aria-expanded={openPageSize}
                            aria-label="Cantidad de Pokémon por página"
                            title="Cantidad de Pokémon por página"
                        >
                            {/* Tamaño de Pagina Actual */}
                            <span className="vistaPkmMasUsadosComponent-pageSizePickText">{currentPageSize}</span>
                            
                            {/* Flecha del Selector */}
                            <span className={`vistaPkmMasUsadosComponent-pageSizePickCaret${openPageSize ? " isOpen" : ""}`} aria-hidden="true">
                                <RiArrowDownSFill />
                            </span>

                        </button>

                        {/* Lista de Opciones */}
                        {openPageSize && (
                            <div className="vistaPkmMasUsadosComponent-pageSizeList" role="listbox" aria-label="Cantidad de Pokémon por página">
                                {PAGE_SIZE_OPTIONS.map((size) => (
                                    <button
                                        key={size}
                                        type="button"
                                        className={`vistaPkmMasUsadosComponent-pageSizeOption${size === currentPageSize ? " selected" : ""}`}
                                        onClick={() => handlePageSizeChange(size)}
                                        role="option"
                                        aria-selected={size === currentPageSize}
                                        data-selected={size === currentPageSize ? "1" : "0"}
                                    >
                                        {size}
                                    </button>
                                ))}
                            </div>
                        )}

                    </div>

                    {/* Texto 2 */}
                    <span className="vistaPkmMasUsadosComponent-pageSizeLabel">Pokémon por página</span>

                </div>

                {/* Total de Pokémon */}
                <div className="vistaPkmMasUsadosComponent-count">
                    <span className="vistaPkmMasUsadosComponent-pageCountNumber">{formatNumberWithDots(pokemonList.length)}</span>{" "}
                    Pokémon {pokemonList.length === 1 ? "encontrado" : "encontrados"}
                </div>

                <div className="vistaPkmMasUsadosComponent-toolbarFilter">
                    <FiltroPkmMasUsados
                        pokemonData={pokemonData}
                        activePokemonName={activePokemonName}
                        onApplyFilter={setVisiblePokemonData}
                        onClearFilter={setVisiblePokemonData}
                    />
                </div>

            </div>

            {/* Lista de Pokémon */}
            <div className="vistaPkmMasUsadosComponent-grid">

                {/* Tarjetas Pokemon */}
                {pageItems.length > 0 ? (
                    <>
                       {pageItems.map((pokemon, index) => (
                            <TarjetaPkmMasUsado
                                key={pokemon.name || pokemon.apiKeyPokeAPI || `pokemon-${page}-${index}`}
                                pokemon={pokemon}
                            />
                        ))}
                    </>
                ) : (
                    <>
                        {/* Ningun Pokemon encontrado */}
                        <div className="vistaPkmMasUsadosComponent-emptyState">
                            
                            <img
                                className="vistaPkmMasUsadosComponent-emptyStateSprite"
                                src={ERROR_404_SPRITE_IMG}
                                alt="No se encontraron Pokémon para mostrar"
                            />
                            
                            <div className="vistaPkmMasUsadosComponent-emptyStateText-NOTFOUND">
                                NOT FOUND
                            </div>

                            <br />
                            
                            <div className="vistaPkmMasUsadosComponent-emptyStateText">
                                {emptyText}
                            </div>

                        </div>
                    </>
                )} 

            </div>

            {/* Bloque Inferior */}
            <div className="vistaPkmMasUsadosComponent-paginationDock">
                {renderPagination()}
            </div>

        </section>
    );

}