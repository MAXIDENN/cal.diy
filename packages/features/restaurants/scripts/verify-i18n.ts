import { readFileSync } from "node:fs";
import path from "node:path";

const RESTAURANT_KEYS = [
  "restaurant",
  "restaurants",
  "add_restaurant",
  "edit_restaurant",
  "delete_restaurant",
  "restaurant_name",
  "restaurant_slug",
  "restaurant_slug_hint",
  "restaurant_address",
  "restaurant_city",
  "restaurant_postal_code",
  "restaurant_country",
  "restaurant_phone",
  "restaurant_email",
  "restaurant_website",
  "restaurant_description",
  "restaurant_timezone",
  "restaurant_currency",
  "restaurant_not_found",
  "restaurant_slug_taken",
  "team_already_has_restaurant",
  "section",
  "sections",
  "add_section",
  "section_name",
  "section_examples_hint",
  "table",
  "tables",
  "add_table",
  "table_name",
  "table_min_party_size",
  "table_max_party_size",
  "table_shape_round",
  "table_shape_square",
  "table_shape_rectangle",
  "table_combinable",
  "reservation",
  "reservations",
  "new_reservation",
  "reservation_status",
  "reservation_status_pending",
  "reservation_status_confirmed",
  "reservation_status_seated",
  "reservation_status_completed",
  "reservation_status_no_show",
  "reservation_status_cancelled",
  "reservation_status_waitlisted",
  "reservation_source",
  "reservation_source_direct",
  "reservation_source_website",
  "reservation_source_phone",
  "reservation_source_walk_in",
  "reservation_source_import_quandoo",
  "reservation_source_import_resmio",
  "reservation_source_import_other",
  "party_size",
  "guest_name",
  "guest_email",
  "guest_phone",
  "special_requests",
  "internal_notes",
  "deposit",
  "floor_plan",
  "availability_overview",
  "waitlist",
  "walk_in",
  "no_show_protection",
  "import_from_quandoo",
  "import_csv",
  "import_dry_run",
  "import_imported_count",
  "import_skipped_duplicates",
  "import_failed_count",
  "gdpr_export_data",
  "gdpr_delete_data",
  "gdpr_anonymized_at",
  "gdpr_retention_notice",
  "avv_download",
];

const LOCALES_DIR = path.resolve(__dirname, "../../../i18n/locales");

function loadLocale(lang: string): Record<string, string> {
  const file = path.join(LOCALES_DIR, lang, "common.json");
  return JSON.parse(readFileSync(file, "utf-8"));
}

function main() {
  console.log("🌐 i18n-Verifikation für Restaurant-Feature\n");

  const en = loadLocale("en");
  const de = loadLocale("de");

  console.log(`    EN-Datei: ${Object.keys(en).length} Strings`);
  console.log(`    DE-Datei: ${Object.keys(de).length} Strings`);
  console.log(`    Erwartete neue Restaurant-Keys: ${RESTAURANT_KEYS.length}\n`);

  let ok = 0;
  const missing: { lang: string; key: string }[] = [];
  const placeholderMismatch: { key: string; en: string; de: string }[] = [];

  for (const key of RESTAURANT_KEYS) {
    const enVal = en[key];
    const deVal = de[key];

    if (!enVal) missing.push({ lang: "en", key });
    if (!deVal) missing.push({ lang: "de", key });

    if (enVal && deVal) {
      const enPlaceholders = (enVal.match(/\{\{[^}]+\}\}/g) ?? []).sort().join(",");
      const dePlaceholders = (deVal.match(/\{\{[^}]+\}\}/g) ?? []).sort().join(",");
      if (enPlaceholders !== dePlaceholders) {
        placeholderMismatch.push({ key, en: enVal, de: deVal });
      } else {
        ok++;
      }
    }
  }

  console.log(`✓ ${ok} Keys vollständig in beiden Sprachen + Platzhalter passen\n`);

  if (missing.length > 0) {
    console.log("❌ Fehlende Übersetzungen:");
    for (const m of missing) console.log(`    [${m.lang}] ${m.key}`);
    console.log();
  }

  if (placeholderMismatch.length > 0) {
    console.log("⚠️  Platzhalter-Mismatch (i18n-Variablen passen nicht zwischen Sprachen):");
    for (const p of placeholderMismatch) {
      console.log(`    ${p.key}`);
      console.log(`      EN: ${p.en}`);
      console.log(`      DE: ${p.de}`);
    }
    console.log();
  }

  const hasIssues = missing.length > 0 || placeholderMismatch.length > 0;
  if (hasIssues) {
    process.exit(1);
  } else {
    console.log("🎉 Alle Restaurant-Strings sind sauber in beiden Sprachen vorhanden.");
  }
}

main();
