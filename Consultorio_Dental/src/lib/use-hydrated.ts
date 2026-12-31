import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * `false` hasta que React toma el control de la página. Evita que un envío muy
 * temprano use el formulario nativo, que recargaría la página y expondría los datos en la URL.
 */
export const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false);
