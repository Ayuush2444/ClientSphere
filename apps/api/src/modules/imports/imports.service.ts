import { parse } from "csv-parse/sync";
import prisma from "../../lib/prisma.js";

type CsvLead = {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  source?: string;
};

export async function importLeads(
  csvContent: string,
  userId: string
) {
  const rows = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    bom: true,
  }) as CsvLead[];

  const results = {
    imported: 0,
    skipped: 0,
    errors: [] as string[],
  };

  for (const [index, row] of rows.entries()) {
    try {
      if (!row.firstName || !row.lastName) {
        results.skipped++;
        results.errors.push(`Row ${index + 2}: Missing name`);
        continue;
      }

      const email = row.email?.trim() || null;

      if (email) {
        const existing = await prisma.lead.findFirst({
          where: {
            email: { equals: email, mode: "insensitive" },
          },
        });

        if (existing) {
          results.skipped++;
          continue;
        }
      }

      const allowedSources = [
        "WEBSITE", "REFERRAL", "LINKEDIN",
        "CAMPAIGN", "COLD_CALL", "OTHER",
      ];

      const source = allowedSources.includes(row.source || "")
        ? row.source as "WEBSITE" | "REFERRAL" | "LINKEDIN" | "CAMPAIGN" | "COLD_CALL" | "OTHER"
        : "OTHER";

      await prisma.lead.create({
        data: {
          firstName: row.firstName.trim(),
          lastName: row.lastName.trim(),
          email,
          phone: row.phone?.trim() || null,
          source,
          status: "NEW",
          createdById: userId,
        },
      });

      results.imported++;
    } catch {
      results.skipped++;
      results.errors.push(`Row ${index + 2}: Import failed`);
    }
  }

  return results;
}