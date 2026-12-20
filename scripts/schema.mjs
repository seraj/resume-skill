import { z } from "zod";

const text = z.string().trim().min(1);
const webUrl = z.url({ protocol: /^https?$/ });

const point = z.union([text, z.strictObject({ text, sub: z.array(text).min(1) })]);

export const SECTION_NAMES = ["skills", "experience", "projects", "education", "certifications"];

export const resumeSchema = z.strictObject({
  name: text,
  title: text.optional(),
  email: z.email().optional(),
  phone: text.optional(),
  location: text.optional(),
  links: z.array(webUrl).default([]),
  summary: text.optional(),
  skills: z.array(z.strictObject({ label: text, items: z.array(text).min(1) })).default([]),
  languages: z.array(text).default([]),
  experience: z
    .array(
      z.strictObject({
        company: text,
        role: text,
        period: text.optional(),
        location: text.optional(),
        link: webUrl.optional(),
        points: z.array(point).default([]),
      }),
    )
    .default([]),
  projects: z
    .array(z.strictObject({ name: text, link: webUrl.optional(), period: text.optional(), points: z.array(point).default([]) }))
    .default([]),
  education: z
    .array(z.strictObject({ school: text, degree: text.optional(), period: text.optional(), location: text.optional() }))
    .default([]),
  certifications: z
    .array(z.strictObject({ name: text, issuer: text.optional(), date: text.optional(), link: webUrl.optional() }))
    .default([]),
  sectionOrder: z
    .array(z.enum(SECTION_NAMES))
    .refine((names) => new Set(names).size === names.length, "sections must not repeat")
    .default(SECTION_NAMES),
});

/** Every string that ends up on the page, with its path, e.g. ["experience.0.role", "Engineer"]. */
export function collectStrings(value, path = "") {
  if (typeof value === "string") return [[path, value]];
  if (value === null || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, child]) => collectStrings(child, path ? `${path}.${key}` : key));
}
