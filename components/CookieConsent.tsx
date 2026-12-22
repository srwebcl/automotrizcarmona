'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { OPEN_SETTINGS_EVENT, readConsent, saveConsent, useConsent, type ConsentChoice } from '@/lib/consent';

/**
 * Aviso de cookies discreto (abajo a la izquierda, sin tapar el botón de WhatsApp).
 * Aparece mientras el visitante no haya elegido y se puede reabrir desde
 * "Configurar cookies" en el footer.
 */
export default function CookieConsent() {
    const consent = useConsent();
    // `null` = panel de configuración cerrado; con valor = abierto con esos interruptores.
    const [draft, setDraft] = useState<ConsentChoice | null>(null);

    useEffect(() => {
        const open = () => {
            const current = readConsent();
            setDraft({ analytics: current?.analytics ?? false, ads: current?.ads ?? false });
        };
        window.addEventListener(OPEN_SETTINGS_EVENT, open);
        return () => window.removeEventListener(OPEN_SETTINGS_EVENT, open);
    }, []);

    const showSettings = draft !== null;
    if (consent && !showSettings) return null;

    const decide = (choice: ConsentChoice) => {
        setDraft(null);
        saveConsent(choice);
    };

    return (
        <div
            role="dialog"
            aria-modal="false"
            aria-label="Preferencias de cookies"
            className="fixed bottom-3 left-3 right-[88px] z-[1000] sm:bottom-5 sm:left-5 sm:right-auto sm:w-[340px]"
        >
            <div className="rounded-xl border border-gray-200 bg-white/95 p-3.5 text-gray-600 shadow-[0_8px_30px_rgba(0,0,0,0.12)] backdrop-blur">
                <div className="flex items-start gap-2">
                    <p className="flex-1 text-[11px] leading-snug sm:text-xs">
                        Usamos cookies para analizar el tráfico y medir nuestras campañas.{' '}
                        <Link href="/legal" className="text-gray-900 underline underline-offset-2 hover:text-carmona-orange">
                            Más información
                        </Link>
                    </p>
                    {showSettings && (
                        <button
                            type="button"
                            onClick={() => setDraft(null)}
                            aria-label="Cerrar configuración de cookies"
                            className="-mr-1 -mt-1 rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    )}
                </div>

                {showSettings && (
                    <div className="mt-2.5 divide-y divide-gray-100 border-y border-gray-100">
                        <Toggle label="Necesarias" hint="Siempre activas" checked disabled />
                        <Toggle
                            label="Analítica"
                            hint="Google Analytics"
                            checked={draft.analytics}
                            onChange={value => setDraft({ ...draft, analytics: value })}
                        />
                        <Toggle
                            label="Publicidad"
                            hint="Google Ads y Meta"
                            checked={draft.ads}
                            onChange={value => setDraft({ ...draft, ads: value })}
                        />
                    </div>
                )}

                <div className="mt-2.5 flex items-center gap-1.5">
                    {showSettings ? (
                        <button
                            type="button"
                            onClick={() => decide(draft)}
                            className="mr-auto text-[11px] font-semibold text-gray-900 underline-offset-2 hover:underline sm:text-xs"
                        >
                            Guardar
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setDraft({ analytics: false, ads: false })}
                            className="mr-auto text-[11px] text-gray-500 underline-offset-2 hover:text-gray-900 hover:underline sm:text-xs"
                        >
                            Configurar
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => decide({ analytics: false, ads: false })}
                        className="h-7 rounded-lg border border-gray-200 px-3 text-[11px] font-semibold text-gray-700 hover:bg-gray-50 sm:text-xs"
                    >
                        Rechazar
                    </button>
                    <button
                        type="button"
                        onClick={() => decide({ analytics: true, ads: true })}
                        className="h-7 rounded-lg bg-gray-900 px-3 text-[11px] font-semibold text-white hover:bg-black sm:text-xs"
                    >
                        Aceptar
                    </button>
                </div>
            </div>
        </div>
    );
}

function Toggle({
    label,
    hint,
    checked,
    disabled,
    onChange,
}: {
    label: string;
    hint: string;
    checked: boolean;
    disabled?: boolean;
    onChange?: (value: boolean) => void;
}) {
    return (
        <label className={`flex items-center justify-between gap-3 py-2 ${disabled ? 'cursor-default' : 'cursor-pointer'}`}>
            <span className="text-[11px] sm:text-xs">
                <span className="font-semibold text-gray-800">{label}</span>
                <span className="text-gray-400"> · {hint}</span>
            </span>
            <input
                type="checkbox"
                role="switch"
                aria-label={label}
                checked={checked}
                disabled={disabled}
                onChange={e => onChange?.(e.target.checked)}
                className="peer sr-only"
            />
            <span
                aria-hidden="true"
                className={`relative h-4 w-7 shrink-0 rounded-full transition-colors ${checked ? 'bg-gray-900' : 'bg-gray-300'} ${disabled ? 'opacity-40' : ''} peer-focus-visible:ring-2 peer-focus-visible:ring-carmona-gold peer-focus-visible:ring-offset-1`}
            >
                <span
                    className={`absolute top-0.5 h-3 w-3 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-3.5' : 'translate-x-0.5'}`}
                />
            </span>
        </label>
    );
}
