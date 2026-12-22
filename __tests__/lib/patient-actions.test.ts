import { compare } from "bcryptjs";
import type { User } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { createPatient } from "@/lib/actions/patient-actions";
import { authOptions } from "@/lib/auth";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    patient: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}));

jest.mock("next/cache", () => ({
  revalidatePath: jest.fn(),
}));

// bcrypt con coste 12 puede tardar varios segundos en runners lentos.
jest.setTimeout(120000);

jest.mock("next/navigation", () => ({
  redirect: jest.fn(),
}));

type CredentialsAuthorize = (
  credentials: Record<string, string> | undefined,
  req: unknown
) => Promise<unknown>;

function getAuthorize(): CredentialsAuthorize {
  const credentialsProvider = authOptions.providers.find(
    (provider) => provider.id === "credentials"
  ) as { options?: { authorize?: CredentialsAuthorize } } | undefined;

  if (!credentialsProvider?.options?.authorize) {
    throw new Error("Credentials provider is not configured");
  }

  return credentialsProvider.options.authorize;
}

function buildFormData(email: string): FormData {
  const formData = new FormData();
  const fields: Record<string, string> = {
    fullName: "Paciente de Prueba",
    email,
    phone: "+56912345678",
    birthDate: "1990-01-01",
    occupation: "Ingeniero",
    address: "Calle Falsa 123",
    gender: "M",
    condition: "Dolor lumbar",
    anamnesis: "Anamnesis de prueba",
    surgicalHistory: "Sin cirugías",
    pathologicalHistory: "Sin antecedentes",
    diagnosis: "Lumbago",
    treatmentPlan: "Kinesiología",
    evolutionNotes: "Evolución favorable",
  };

  for (const [key, value] of Object.entries(fields)) {
    formData.append(key, value);
  }

  return formData;
}

describe("createPatient", () => {
  const oldFixedPassword = "Paciente123!";
  let createdUsers: Array<{ id: string; email: string; passwordHash: string }>;
  let sequence: number;

  beforeEach(() => {
    jest.clearAllMocks();
    createdUsers = [];
    sequence = 0;

    jest.mocked(prisma.user.findUnique).mockResolvedValue(null);
    jest.mocked(prisma.user.create).mockImplementation(async ({ data }) => {
      sequence += 1;
      const user = {
        id: `user-${sequence}`,
        name: data.name ?? null,
        email: data.email ?? null,
        emailVerified: null,
        image: data.image ?? null,
        passwordHash: data.passwordHash ?? null,
        role: data.role ?? "USER",
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        updatedAt: new Date("2026-01-01T00:00:00.000Z"),
      } as User;
      createdUsers.push({
        id: user.id,
        email: user.email ?? "",
        passwordHash: user.passwordHash ?? "",
      });
      return user;
    });
    jest.mocked(prisma.patient.findUnique).mockResolvedValue(null);
    jest.mocked(prisma.patient.create).mockResolvedValue({
      id: "patient-1",
    } as never);
  });

  it("crea el usuario con un hash que no acepta la contraseña fija antigua", async () => {
    await createPatient(buildFormData("nuevo@example.com"));

    expect(prisma.user.create).toHaveBeenCalledTimes(1);
    const passwordHash = createdUsers[0].passwordHash;
    expect(passwordHash).toMatch(/^\$2[aby]\$/);
    expect(await compare(oldFixedPassword, passwordHash)).toBe(false);
    expect(redirect).toHaveBeenCalledWith("/dashboard");
  });

  it("dos creaciones generan contraseñas aleatorias y hashes distintos", async () => {
    await createPatient(buildFormData("uno@example.com"));
    await createPatient(buildFormData("dos@example.com"));

    expect(createdUsers).toHaveLength(2);
    expect(createdUsers[0].passwordHash).not.toBe(createdUsers[1].passwordHash);
    expect(await compare(oldFixedPassword, createdUsers[1].passwordHash)).toBe(
      false
    );
  });

  it("el usuario creado no puede autenticarse con la contraseña fija antigua", async () => {
    await createPatient(buildFormData("login@example.com"));
    const createdUser = createdUsers[0];
    jest.mocked(prisma.user.findUnique).mockResolvedValue({
      id: createdUser.id,
      name: "Paciente de Prueba",
      email: createdUser.email,
      emailVerified: null,
      image: null,
      passwordHash: createdUser.passwordHash,
      role: "USER",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
      updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    });

    const authorize = getAuthorize();
    const result = await authorize(
      {
        email: createdUser.email,
        password: oldFixedPassword,
      },
      {}
    );

    expect(result).toBeNull();
  });

  it("no expone la contraseña temporal en la redirección ni en la respuesta", async () => {
    const logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      createPatient(buildFormData("silencioso@example.com"))
    ).resolves.toBeUndefined();

    expect(redirect).toHaveBeenCalledWith("/dashboard");
    expect(logSpy).not.toHaveBeenCalled();
    expect(errorSpy).not.toHaveBeenCalled();

    logSpy.mockRestore();
    errorSpy.mockRestore();
  });
});
