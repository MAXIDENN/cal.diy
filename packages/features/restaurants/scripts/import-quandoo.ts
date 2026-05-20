import { readFileSync } from "node:fs";
import path from "node:path";

import { prisma } from "@calcom/prisma";
import { getQuandooImportService } from "@calcom/features/restaurants/di/QuandooImportService.container";
import { getRestaurantService } from "@calcom/features/restaurants/di/RestaurantService.container";

type Args = {
  csvPath: string;
  restaurantSlug?: string;
  dryRun: boolean;
};

function parseArgs(): Args {
  const argv = process.argv.slice(2);
  const args: Args = { csvPath: "", dryRun: false };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run") {
      args.dryRun = true;
    } else if (a === "--restaurant-slug") {
      args.restaurantSlug = argv[++i];
    } else if (a === "--csv") {
      args.csvPath = argv[++i];
    } else if (!args.csvPath) {
      args.csvPath = a;
    }
  }

  if (!args.csvPath) {
    args.csvPath = path.join(__dirname, "fixtures", "quandoo-sample.csv");
  }

  return args;
}

async function ensureDemoRestaurant(slug: string) {
  const restaurantService = getRestaurantService();

  try {
    return await restaurantService.getBySlug(slug);
  } catch {
    const team = await prisma.team.findFirst({
      where: { isOrganization: false },
      orderBy: { id: "asc" },
      select: { id: true },
    });
    if (!team) throw new Error("Kein Team in der DB. Führe zuerst yarn workspace @calcom/prisma dx aus.");

    await prisma.restaurant.deleteMany({ where: { teamId: team.id } });

    return await restaurantService.createRestaurant({
      teamId: team.id,
      name: "Quandoo-Migration Demo",
      slug,
      timezone: "Europe/Berlin",
      currency: "EUR",
      country: "DE",
      city: "Berlin",
    });
  }
}

async function main() {
  const args = parseArgs();
  const slug = args.restaurantSlug ?? "quandoo-demo";

  console.log("🍽  Quandoo Import startet");
  console.log(`    CSV:         ${args.csvPath}`);
  console.log(`    Restaurant:  ${slug}`);
  console.log(`    Dry-Run:     ${args.dryRun ? "JA (keine DB-Writes)" : "NEIN"}\n`);

  const csvContent = readFileSync(args.csvPath, "utf-8");
  const restaurant = await ensureDemoRestaurant(slug);
  console.log(`✓ Restaurant bereit: id=${restaurant.id}\n`);

  const importer = getQuandooImportService();
  const result = await importer.importFromCsvContent(csvContent, {
    restaurantId: restaurant.id,
    dryRun: args.dryRun,
  });

  console.log("Ergebnis:");
  console.log(`    Zeilen gesamt:      ${result.totalRows}`);
  console.log(`    ✓ Importiert:       ${result.imported}`);
  console.log(`    ↺ Duplikate (skip): ${result.skippedDuplicates}`);
  console.log(`    ✗ Fehler:           ${result.failed}`);

  if (result.errors.length > 0) {
    console.log("\nFehler-Details:");
    for (const e of result.errors) {
      console.log(`    Zeile ${e.row}: ${e.reason}`);
    }
  }

  if (!args.dryRun) {
    const total = await prisma.restaurantReservation.count({
      where: { restaurantId: restaurant.id },
    });
    console.log(`\n📊 Restaurant hat jetzt insgesamt ${total} Reservierungen in der DB.`);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error("\n❌ Import fehlgeschlagen:");
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
