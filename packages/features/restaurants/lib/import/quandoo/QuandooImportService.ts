import type {
  IRestaurantReservationRepository,
  RestaurantReservationCreateInput,
  RestaurantReservationStatusDto,
} from "../../repository/IRestaurantReservationRepository";
import { parseCsv } from "../csv";

type Dependencies = {
  reservationRepository: IRestaurantReservationRepository;
};

export type QuandooImportOptions = {
  restaurantId: string;
  defaultDurationMinutes?: number;
  dryRun?: boolean;
};

export type QuandooImportResult = {
  totalRows: number;
  imported: number;
  skippedDuplicates: number;
  failed: number;
  errors: { row: number; reason: string }[];
};

const STATUS_MAP: Record<string, RestaurantReservationStatusDto> = {
  pending: "PENDING",
  new: "PENDING",
  confirmed: "CONFIRMED",
  accepted: "CONFIRMED",
  seated: "SEATED",
  arrived: "SEATED",
  completed: "COMPLETED",
  done: "COMPLETED",
  noshow: "NO_SHOW",
  no_show: "NO_SHOW",
  "no-show": "NO_SHOW",
  cancelled: "CANCELLED",
  canceled: "CANCELLED",
  waitlist: "WAITLISTED",
  waitlisted: "WAITLISTED",
};

function parseStatus(raw: string | undefined): RestaurantReservationStatusDto {
  if (!raw) return "CONFIRMED";
  return STATUS_MAP[raw.toLowerCase().trim()] ?? "CONFIRMED";
}

function parseStartTime(row: Record<string, string>): Date | null {
  const candidates = ["starts_at", "datetime", "reservation_datetime", "reservation_date_time"];
  for (const k of candidates) {
    if (row[k]) {
      const d = new Date(row[k]);
      if (!isNaN(d.getTime())) return d;
    }
  }
  const date = row["date"] || row["reservation_date"];
  const time = row["time"] || row["reservation_time"];
  if (date && time) {
    const d = new Date(`${date}T${time}`);
    if (!isNaN(d.getTime())) return d;
  }
  return null;
}

function pickGuestName(row: Record<string, string>): string {
  if (row["guest_name"]) return row["guest_name"];
  if (row["name"]) return row["name"];
  const first = row["first_name"] ?? "";
  const last = row["last_name"] ?? "";
  return `${first} ${last}`.trim() || "Unbekannter Gast";
}

export class QuandooImportService {
  constructor(private readonly deps: Dependencies) {}

  async importFromCsvContent(
    csvContent: string,
    options: QuandooImportOptions
  ): Promise<QuandooImportResult> {
    const rows = parseCsv(csvContent);
    const durationMs = (options.defaultDurationMinutes ?? 120) * 60_000;

    const result: QuandooImportResult = {
      totalRows: rows.length,
      imported: 0,
      skippedDuplicates: 0,
      failed: 0,
      errors: [],
    };

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNum = i + 2;

      try {
        const externalRef =
          row["reservation_id"] || row["id"] || row["external_id"] || row["uuid"];

        if (externalRef) {
          const existing = await this.deps.reservationRepository.findByExternalRef(
            options.restaurantId,
            externalRef
          );
          if (existing) {
            result.skippedDuplicates++;
            continue;
          }
        }

        const startTime = parseStartTime(row);
        if (!startTime) {
          throw new Error("Konnte keine gültige Start-Zeit aus der Zeile lesen");
        }

        const partySize = Number(row["party_size"] || row["guests"] || row["people"] || "0");
        if (!Number.isFinite(partySize) || partySize <= 0) {
          throw new Error(`Ungültige Personenzahl: "${row["party_size"]}"`);
        }

        const input: RestaurantReservationCreateInput = {
          restaurantId: options.restaurantId,
          startTime,
          endTime: new Date(startTime.getTime() + durationMs),
          partySize,
          guestName: pickGuestName(row),
          guestEmail: row["guest_email"] || row["email"] || null,
          guestPhone: row["guest_phone"] || row["phone"] || null,
          status: parseStatus(row["status"]),
          source: "IMPORT_QUANDOO",
          specialRequests: row["special_requests"] || row["notes"] || row["comment"] || null,
          externalRef: externalRef || null,
        };

        if (!options.dryRun) {
          await this.deps.reservationRepository.create(input);
        }
        result.imported++;
      } catch (e) {
        result.failed++;
        result.errors.push({
          row: rowNum,
          reason: e instanceof Error ? e.message : String(e),
        });
      }
    }

    return result;
  }
}
