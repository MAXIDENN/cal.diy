import type { PrismaClient } from "@calcom/prisma";

import type {
  IRestaurantReservationRepository,
  RestaurantReservationCreateInput,
  RestaurantReservationDto,
} from "./IRestaurantReservationRepository";

type Dependencies = {
  prismaClient: PrismaClient;
};

const reservationSelect = {
  id: true,
  restaurantId: true,
  tableId: true,
  startTime: true,
  endTime: true,
  partySize: true,
  guestName: true,
  guestEmail: true,
  guestPhone: true,
  status: true,
  source: true,
  specialRequests: true,
  internalNotes: true,
  externalRef: true,
  createdAt: true,
  updatedAt: true,
} as const;

export class PrismaRestaurantReservationRepository implements IRestaurantReservationRepository {
  constructor(private readonly deps: Dependencies) {}

  async create(input: RestaurantReservationCreateInput): Promise<RestaurantReservationDto> {
    return this.deps.prismaClient.restaurantReservation.create({
      data: input,
      select: reservationSelect,
    }) as Promise<RestaurantReservationDto>;
  }

  async findByExternalRef(
    restaurantId: string,
    externalRef: string
  ): Promise<RestaurantReservationDto | null> {
    return this.deps.prismaClient.restaurantReservation.findFirst({
      where: { restaurantId, externalRef },
      select: reservationSelect,
    }) as Promise<RestaurantReservationDto | null>;
  }

  async countByRestaurant(restaurantId: string): Promise<number> {
    return this.deps.prismaClient.restaurantReservation.count({
      where: { restaurantId },
    });
  }
}
