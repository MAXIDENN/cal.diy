import type { PrismaClient } from "@calcom/prisma";

import type { RestaurantCreateInput, RestaurantDto, RestaurantUpdateInput } from "../dto/types";
import type { IRestaurantRepository } from "./IRestaurantRepository";

type Dependencies = {
  prismaClient: PrismaClient;
};

const restaurantSelect = {
  id: true,
  teamId: true,
  name: true,
  slug: true,
  timezone: true,
  currency: true,
  country: true,
  address: true,
  city: true,
  postalCode: true,
  phone: true,
  email: true,
  websiteUrl: true,
  description: true,
  createdAt: true,
  updatedAt: true,
} as const;

export class PrismaRestaurantRepository implements IRestaurantRepository {
  constructor(private readonly deps: Dependencies) {}

  async findById(id: string): Promise<RestaurantDto | null> {
    return this.deps.prismaClient.restaurant.findUnique({
      where: { id },
      select: restaurantSelect,
    });
  }

  async findBySlug(slug: string): Promise<RestaurantDto | null> {
    return this.deps.prismaClient.restaurant.findUnique({
      where: { slug },
      select: restaurantSelect,
    });
  }

  async findByTeamId(teamId: number): Promise<RestaurantDto | null> {
    return this.deps.prismaClient.restaurant.findUnique({
      where: { teamId },
      select: restaurantSelect,
    });
  }

  async create(input: RestaurantCreateInput): Promise<RestaurantDto> {
    return this.deps.prismaClient.restaurant.create({
      data: input,
      select: restaurantSelect,
    });
  }

  async update(id: string, input: RestaurantUpdateInput): Promise<RestaurantDto> {
    return this.deps.prismaClient.restaurant.update({
      where: { id },
      data: input,
      select: restaurantSelect,
    });
  }

  async delete(id: string): Promise<void> {
    await this.deps.prismaClient.restaurant.delete({
      where: { id },
    });
  }
}
