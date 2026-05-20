import { prisma } from "@calcom/prisma";
import { getRestaurantService } from "@calcom/features/restaurants/di/RestaurantService.container";

async function main() {
  console.log("🍽  Restaurant Service smoke test starting...\n");

  const team = await prisma.team.findFirst({
    where: { isOrganization: false },
    orderBy: { id: "asc" },
    select: { id: true, name: true, slug: true },
  });

  if (!team) {
    throw new Error(
      "Kein Team gefunden. Hast du 'yarn workspace @calcom/prisma dx' ausgeführt?"
    );
  }

  console.log(`✓ Test-Team gefunden: id=${team.id} slug=${team.slug}\n`);

  const service = getRestaurantService();
  const slug = `smoke-test-${Date.now()}`;

  await prisma.restaurant.deleteMany({ where: { teamId: team.id } });

  const created = await service.createRestaurant({
    teamId: team.id,
    name: "Smoke-Test Trattoria",
    slug,
    timezone: "Europe/Berlin",
    currency: "EUR",
    country: "DE",
    city: "Berlin",
    address: "Unter den Linden 1",
    postalCode: "10117",
    phone: "+49 30 123456",
    email: "test@example.com",
  });

  console.log("✓ Restaurant erstellt:");
  console.log(`    id   = ${created.id}`);
  console.log(`    slug = ${created.slug}`);
  console.log(`    name = ${created.name}`);
  console.log(`    city = ${created.city}\n`);

  const fetched = await service.getBySlug(slug);
  console.log(`✓ Wiedergefunden via slug: ${fetched.name}\n`);

  const updated = await service.updateRestaurant(created.id, {
    description: "Italienisches Restaurant im Herzen Berlins",
  });
  console.log(`✓ Update durchgelaufen: description = "${updated.description}"\n`);

  await service.deleteRestaurant(created.id);
  console.log("✓ Cleanup: Restaurant gelöscht\n");

  const after = await prisma.restaurant.findFirst({ where: { slug } });
  if (after) throw new Error("Cleanup hat nicht funktioniert");

  console.log("🎉 Alle Checks grün — RestaurantService funktioniert über den DI-Container.\n");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error("\n❌ Smoke-Test fehlgeschlagen:");
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
