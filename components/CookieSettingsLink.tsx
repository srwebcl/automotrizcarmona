'use client';

import { openCookieSettings } from '@/lib/consent';

export default function CookieSettingsLink({ className }: { className?: string }) {
    return (
        <button type="button" onClick={openCookieSettings} className={className}>
            <span className="w-1.5 h-1.5 rounded-full bg-gray-700"></span> Configurar cookies
        </button>
    );
}
