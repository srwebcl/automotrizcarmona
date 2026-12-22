/**
 * Consentimiento de cookies (Ley 21.719).
 *
 * - CONSENT_BOOTSTRAP_SCRIPT (lib/consentBootstrap.ts) corre en el <head> antes que cualquier otro script:
 *   fija Google Consent Mode v2 según la elección guardada (o todo "denied") y,
 *   sin permiso publicitario, bloquea el Pixel de Meta.
 * - Los scripts de marketing solo se montan después de que existe una elección
 *   (ver ConsentGatedScripts) y se filtran por categoría.
 * - Subir CONSENT_VERSION obliga a volver a preguntar (por ejemplo, al cambiar la política).
 */
import { useMemo, useSyncExternalStore } from 'react';

import { CONSENT_STORAGE_KEY, CONSENT_VERSION } from './consentBootstrap';

/** Se emite cuando el visitante guarda su elección. */
const CONSENT_CHANGE_EVENT = 'carmona:consent-change';
/** Se emite para reabrir el panel de configuración (enlace del footer). */
export const OPEN_SETTINGS_EVENT = 'carmona:open-cookie-settings';

export interface ConsentChoice {
    analytics: boolean;
    ads: boolean;
}

export interface ConsentState extends ConsentChoice {
    version: number;
    /** Fecha ISO en que se otorgó o modificó el consentimiento. */
    updatedAt: string;
}

declare global {
    interface Window {
        dataLayer?: unknown[];
        gtag?: (...args: unknown[]) => void;
        fbq?: unknown;
        _fbq?: unknown;
    }
}

// ── Almacenamiento ────────────────────────────────────────────────────────────

/** Respaldo cuando localStorage no está disponible (navegación privada estricta). */
let memoryValue: string | null = null;

function readRaw(): string | null {
    try {
        return window.localStorage.getItem(CONSENT_STORAGE_KEY);
    } catch {
        return memoryValue;
    }
}

function parse(raw: string | null): ConsentState | null {
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw) as ConsentState;
        if (parsed?.version !== CONSENT_VERSION) return null;
        return {
            version: parsed.version,
            analytics: parsed.analytics === true,
            ads: parsed.ads === true,
            updatedAt: parsed.updatedAt,
        };
    } catch {
        return null;
    }
}

export function readConsent(): ConsentState | null {
    if (typeof window === 'undefined') return null;
    return parse(readRaw());
}

function subscribe(callback: () => void) {
    window.addEventListener(CONSENT_CHANGE_EVENT, callback);
    window.addEventListener('storage', callback);
    return () => {
        window.removeEventListener(CONSENT_CHANGE_EVENT, callback);
        window.removeEventListener('storage', callback);
    };
}

/** Elección guardada del visitante; `null` mientras no haya elegido (y en el servidor). */
export function useConsent(): ConsentState | null {
    const raw = useSyncExternalStore(subscribe, readRaw, () => null);
    return useMemo(() => parse(raw), [raw]);
}

// ── Guardar la elección ───────────────────────────────────────────────────────

function toGoogleConsent(choice: ConsentChoice) {
    const ads = choice.ads ? 'granted' : 'denied';
    return {
        analytics_storage: choice.analytics ? 'granted' : 'denied',
        ad_storage: ads,
        ad_user_data: ads,
        ad_personalization: ads,
    };
}

export function saveConsent(choice: ConsentChoice) {
    const previous = readConsent();
    const state: ConsentState = {
        version: CONSENT_VERSION,
        analytics: choice.analytics,
        ads: choice.ads,
        updatedAt: new Date().toISOString(),
    };
    const raw = JSON.stringify(state);
    try {
        window.localStorage.setItem(CONSENT_STORAGE_KEY, raw);
    } catch {
        memoryValue = raw;
    }

    // Si en esta página ya se cargaron scripts con una elección anterior, no se pueden
    // descargar: se borran las cookies de lo que se retiró y se recarga la página.
    if (previous && (previous.analytics || previous.ads)) {
        if (previous.analytics !== state.analytics || previous.ads !== state.ads) {
            // Primero se avisa a Google para que deje de escribir cookies; si no,
            // GA4 vuelve a crear `_ga_*` antes de la recarga.
            window.gtag?.('consent', 'update', toGoogleConsent(state));
            clearTrackingCookies(state);
            window.location.reload();
        }
        return;
    }

    // Primera elección en esta página: aún no se ha cargado nada.
    window.gtag?.('consent', 'update', toGoogleConsent(state));
    const fbq = window.fbq as { __consentStub?: boolean } | undefined;
    if (state.ads && fbq?.__consentStub) {
        delete window.fbq;
        delete window._fbq;
    }
    window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
}

export function openCookieSettings() {
    window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}

/** Borra las cookies propias de Google Analytics, Google Ads, Meta, Clarity y Hotjar no autorizadas. */
function clearTrackingCookies(state: ConsentChoice) {
    const prefixes: string[] = [];
    if (!state.analytics) prefixes.push('_ga', '_gid', '_gat', '_clck', '_clsk', '_hj');
    if (!state.ads) prefixes.push('_gcl', '_fbp', '_fbc');
    if (prefixes.length === 0) return;

    const host = window.location.hostname;
    const domains = ['', host, `.${host}`, `.${host.replace(/^www\./, '')}`];

    document.cookie.split(';').forEach(part => {
        const name = part.split('=')[0]?.trim();
        if (!name || !prefixes.some(p => name.startsWith(p))) return;
        domains.forEach(domain => {
            document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain ? `; domain=${domain}` : ''}`;
        });
    });
}
