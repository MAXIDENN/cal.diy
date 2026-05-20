import { z } from "zod";

export const RestaurantCountrySchema = z.enum(["DE", "AT", "CH"]);
export type RestaurantCountry = z.infer<typeof RestaurantCountrySchema>;

export const RestaurantCreateInputSchema = z.object({
  teamId: z.number().int().positive(),
  name: z.string().min(1).max(120),
  slug: z
    .string()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/, "slug must be lowercase, digits and dashes only"),
  timezone: z.string().default("Europe/Berlin"),
  currency: z.string().length(3).default("EUR"),
  country: RestaurantCountrySchema.default("DE"),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  postalCode: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  email: z.string().email().optional().nullable(),
  websiteUrl: z.string().url().optional().nullable(),
  description: z.string().max(2000).optional().nullable(),
});

export type RestaurantCreateInput = z.infer<typeof RestaurantCreateInputSchema>;

export const RestaurantUpdateInputSchema = RestaurantCreateInputSchema.partial().omit({ teamId: true });
export type RestaurantUpdateInput = z.infer<typeof RestaurantUpdateInputSchema>;

export type RestaurantDto = {
  id: string;
  teamId: number;
  name: string;
  slug: string;
  timezone: string;
  currency: string;
  country: string;
  address: string | null;
  city: string | null;
  postalCode: string | null;
  phone: string | null;
  email: string | null;
  websiteUrl: string | null;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
};
