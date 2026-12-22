import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import AzureADProvider from "next-auth/providers/azure-ad";
import FacebookProvider from "next-auth/providers/facebook";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import { compare } from "bcryptjs";

export function getAuthSecret(): string {
    const secret = process.env.NEXTAUTH_SECRET;
    if (!secret || secret.trim().length === 0) {
        throw new Error("NEXTAUTH_SECRET environment variable is required");
    }
    return secret;
}

const authConfig: NextAuthOptions & { trustHost: boolean } = {
    adapter: PrismaAdapter(prisma),
    session: {
        strategy: "jwt",
    },
    pages: {
        signIn: "/login",
    },
    secret: getAuthSecret(),
    debug: process.env.NODE_ENV === "development",
    trustHost: true, // TRUST VERCEL HOST
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                const email =
                    typeof credentials?.email === "string" ? credentials.email.trim() : "";
                const password =
                    typeof credentials?.password === "string" ? credentials.password : "";

                if (!email || !password) {
                    return null;
                }

                try {
                    const user = await prisma.user.findUnique({
                        where: { email },
                    });

                    if (!user || !user.passwordHash) {
                        return null;
                    }

                    const isPasswordValid = await compare(password, user.passwordHash);
                    if (!isPasswordValid) {
                        return null;
                    }

                    return {
                        id: user.id,
                        email: user.email,
                        name: user.name,
                        image: user.image,
                        role: user.role,
                    };
                } catch {
                    // Fail closed on database or hashing errors without logging credentials.
                    return null;
                }
            },
        }),
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID || "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
        }),
        GitHubProvider({
            clientId: process.env.GITHUB_ID || "",
            clientSecret: process.env.GITHUB_SECRET || "",
        }),
        AzureADProvider({
            clientId: process.env.AZURE_AD_CLIENT_ID || "",
            clientSecret: process.env.AZURE_AD_CLIENT_SECRET || "",
            tenantId: process.env.AZURE_AD_TENANT_ID,
        }),
        FacebookProvider({
            clientId: process.env.FACEBOOK_ID || "",
            clientSecret: process.env.FACEBOOK_SECRET || "",
        }),
    ],
    callbacks: {
        async signIn() {
            return true;
        },
        async session({ session, token }) {
            return {
                ...session,
                user: {
                    ...session.user,
                    id: token.id,
                    role: token.role,
                },
            };
        },
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
                token.role = user.role;
            }
            return token;
        }
    },
};

export const authOptions: NextAuthOptions = authConfig;
