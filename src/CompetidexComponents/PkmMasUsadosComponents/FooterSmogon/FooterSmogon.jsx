//** src\CompetidexComponents\PkmMasUsadosComponents\FooterSmogon\FooterSmogon.jsx

import React from "react";
import "./FooterSmogon.css";

export default function FooterSmogon()
{
    return (
        <footer className="footerSmogonComponent-footer">
            Los datos se actualizan todos los meses. Datos vía{" "}
            <a
                className="footerSmogonComponent-link"
                href="https://www.smogon.com/"
                target="_blank"
                rel="noopener noreferrer"
                title="Abrir link de Smogon en una nueva pestaña"
            >
                Smogon
            </a>
        </footer>
    );
    
}