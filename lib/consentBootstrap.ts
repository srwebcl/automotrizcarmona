/**
 * Sin dependencias de React: lo importa el layout (componente de servidor).
 * Subir CONSENT_VERSION obliga a volver a preguntar (por ejemplo, al cambiar la política).
 */
export const CONSENT_STORAGE_KEY = 'carmona_cookie_consent';
export const CONSENT_VERSION = 1;

/**
 * Se inserta tal cual en el <head>. El Pixel de Meta va como etiqueta HTML dentro de GTM
 * y no respeta Consent Mode; su código de instalación no hace nada si `fbq` ya existe,
 * así que sin permiso publicitario dejamos un `fbq` que solo acumula llamadas en memoria:
 * el script de Meta nunca se descarga y no se envía ningún dato.
 */
export const CONSENT_BOOTSTRAP_SCRIPT = `(function(){
var c=null;try{c=JSON.parse(localStorage.getItem('${CONSENT_STORAGE_KEY}'));}catch(e){}
if(!c||c.version!==${CONSENT_VERSION})c={analytics:false,ads:false};
window.dataLayer=window.dataLayer||[];
window.gtag=window.gtag||function(){dataLayer.push(arguments);};
var a=c.ads===true?'granted':'denied';
gtag('consent','default',{analytics_storage:c.analytics===true?'granted':'denied',ad_storage:a,ad_user_data:a,ad_personalization:a,functionality_storage:'granted',security_storage:'granted'});
if(c.ads!==true&&!window.fbq){var f=function(){f.queue.push(arguments);};f.queue=[];f.__consentStub=true;window.fbq=f;window._fbq=f;}
})();`;
