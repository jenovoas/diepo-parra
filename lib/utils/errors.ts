/**
 * Extrae un mensaje legible de un error capturado en un bloque catch.
 */
export function getErrorMessage(error: unknown, fallback = 'Internal server error'): string {
    if (error instanceof Error && error.message) {
        return error.message;
    }
    return fallback;
}

/**
 * Extrae el código de error de librerías como Prisma sin asumir su forma.
 */
export function getErrorCode(error: unknown): string | undefined {
    if (typeof error === 'object' && error !== null && 'code' in error) {
        const code = (error as { code?: unknown }).code;
        return typeof code === 'string' ? code : undefined;
    }
    return undefined;
}
