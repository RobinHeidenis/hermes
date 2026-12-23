import { z } from "zod";

/** Mantine's NumberInput gives a string while typing, for example "1.50". */
export const priceInputSchema = z
  .union([z.number(), z.string()])
  .transform((value) => (value === "" ? null : Number(value)));
