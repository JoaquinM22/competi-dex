//** src\CompetidexComponents\PkmMasUsadosComponents\VistaPkmMasUsados.jsx

import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { usePokemon } from "../PokemonComponents/PokemonProvider";
import { SMOGON_LOGO } from "../../utils/competidexMeta";
import { preloadCachedImage } from "../../utils/competidexImgCache";
import FooterSmogon from "./FooterSmogon/FooterSmogon";
import "./VistaPkmMasUsados.css";
import {
    getCachedSmogonStatsFormatsMeta,
    getCachedSmogonSelectedFormatKey,
    setCachedSmogonSelectedFormatKey,
    getCachedSmogonHasAppliedFormat,
    setCachedSmogonHasAppliedFormat,
    getCachedSmogonPokemonData
} from "./smogonStatsCache";
import GenyTierSelector from "./GenyTierSelector/GenyTierSelector";
import ListaPkmMasUsadosPaginada from "./ListaPkmMasUsadosPaginada/ListaPkmMasUsadosPaginada";
import LoadingPkm from "../SharedComponents/LoadingPkm/LoadingPkm";
import {
    getSmogonFormatSearch,
    parseSmogonFormatKeyFromSearch
} from "./smogonStatsRoute";

export default function VistaPkmMasUsados()
{
    const { pokemonMap = {}, pokemonMapReady } = usePokemon();
    const [searchParams, setSearchParams] = useSearchParams();
    const urlFormatKey = parseSmogonFormatKeyFromSearch(`?${searchParams.toString()}`);
    const cachedHasAppliedFormat = getCachedSmogonHasAppliedFormat();
    const cachedSelectedFormatKey = getCachedSmogonSelectedFormatKey();
    const [formats, setFormats] = useState([]);
    const [selectedFormatKey, setSelectedFormatKey] = useState(
        urlFormatKey || (cachedHasAppliedFormat ? cachedSelectedFormatKey : "")
    );
    const [pokemonData, setPokemonData] = useState({});
    const [hasAppliedFormat, setHasAppliedFormat] = useState(
        cachedHasAppliedFormat || !!urlFormatKey
    );
    const [pokemonDataLoading, setPokemonDataLoading] = useState(
        (cachedHasAppliedFormat && !!cachedSelectedFormatKey) || !!urlFormatKey
    );
    const [pokemonRequestTick, setPokemonRequestTick] = useState(0);

    useEffect(() =>
    {
        preloadCachedImage(SMOGON_LOGO);
    }, []);

    const generations = formats.reduce((result, format) =>
    {
        const generation = result.find(
            (item) => item.key === format.generationKey
        );

        if(generation)
        {
            generation.tierOptions.push({
                key: format.tierKey,
                labelEs: format.tierLabelEs,
                orderTier: format.orderTier,
                enabled: format.enabled !== false
            });

        }else
        {
            result.push({
                key: format.generationKey,
                labelEs: format.generationLabelEs,
                icon: format.generationIcon,
                orderGen: format.orderGen,
                enabled: format.enabled !== false,
                tierOptions: [{
                    key: format.tierKey,
                    labelEs: format.tierLabelEs,
                    orderTier: format.orderTier,
                    enabled: format.enabled !== false
                }]
            });
        }

        return result;

    }, []);

    generations.sort((a, b) => Number(a.orderGen ?? 0) - Number(b.orderGen ?? 0));
    generations.forEach((generation) =>
    {
        generation.tierOptions.sort(
            (a, b) => Number(a.orderTier ?? 0) - Number(b.orderTier ?? 0)
        );
    });

    useEffect(() =>
    {
        let cancelled = false;

        async function loadSmogonFormats()
        {
            try
            {
                const resolvedFormats = await getCachedSmogonStatsFormatsMeta();

                if(!cancelled)
                {
                    setFormats(resolvedFormats);
                }
            
            }catch(error)
            {
                console.error("[Smogon] Error cargando los formatos:", error);
            }
        }

        loadSmogonFormats();

        return () => {
            cancelled = true;
        };

    }, []);

    useEffect(() =>
    {
        if(!urlFormatKey && selectedFormatKey && formats.some((format) => format.key === selectedFormatKey))
        {
            setSearchParams(getSmogonFormatSearch(selectedFormatKey), { replace: true });
            return;
        }

        if(!urlFormatKey || !formats.some((format) => format.key === urlFormatKey))
        {
            return;
        }

        if(selectedFormatKey !== urlFormatKey)
        {
            setHasAppliedFormat(true);
            setPokemonDataLoading(true);
            setSelectedFormatKey(urlFormatKey);
            setCachedSmogonSelectedFormatKey(urlFormatKey);
        }

    }, [formats, selectedFormatKey, urlFormatKey]);

    useEffect(() =>
    {
        if(!selectedFormatKey || !pokemonMapReady || !hasAppliedFormat)
        {
            return;
        }

        let cancelled = false;

        getCachedSmogonPokemonData(selectedFormatKey, pokemonMap)
        .then((pokemon) =>
        {
            if(!cancelled)
            {
                setPokemonData(pokemon);
            }
        })
        .catch((error) =>
        {
            console.error("[Smogon] Error cargando los Pokémon:", error);

            if(!cancelled)
            {
                setPokemonData({});
            }

        })
        .finally(() =>
        {
            if(!cancelled)
            {
                setPokemonDataLoading(false);
            }
        });

        return () =>
        {
            cancelled = true;
        };

    }, [selectedFormatKey, pokemonMap, pokemonMapReady, hasAppliedFormat, pokemonRequestTick]);

    return (
        <main className="vistaPkmMasUsadosComponent-wrapper">
            <div className="vistaPkmMasUsadosComponent-container">
                
                {/* Titulo */}
                <div className="vistaPkmMasUsadosComponent-titulo-wrapper">
                    
                    {/* Titulo texto */}
                    <h1 className="vistaPkmMasUsadosComponent-title">
                        Pokémon Más Usados
                    </h1>

                    {/* Smogon Logo */}
                    <img
                        className="vistaPkmMasUsadosComponent-smogonLogo"
                        src={SMOGON_LOGO}
                        alt="Logo de Smogon"
                        title="Logo de Smogon"
                    />

                </div>

                {/* Contenido */}
                <div className="vistaPkmMasUsadosComponent-data">

                    {/* Selector de Generación y Tier */}
                    <div className="vistaPkmMasUsadosComponent-contenedorSelectorGenyTier">

                        <GenyTierSelector
                            generations={generations}
                            initialFormatKey={selectedFormatKey}
                            onApply={({ key }) =>
                            {
                                setHasAppliedFormat(true);
                                setCachedSmogonHasAppliedFormat();
                                setPokemonDataLoading(true);
                                setSelectedFormatKey(key);
                                setPokemonRequestTick((tick) => tick + 1);
                                setCachedSmogonSelectedFormatKey(key);
                                setSearchParams(getSmogonFormatSearch(key), { replace: true });
                            }}
                        />

                    </div>

                    {!hasAppliedFormat ? (
                        <>
                            {/* Bloque vacío inicial */}
                            <div className="vistaPkmMasUsadosComponent-emptyBlock"></div>
                        </>
                    ) : pokemonDataLoading ? (
                        <>
                            {/* Bloque vacío inicial */}
                            <div className="vistaPkmMasUsadosComponent-emptyBlock"></div>

                            {/* Componente de carga */}
                            <LoadingPkm />
                        </>
                    ) : (
                        <>
                            {/* Lista Paginada */}
                            <ListaPkmMasUsadosPaginada
                                pokemonData={pokemonData}
                                emptyText="No hay Pokémon para mostrar"
                            />
                        </>
                    )}

                    {/* Mini Footer de Smogon */}
                    <FooterSmogon />

                </div> 

            </div>
        </main>
    );

}