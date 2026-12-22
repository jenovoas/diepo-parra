import { compare, hash } from "bcryptjs";
import {
  SEED_DEFAULT_PASSWORD_ENV,
  generateTemporaryPassword,
  getSeedPassword,
} from "@/lib/security/passwords";

describe("generateTemporaryPassword", () => {
  it("genera contraseñas aleatorias distintas con entropía suficiente", () => {
    const first = generateTemporaryPassword();
    const second = generateTemporaryPassword();

    expect(first).not.toBe(second);
    expect(first).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(Buffer.from(first, "base64url")).toHaveLength(32);
    expect(second.length).toBeGreaterThanOrEqual(32);
  });

  it("rechaza longitudes que no aportan entropía suficiente", () => {
    expect(() => generateTemporaryPassword(8)).toThrow(/at least 16/);
    expect(() => generateTemporaryPassword(0)).toThrow(/at least 16/);
    expect(() => generateTemporaryPassword(16.5)).toThrow(/at least 16/);
  });

  it("su hash bcrypt no valida la antigua contraseña fija de paciente", async () => {
    const password = generateTemporaryPassword();
    const passwordHash = await hash(password, 4);

    expect(await compare("Paciente123!", passwordHash)).toBe(false);
    expect(await compare(password, passwordHash)).toBe(true);
  });
});

describe("getSeedPassword", () => {
  it("falla con mensaje claro si SEED_DEFAULT_PASSWORD no está definida", () => {
    expect(() => getSeedPassword({})).toThrow(
      new RegExp(SEED_DEFAULT_PASSWORD_ENV)
    );
  });

  it("falla si SEED_DEFAULT_PASSWORD está vacía o solo contiene espacios", () => {
    expect(() =>
      getSeedPassword({ [SEED_DEFAULT_PASSWORD_ENV]: "" })
    ).toThrow(new RegExp(SEED_DEFAULT_PASSWORD_ENV));
    expect(() =>
      getSeedPassword({ [SEED_DEFAULT_PASSWORD_ENV]: "   " })
    ).toThrow(new RegExp(SEED_DEFAULT_PASSWORD_ENV));
  });

  it("no usa la antigua contraseña fija como valor por defecto", () => {
    const oldFixedPassword = ["Admin", "123!"].join("");

    expect(() => getSeedPassword({})).toThrow(/Missing required environment variable/);
    expect(
      getSeedPassword({ [SEED_DEFAULT_PASSWORD_ENV]: oldFixedPassword })
    ).toBe(oldFixedPassword);
  });

  it("devuelve el valor configurado en el entorno", () => {
    expect(
      getSeedPassword({ [SEED_DEFAULT_PASSWORD_ENV]: "SeedLocalSeguro!2026" })
    ).toBe("SeedLocalSeguro!2026");
  });
});
