//** src\CompetidexComponents\NavBarPkm\NavBarPkm.js

import React, { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";
import {
  ROUTES,
  pokemonRoute,
  itemRoute,
  abilityRoute,
  moveRoute,
  pkmMasUsadosRoute,
  advancedPokemonSearchRoute
} from "../../utils/competidexRoutes";
import { ADVANCED_SEARCH_SESSION_STORAGE_KEY, SMOGON_LOGO } from "../../utils/competidexMeta";
import { preloadCachedImage } from "../../utils/competidexImgCache";
import { useItems } from "../ItemsComponents/ItemsProvider";
import { useAbilities } from "../HabilidadesComponents/AbilitiesProvider";
import { useMoves } from "../MovimientosComponents/MovesProvider";
import { usePokemon } from "../PokemonComponents/PokemonProvider";
import { CACHE_VERSION as ITEMS_CACHE_VERSION } from "../ItemsComponents/itemCache";
import { CACHE_VERSION as ABILITIES_CACHE_VERSION } from "../HabilidadesComponents/abilityCache";
import { CACHE_VERSION as MOVES_CACHE_VERSION } from "../MovimientosComponents/moveCache";
import { CACHE_VERSION as POKEMON_CACHE_VERSION } from "../PokemonComponents/pokemonCache";
import Titulo from "../Titulo/Titulo";
import Configuracion from "../ConfiguracionComponents/Configuracion";
import PokedexSelector from "../PokedexComponents/PokedexSelector/PokedexSelector";
import "./NavBarPkm.css";

function getLastAdvancedPokemonSearchRoute()
{
    const fallbackRoute = advancedPokemonSearchRoute();

    if(typeof window === "undefined" || !window.sessionStorage)
    {
        return fallbackRoute;
    }

    try
    {
        const rawValue = window.sessionStorage.getItem(ADVANCED_SEARCH_SESSION_STORAGE_KEY);
        const parsedValue = rawValue ? JSON.parse(rawValue) : {};
        const storedPokemonRoute = String(parsedValue?.pokemon || "");

        return storedPokemonRoute.startsWith(fallbackRoute) ? storedPokemonRoute : fallbackRoute;

    }catch(e)
    {
        return fallbackRoute;
    }
}

function getNavButtonTitle(title)
{
    const titleNormalized = String(title || "").trim();

    return `Ir al Módulo "${titleNormalized}"`;
}

export default function NavBarPkm()
{
    // Fuerza re-render del navbar cuando cambia la ruta
    const location = useLocation();
    const pathname = String(location.pathname || "");
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() =>
    {
        preloadCachedImage(SMOGON_LOGO);
    }, []);

    useEffect(() =>
    {
        setMobileOpen(false);
    }, [pathname]);

    useEffect(() =>
    {
        const prevOverflow = document.body.style.overflow;
        if(mobileOpen)
        {
            document.body.style.overflow = "hidden";
        }

        return () => {
            document.body.style.overflow = prevOverflow;
        };

    }, [mobileOpen]);

    useEffect(() =>
    {
        function onResize()
        {
            if(window.innerWidth > 1680)
            {
                setMobileOpen(false);
            }
        }

        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
        
    }, []);


    const { getItemSlug } = useItems();
    const { getAbilitySlug } = useAbilities();
    const { getMoveSlug } = useMoves();
    const { getPokemonSlug } = usePokemon();


    // ------------- ITEMS/OBJETOS - INICIO ------------- 
    let lastItemSlug = "";
    let lastItemKey = "";
    try { lastItemSlug = (sessionStorage.getItem(`items:lastSlug:${ITEMS_CACHE_VERSION}`) || "").trim().toLowerCase(); } catch (e) {}
    try { lastItemKey = (sessionStorage.getItem(`items:lastKey:${ITEMS_CACHE_VERSION}`) || "").trim().toLowerCase(); } catch (e) {}

    const safeItemSlug = lastItemKey
        ? (getItemSlug(lastItemKey) || lastItemSlug || lastItemKey)
        : lastItemSlug;

    const toItem = safeItemSlug
        ? itemRoute(encodeURIComponent(safeItemSlug))
        : itemRoute();
    // ------------- ITEMS/OBJETOS - FIN ------------- 


    // ------------- HABILIDADES - INICIO ------------- 
    let lastHabSlug = "";
    let lastHabKey = "";
    try { lastHabSlug = (sessionStorage.getItem(`abilities:lastSlug:${ABILITIES_CACHE_VERSION}`) || "").trim().toLowerCase(); } catch (e) {}
    try { lastHabKey = (sessionStorage.getItem(`abilities:lastKey:${ABILITIES_CACHE_VERSION}`) || "").trim().toLowerCase(); } catch (e) {}

    const safeHabSlug = lastHabKey
        ? (getAbilitySlug(lastHabKey) || lastHabSlug || lastHabKey)
        : lastHabSlug;

    const toHab = safeHabSlug
        ? abilityRoute(encodeURIComponent(safeHabSlug))
        : abilityRoute();
    // ------------- HABILIDADES - FIN ------------- 


    // ------------- MOVIMIENTOS - INICIO ------------- 
    let lastMovSlug = "";
    let lastMovKey = "";
    try { lastMovSlug = (sessionStorage.getItem(`moves:lastSlug:${MOVES_CACHE_VERSION}`) || "").trim().toLowerCase(); } catch (e) {}
    try { lastMovKey = (sessionStorage.getItem(`moves:lastKey:${MOVES_CACHE_VERSION}`) || "").trim().toLowerCase(); } catch (e) {}

    const safeMovSlug = lastMovKey
        ? (getMoveSlug(lastMovKey) || lastMovSlug || lastMovKey)
        : lastMovSlug;

    const toMov = safeMovSlug
        ? moveRoute(encodeURIComponent(safeMovSlug))
        : moveRoute();
    // ------------- MOVIMIENTOS - FIN ------------- 


    // ------------- POKÉMON - INICIO ------------- 
    let lastPokeSlug = "";
    let lastPokeKey = "";
    try { lastPokeSlug = (sessionStorage.getItem(`pokemon:lastSlug:${POKEMON_CACHE_VERSION}`) || "").trim().toLowerCase(); } catch (e) {}
    try { lastPokeKey = (sessionStorage.getItem(`pokemon:lastKey:${POKEMON_CACHE_VERSION}`) || "").trim().toLowerCase(); } catch (e) {}

    const safePokeSlug = lastPokeKey
        ? (getPokemonSlug(lastPokeKey) || lastPokeSlug || lastPokeKey)
        : lastPokeSlug;

    const toPokemon = safePokeSlug
        ? pokemonRoute(encodeURIComponent(safePokeSlug))
        : pokemonRoute();
    // ------------- POKÉMON - FIN ------------- 


    // Agrega estilo focus dependiendo en que Componente estoy parado
    const isItemSection = (pathname === `/${ROUTES.ITEM}`) || (pathname.startsWith(`/${ROUTES.ITEM}/`));
    const isAbilitySection = (pathname === `/${ROUTES.ABILITY}`) || (pathname.startsWith(`/${ROUTES.ABILITY}/`));
    const isMoveSection = (pathname === `/${ROUTES.MOVE}`) || (pathname.startsWith(`/${ROUTES.MOVE}/`));
    const isPokemonSection = (pathname === `/${ROUTES.POKEMON}`) || (pathname.startsWith(`/${ROUTES.POKEMON}/`));
    const isPokedexSection = (pathname === `/${ROUTES.POKEDEX}`) || (pathname.startsWith(`/${ROUTES.POKEDEX}/`));
    const isCalculatorSection = (pathname === `/${ROUTES.DYR_CALCULATOR}`);
    const isStatsCalculatorSection = (pathname === `/${ROUTES.STATS_PKM_CALCULATOR}`);
    const isPkmMasUsadosSection = (pathname === `/${ROUTES.PKM_MAS_USADOS}`) || (pathname.startsWith(`/${ROUTES.PKM_MAS_USADOS}/`));
    const isAdvancedPkmSearchSection = (pathname === `/${ROUTES.ADVANCED_SEARCH}`) || (pathname.startsWith(`/${ROUTES.ADVANCED_SEARCH}/`));
    const toAdvancedSearch = getLastAdvancedPokemonSearchRoute();

    const closeMobileMenu = () => setMobileOpen(false);

    return (
        <div className="navBarRoot">

            {/* Parte Superior: Menu - Titulo - Configuracion */}
            <div className="navBarTop">
                <div className="navBarTopLeft">
                    <button
                        type="button"
                        title="Abrir menú"
                        className="navMobileToggle navMobileToggleInline"
                        onClick={() => setMobileOpen(true)}
                        aria-label="Abrir menú"
                        aria-expanded={mobileOpen}
                    >
                        <FiMenu className="navMobileToggleIcon" />
                    </button>
                </div>

                <div className="navBarTopBrand">
                    <Titulo />
                </div>

                <div className="navBarTopRight">
                    <Configuracion />
                </div>
            </div>

            <div
                className={"navMobileOverlay" + (mobileOpen ? " open" : "")}
                onClick={closeMobileMenu}
                aria-hidden="true"
            />

            {/* Barra de Navegacon lateral para Pantallas Angostas */}
            <aside className={"navMobileDrawer" + (mobileOpen ? " open" : "")} aria-label="Navegación principal">
                
                {/* Boton Cerrar Menu Lateral */}
                <div className="navMobileDrawerHeader">
                    <span className="navMobileDrawerTitle">Menú</span>
                    <button
                        type="button"
                        title="Cerrar menú"
                        className="navMobileClose"
                        onClick={closeMobileMenu}
                        aria-label="Cerrar menú"
                    >
                        <FiX className="navMobileToggleIcon" />
                    </button>
                </div>

                {/* Botones Vista Componentes (En Pantallas Angostas)  */}
                <div className="navMobileLinks">
                    
                    <NavLink
                        to={toItem}
                        end={false}
                        className={"navBtn" + (isItemSection ? " active" : "")}
                        onClick={closeMobileMenu}
                        title={getNavButtonTitle("Objetos")}
                    >
                        Objetos
                    </NavLink>

                    <NavLink
                        to={toHab}
                        end={false}
                        className={"navBtn" + (isAbilitySection ? " active" : "")}
                        onClick={closeMobileMenu}
                        title={getNavButtonTitle("Habilidades")}
                    >
                        Habilidades
                    </NavLink>

                    <NavLink
                        to={toMov}
                        end={false}
                        className={"navBtn" + (isMoveSection ? " active" : "")}
                        onClick={closeMobileMenu}
                        title={getNavButtonTitle("Movimientos")}
                    >
                        Movimientos
                    </NavLink>

                    <NavLink
                        to={toPokemon}
                        className={"navBtn" + (isPokemonSection ? " active" : "")}
                        onClick={closeMobileMenu}
                        title={getNavButtonTitle("Pokémon")}
                    >
                        Pokémon
                    </NavLink>

                    <div>
                        <PokedexSelector
                            className={"navBtn" + (isPokedexSection ? " active" : "")}
                            mobileFlyout={true}
                        />
                    </div>

                    <NavLink
                        to={ROUTES.DYR_CALCULATOR}
                        className={"navBtn" + (isCalculatorSection ? " active" : "")}
                        onClick={closeMobileMenu}
                        title={getNavButtonTitle("Calculadora de Debilidades y Resistencias")}
                    >
                        Calculadora de Debilidades y Resistencias
                    </NavLink>

                    <NavLink
                        to={ROUTES.STATS_PKM_CALCULATOR}
                        className={"navBtn" + (isStatsCalculatorSection ? " active" : "")}
                        onClick={closeMobileMenu}
                        title={getNavButtonTitle("Calculadora de Características")}
                    >
                        Calculadora de Características
                    </NavLink>

                    <NavLink
                        to={pkmMasUsadosRoute()}
                        className={"navBtn" + (isPkmMasUsadosSection ? " active" : "")}
                        onClick={closeMobileMenu}
                        title={getNavButtonTitle("Pokémon Más Usados")}
                    >
                        <span className="navBarComponent-pkmMasUsadosLinkContent">
                            
                            {/* Titulo */}
                            <span>Pokémon Más Usados</span>

                            {/* Logo */}
                            <img
                                className="navBarComponent-smogonLogo"
                                src={SMOGON_LOGO}
                                alt="Logo de Smogon"
                                title="Logo de Smogon"
                            />

                        </span>
                    </NavLink>

                    <NavLink
                        to={toAdvancedSearch}
                        className={"navBtn ultimoNavBtn" + (isAdvancedPkmSearchSection ? " active" : "")}
                        onClick={closeMobileMenu}
                        title={getNavButtonTitle("Buscador Avanzado")}
                    >
                        Buscador Avanzado
                    </NavLink>
                    
                </div>

            </aside>

            {/* Bootones Vista Componentes (En Pantallas grandes) */}
            <div className="navBarDesktop">
                
                <NavLink
                    to={toItem}
                    end={false}
                    className={"navBtn" + (isItemSection ? " active" : "")}
                    title={getNavButtonTitle("Objetos")}
                >
                    Objetos
                </NavLink>

                <NavLink
                    to={toHab}
                    end={false}
                    className={"navBtn" + (isAbilitySection ? " active" : "")}
                    title={getNavButtonTitle("Habilidades")}
                >
                    Habilidades
                </NavLink>

                <NavLink
                    to={toMov}
                    end={false}
                    className={"navBtn" + (isMoveSection ? " active" : "")}
                    title={getNavButtonTitle("Movimientos")}
                >
                    Movimientos
                </NavLink>

                <NavLink
                    to={toPokemon}
                    className={"navBtn" + (isPokemonSection ? " active" : "")}
                    title={getNavButtonTitle("Pokémon")}
                >
                    Pokémon
                </NavLink>

                <div>
                    <PokedexSelector className={"navBtn" + (isPokedexSection ? " active" : "")} />
                </div>

                <NavLink
                    to={ROUTES.DYR_CALCULATOR}
                    className={"navBtn" + (isCalculatorSection ? " active" : "")}
                    title={getNavButtonTitle("Calculadora de Debilidades y Resistencias")}
                >
                    Calculadora de Debilidades y Resistencias
                </NavLink>

                <NavLink
                    to={ROUTES.STATS_PKM_CALCULATOR}
                    className={"navBtn" + (isStatsCalculatorSection ? " active" : "")}
                    title={getNavButtonTitle("Calculadora de Características")}
                >
                    Calculadora de Características
                </NavLink>

                <NavLink
                    to={pkmMasUsadosRoute()}
                    className={"navBtn" + (isPkmMasUsadosSection ? " active" : "")}
                    title={getNavButtonTitle("Pokémon Más Usados")}
                >
                    <span className="navBarComponent-pkmMasUsadosLinkContent">
                        
                        {/* Titulo */}
                        <span>Pokémon Más Usados</span>

                        {/* Logo */}
                        <img
                            className="navBarComponent-smogonLogo"
                            src={SMOGON_LOGO}
                            alt="Logo de Smogon"
                            title="Logo de Smogon"
                        />

                    </span>
                </NavLink>

                <NavLink
                    to={toAdvancedSearch}
                    className={"navBtn ultimoNavBtn" + (isAdvancedPkmSearchSection ? " active" : "")}
                    title={getNavButtonTitle("Buscador Avanzado")}
                >
                    Buscador Avanzado
                </NavLink>

            </div>

        </div>
    );

}