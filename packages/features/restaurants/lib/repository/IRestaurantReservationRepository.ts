export type RestaurantReservationStatusDto =
  | "PENDING"
  | "CONFIRMED"
  | "SEATED"
  | "COMPLETED"
  | "NO_SHOW"
  | "CANCELLED"
  | "WAITLISTED";

export type RestaurantReservationSourceDto =
  | "DIRECT"
  | "WEBSITE"
  | "PHONE"
  | "WALK_IN"
  | "IMPORT_QUANDOO"
  | "IMPORT_RESMIO"
  | "IMPORT_OTHER";

export type RestaurantReservationCreateInput = {
  restaurantId: string;
  tableId?: string | null;
  startTime: Date;
  endTime: Date;
  partySize: number;
  guestName: string;
  guestEmail?: string | null;
  guestPhone?: string | null;
  status?: RestaurantReservationStatusDto;
  source?: RestaurantReservationSourceDto;
  specialRequests?: string | null;
  internalNotes?: string | null;
  depositCents?: number | null;
  depositCurrency?: string | null;
  externalRef?: string | null;
};

export type RestaurantReservationDto = {
  id: string;
  restaurantId: string;
  tableId: string | null;
  startTime: Date;
  endTime: Date;
  partySize: number;
  guestName: string;
  guestEmail: string | null;
  guestPhone: string | null;
  status: RestaurantReservationStatusDto;
  source: RestaurantReservationSourceDto;
  specialRequests: string | null;
  internalNotes: string | null;
  externalRef: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export interface IRestaurantReservationRepository {
  create(input: RestaurantReservationCreateInput): Promise<RestaurantReservationDto>;
  findByExternalRef(restaurantId: string, externalRef: string): Promise<RestaurantReservationDto | null>;
  countByRestaurant(restaurantId: string): Promise<number>;
}
