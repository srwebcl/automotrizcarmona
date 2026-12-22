'use client';

import MarketingScripts, { type MarketingScriptData } from '@/components/MarketingScripts';
import { useConsent, type ConsentChoice } from '@/lib/consent';

/**
 * Categoría de consentimiento que exige cada herramienta.
 * GTM se carga si se aceptó al menos una categoría; dentro de GTM, Google Consent Mode
 * decide qué etiquetas de Google pueden usar cookies y el bloqueo del <head> frena a Meta.
 * Los scripts "custom" se tratan como publicidad (la opción más restrictiva).
 */
const CATEGORY_BY_TYPE: Record<string, keyof ConsentChoice | 'any'> = {
    gtm: 'any',
    ga4: 'analytics',
    clarity: 'analytics',
    hotjar: 'analytics',
    google_ads: 'ads',
    meta_pixel: 'ads',
    custom: 'ads',
};

function allowed(script: MarketingScriptData, consent: ConsentChoice): boolean {
    const category = CATEGORY_BY_TYPE[script.type] ?? 'ads';
    if (category === 'any') return consent.analytics || consent.ads;
    return consent[category];
}

/** Monta los scripts de marketing solo con consentimiento (Ley 21.719). */
export default function ConsentGatedScripts({ scripts }: { scripts: MarketingScriptData[] }) {
    const consent = useConsent();
    if (!consent) return null;

    const permitted = scripts.filter(s => allowed(s, consent));
    if (permitted.length === 0) return null;

    return (
        <>
            <MarketingScripts scripts={permitted} placement="head" />
            <MarketingScripts scripts={permitted} placement="body_start" />
            <MarketingScripts scripts={permitted} placement="body_end" />
        </>
    );
}
