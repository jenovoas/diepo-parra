import { randomBytes } from "crypto";

export const SEED_DEFAULT_PASSWORD_ENV = "SEED_DEFAULT_PASSWORD";

const MIN_TEMPORARY_PASSWORD_BYTES = 16;

/**
 * Generates a cryptographically secure, one-off temporary password.
 * Callers must hash it and discard the plaintext without logging or returning it.
 */
export function generateTemporaryPassword(
    byteLength: number = 32
): string {
    if (
        !Number.isInteger(byteLength) ||
        byteLength < MIN_TEMPORARY_PASSWORD_BYTES
    ) {
        throw new Error(
            `Temporary password must use at least ${MIN_TEMPORARY_PASSWORD_BYTES} random bytes`
        );
    }

    return randomBytes(byteLength).toString("base64url");
}

/**
 * Resolves the seed password from the environment. There is deliberately no
 * hardcoded default so seeds never create accounts with known credentials.
 */
export function getSeedPassword(env: NodeJS.ProcessEnv = process.env): string {
    const password = env[SEED_DEFAULT_PASSWORD_ENV];

    if (!password || password.trim().length === 0) {
        throw new Error(
            `Missing required environment variable for seeding: set ${SEED_DEFAULT_PASSWORD_ENV} to a non-empty password.`
        );
    }

    return password;
}
