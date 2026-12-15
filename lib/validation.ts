import { z } from "zod";

export const EMAIL_HELPER_TEXT =
  "Utilisez une adresse e-mail professionnelle (ex : nom@votre-entreprise.com).";

export const WEBSITE_HELPER_TEXT =
  "Indiquez le site officiel de votre entreprise ou structure.";

export const CONSUMER_EMAIL_DOMAINS = new Set<string>([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.fr",
  "yahoo.co.uk",
  "yahoo.es",
  "yahoo.de",
  "yahoo.it",
  "yahoo.ca",
  "hotmail.com",
  "hotmail.fr",
  "hotmail.co.uk",
  "hotmail.es",
  "outlook.com",
  "outlook.fr",
  "live.com",
  "live.fr",
  "msn.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "protonmail.com",
  "protonmail.ch",
  "proton.me",
  "pm.me",
  "aol.com",
  "gmx.com",
  "gmx.fr",
  "gmx.de",
  "gmx.net",
  "mail.com",
  "yandex.com",
  "yandex.ru",
  "laposte.net",
  "orange.fr",
  "wanadoo.fr",
  "free.fr",
  "sfr.fr",
  "neuf.fr",
  "bbox.fr",
  "yopmail.com",
  "mailinator.com",
  "tempmail.com",
  "guerrillamail.com",
  "tutanota.com",
  "tuta.io",
]);

export function extractEmailDomain(email: string): string {
  const normalized = email.trim().toLowerCase();
  const atIdx = normalized.lastIndexOf("@");
  if (atIdx === -1) return "";
  return normalized.slice(atIdx + 1);
}

export function isProfessionalEmail(email: string): boolean {
  const domain = extractEmailDomain(email);
  if (!domain || !domain.includes(".")) return false;
  return !CONSUMER_EMAIL_DOMAINS.has(domain);
}

export function isValidHttpsUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname;
    if (!host || !host.includes(".") || host.startsWith(".") || host.endsWith(".")) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export interface PasswordRuleCheck {
  id: string;
  label: string;
  valid: boolean;
}

export interface PasswordStrengthResult {
  checks: PasswordRuleCheck[];
  passedCount: number;
  isValid: boolean;
  level: "faible" | "moyen" | "fort";
  label: "Faible" | "Moyen" | "Fort";
  percent: number;
}

export const PASSWORD_RULES: Array<{
  id: string;
  label: string;
  test: (pw: string) => boolean;
}> = [
  {
    id: "length",
    label: "Au moins 10 caractères",
    test: (pw) => pw.length >= 10,
  },
  {
    id: "uppercase",
    label: "Au moins 1 lettre majuscule (A-Z)",
    test: (pw) => /[A-Z]/.test(pw),
  },
  {
    id: "lowercase",
    label: "Au moins 1 lettre minuscule (a-z)",
    test: (pw) => /[a-z]/.test(pw),
  },
  {
    id: "digit",
    label: "Au moins 1 chiffre (0-9)",
    test: (pw) => /[0-9]/.test(pw),
  },
  {
    id: "symbol",
    label: "Au moins 1 symbole (!@#$%…)",
    test: (pw) => /[^A-Za-z0-9\s]/.test(pw),
  },
];

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = PASSWORD_RULES.map((rule) => ({
    id: rule.id,
    label: rule.label,
    valid: rule.test(password),
  }));

  const passedCount = checks.filter((c) => c.valid).length;
  const isValid = passedCount === checks.length;

  let level: "faible" | "moyen" | "fort" = "faible";
  let label: "Faible" | "Moyen" | "Fort" = "Faible";

  if (isValid) {
    level = "fort";
    label = "Fort";
  } else if (passedCount >= 3) {
    level = "moyen";
    label = "Moyen";
  }

  const percent = password.length === 0 ? 0 : Math.round((passedCount / checks.length) * 100);

  return { checks, passedCount, isValid, level, label, percent };
}

export const professionalEmailSchema = z
  .string()
  .trim()
  .min(1, "L'adresse e-mail professionnelle est requise.")
  .email("Veuillez saisir une adresse e-mail valide.")
  .refine(
    (val) => isProfessionalEmail(val),
    "Adresse refusée : veuillez utiliser une adresse e-mail professionnelle (les messageries grand public comme Gmail, Yahoo, Outlook ou ProtonMail ne sont pas acceptées)."
  );

export const httpsWebsiteSchema = z
  .string()
  .trim()
  .min(1, "L'adresse du site web officiel est requise.")
  .refine(
    (val) => isValidHttpsUrl(val),
    "URL invalide : le site officiel doit être une adresse sécurisée valide commençant par https://."
  );

export const optionalHttpsWebsiteSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || isValidHttpsUrl(val),
    "URL invalide : le site officiel doit être une adresse sécurisée valide commençant par https://."
  );

export const passwordSchema = z
  .string()
  .min(10, "Le mot de passe doit contenir au moins 10 caractères.")
  .regex(/[A-Z]/, "Le mot de passe doit contenir au moins 1 lettre majuscule.")
  .regex(/[a-z]/, "Le mot de passe doit contenir au moins 1 lettre minuscule.")
  .regex(/[0-9]/, "Le mot de passe doit contenir au moins 1 chiffre.")
  .regex(/[^A-Za-z0-9\s]/, "Le mot de passe doit contenir au moins 1 symbole.");

export const signupSchema = z
  .object({
    company_name: z
      .string()
      .trim()
      .min(2, "Le nom de l'entreprise doit contenir au moins 2 caractères.")
      .max(120, "Le nom de l'entreprise est trop long."),
    website_url: httpsWebsiteSchema,
    sector: z.string().trim().max(120, "Le secteur d'activité est trop long.").optional().default(""),
    email: professionalEmailSchema,
    password: passwordSchema,
    confirm_password: z.string().min(1, "Veuillez confirmer votre mot de passe."),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirm_password"],
  });

export const loginSchema = z.object({
  email: professionalEmailSchema,
  password: passwordSchema,
});

export const companyProfileSchema = z.object({
  company_name: z
    .string()
    .trim()
    .min(2, "Le nom de l'entreprise doit contenir au moins 2 caractères."),
  website_url: optionalHttpsWebsiteSchema,
  sector: z.string().trim().optional().default(""),
});

export const setupWorkspacePayloadSchema = z.object({
  email: professionalEmailSchema.optional().nullable(),
  company_name: z.string().trim().min(2, "Nom d'entreprise requis."),
  website_url: httpsWebsiteSchema,
  sector: z.string().trim().optional().nullable(),
  user_id: z.string().uuid("Identifiant utilisateur invalide.").optional().nullable(),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
