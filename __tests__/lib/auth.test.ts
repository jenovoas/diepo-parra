import { hash } from "bcryptjs";
import type { User } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authOptions, getAuthSecret } from "@/lib/auth";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
  },
}));

type CredentialsAuthorize = (
  credentials: Record<string, string> | undefined,
  req: unknown
) => Promise<unknown>;

let storedUser: User;

beforeAll(async () => {
  storedUser = {
    id: "user-1",
    name: "Admin Diego Parra",
    email: "admin@diepoparra.cl",
    emailVerified: null,
    image: null,
    passwordHash: await hash("ValidPassword123!", 4),
    role: "ADMIN",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  };
});

function getAuthorize(): CredentialsAuthorize {
  const credentialsProvider = authOptions.providers.find(
    (provider) => provider.id === "credentials"
  ) as { options?: { authorize?: CredentialsAuthorize } } | undefined;

  if (!credentialsProvider?.options?.authorize) {
    throw new Error("Credentials provider is not configured");
  }

  return credentialsProvider.options.authorize;
}

describe("NextAuth credentials authorize", () => {
  const authorize = getAuthorize();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("rechaza credenciales mock/hardcodeadas sin verificar contra la base de datos", async () => {
    jest.mocked(prisma.user.findUnique).mockResolvedValue(null);

    const result = await authorize(
      {
        email: "admin@diepoparra.cl",
        password: "cualquier-password",
      },
      {}
    );

    expect(result).toBeNull();
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: "admin@diepoparra.cl" },
    });
  });

  it("rechaza un usuario existente con contraseña incorrecta", async () => {
    jest.mocked(prisma.user.findUnique).mockResolvedValue(storedUser);

    const result = await authorize(
      {
        email: "admin@diepoparra.cl",
        password: "WrongPassword123!",
      },
      {}
    );

    expect(result).toBeNull();
  });

  it("rechaza un usuario sin passwordHash", async () => {
    jest.mocked(prisma.user.findUnique).mockResolvedValue({
      ...storedUser,
      passwordHash: null,
    });

    const result = await authorize(
      {
        email: "admin@diepoparra.cl",
        password: "ValidPassword123!",
      },
      {}
    );

    expect(result).toBeNull();
  });

  it("rechaza credenciales vacías o ausentes sin consultar la base de datos", async () => {
    expect(await authorize(undefined, {})).toBeNull();
    expect(await authorize({ email: " ", password: "" }, {})).toBeNull();
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it("acepta un usuario válido con contraseña bcrypt correcta sin exponer el hash", async () => {
    jest.mocked(prisma.user.findUnique).mockResolvedValue(storedUser);

    const result = await authorize(
      {
        email: "admin@diepoparra.cl",
        password: "ValidPassword123!",
      },
      {}
    );

    expect(result).toMatchObject({
      id: "user-1",
      email: "admin@diepoparra.cl",
      name: "Admin Diego Parra",
      role: "ADMIN",
    });
    expect(result).not.toHaveProperty("passwordHash");
  });

  it("falla cerrado si la base de datos lanza un error", async () => {
    jest.mocked(prisma.user.findUnique).mockRejectedValue(new Error("DB down"));

    const result = await authorize(
      {
        email: "admin@diepoparra.cl",
        password: "ValidPassword123!",
      },
      {}
    );

    expect(result).toBeNull();
  });
});

describe("getAuthSecret", () => {
  const originalSecret = process.env.NEXTAUTH_SECRET;

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.NEXTAUTH_SECRET;
    } else {
      process.env.NEXTAUTH_SECRET = originalSecret;
    }
  });

  it("falla cerrado si NEXTAUTH_SECRET está ausente", () => {
    delete process.env.NEXTAUTH_SECRET;

    expect(() => getAuthSecret()).toThrow(/NEXTAUTH_SECRET/);
  });

  it("falla cerrado si NEXTAUTH_SECRET está vacío o en blanco", () => {
    process.env.NEXTAUTH_SECRET = "   ";

    expect(() => getAuthSecret()).toThrow(/NEXTAUTH_SECRET/);
  });

  it("devuelve el secreto configurado en el entorno", () => {
    process.env.NEXTAUTH_SECRET = "dummy-secret-for-test";

    expect(getAuthSecret()).toBe("dummy-secret-for-test");
  });

  it("no usa un secreto literal de respaldo", () => {
    expect(authOptions.secret).toBe(originalSecret);
    expect(authOptions.secret).not.toBe("demo-secret-123");
  });
});
