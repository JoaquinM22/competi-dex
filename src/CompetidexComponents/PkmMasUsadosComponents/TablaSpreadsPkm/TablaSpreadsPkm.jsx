//** src\CompetidexComponents\PkmMasUsadosComponents\TablaSpreadsPkm\TablaSpreadsPkm.jsx

import React, { useMemo } from "react";
import { MdOutlineKeyboardDoubleArrowUp } from "react-icons/md";
import {
    getStatLabelEs,
    formatNumberWithDotsAndDecimals,
    getNaturePkmLabelEs,
    getNaturePkmMeta,
    getStatLabelEsShort
} from "../../../utils/competidexMeta";
import "./TablaSpreadsPkm.css";

const parentesisLeft = "(";
const parentesisRight = ")";

const STAT_KEYS = [
    "hp",
    "attack",
    "defense",
    "special-attack",
    "special-defense",
    "speed"
];

function parseSpreadKey(rawKey)
{
    const [rawNature = "unknown", rawValues = ""] = String(rawKey || "").split(":");
    const values = rawValues.split("/").map((value) => Number(value));

    return {
        natureKey: rawNature.trim().toLowerCase(),
        values: STAT_KEYS.map((_, index) => Number.isFinite(values[index]) ? values[index] : null)
    };
}

function formatValue(value)
{
    return Number.isFinite(value) ? formatNumberWithDotsAndDecimals(value) : "-";
}

function renderNatureStatIcon(direction)
{
    if(direction === "up")
    {
        return <MdOutlineKeyboardDoubleArrowUp className="tablaSpreadsPkmComponent-natureIcon tablaSpreadsPkmComponent-natureIcon-up" />;
    }

    if(direction === "down")
    {
        return <MdOutlineKeyboardDoubleArrowUp className="tablaSpreadsPkmComponent-natureIcon tablaSpreadsPkmComponent-natureIcon-down" />;
    }

    return null;
}

function getStatNatureClass(nature, statKey)
{
    if(nature?.up === statKey) return "tablaSpreadsPkmComponent-statUp";
    if(nature?.down === statKey) return "tablaSpreadsPkmComponent-statDown";
    return "";
}

function getNatureTitle(natureLabel, nature)
{
    const label = String(natureLabel || "Naturaleza Desconocida");

    if(!nature?.up || !nature?.down)
    {
        return `Naturaleza ${label}: Neutro`;
    }

    return `Naturaleza ${label}: Sube ${getStatLabelEs(nature.up)}, Baja ${getStatLabelEs(nature.down)}`;
}

function renderNatureDetails(nature)
{
    if(!nature?.up && !nature?.down)
    {
        return <span className="tablaSpreadsPkmComponent-natureNeutral">(Neutro)</span>;
    }

    return (
        <span className="tablaSpreadsPkmComponent-natureDetails">
            
            {/* Parentesis Izquierdo */}
            <span>{parentesisLeft}</span>

            {/* Caracteristica que Sube */}
            <span className="tablaSpreadsPkmComponent-natureUp">
                {getStatLabelEsShort(nature.up)} {renderNatureStatIcon("up")}
            </span>
            
            {/* Barra Separadora */}
            <span className="tablaSpreadsPkmComponent-natureSeparator">/</span>
            
            {/* Caracteristica que Baja */}
            <span className="tablaSpreadsPkmComponent-natureDown">
                {getStatLabelEsShort(nature.down)} {renderNatureStatIcon("down")}
            </span>

            {/* Parentesis Derecho */}
            <span>{parentesisRight}</span>

        </span>
    );
}

export default function TablaSpreadsPkm({ spreads = {} })
{
    const rows = useMemo(() =>
    {
        if(!spreads || typeof spreads !== "object" || Array.isArray(spreads)) return [];

        return Object.entries(spreads).map(([rawKey, rawPercentage]) =>
        {
            const parsed = parseSpreadKey(rawKey);
            const nature = getNaturePkmMeta(parsed.natureKey);

            return {
                rawKey,
                nature,
                natureLabel: getNaturePkmLabelEs(parsed.natureKey),
                values: parsed.values,
                percentage: Number(rawPercentage) * 100
            };
        });

    }, [spreads]);

    return (
        <div className="tablaSpreadsPkmComponent">
            <div className="tablaSpreadsPkmComponent-scroll">
                
                {/* Tabla */}
                <table className="tablaSpreadsPkmComponent-table">
                    
                    {/* Headers */}
                    <thead>
                        <tr>
                            <th>Naturaleza</th>
                            {STAT_KEYS.map((statKey) => (
                                <th key={statKey}>{getStatLabelEs(statKey)}</th>
                            ))}
                            <th>Porcentaje de Uso</th>
                        </tr>
                    </thead>

                    {/* Cuerpo */}
                    <tbody>
                        {rows.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="tablaSpreadsPkmComponent-noData">
                                    No hay datos para mostrar
                                </td>
                            </tr>
                        ) : rows.map((row) => (
                            <tr key={row.rawKey}>
                                
                                {/* Naturaleza */}
                                <td
                                    className="tablaSpreadsPkmComponent-natureCell"
                                    title={getNatureTitle(row.natureLabel, row.nature)}
                                >
                                    
                                    {/* Naturaleza Nombre ES */}
                                    <span className="tablaSpreadsPkmComponent-natureLabel">
                                        {row.natureLabel}
                                    </span>

                                    {/* Detalle Naturaleza */}
                                    {renderNatureDetails(row.nature)}

                                </td>

                                {/* Stats */}
                                {row.values.map((value, index) => (
                                    <td
                                        key={`${row.rawKey}-${STAT_KEYS[index]}`}
                                        className={getStatNatureClass(row.nature, STAT_KEYS[index])}
                                    >
                                        {formatValue(value)}
                                    </td>
                                ))}

                                {/* Porcentaje de Uso */}
                                <td className="tablaSpreadsPkmComponent-percentage">
                                    {formatValue(row.percentage)}%
                                </td>

                            </tr>
                        ))}
                    </tbody>

                </table>

            </div>
        </div>
    );

}