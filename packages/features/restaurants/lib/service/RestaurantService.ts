import { ErrorCode } from "@calcom/lib/errorCodes";
import { ErrorWithCode } from "@calcom/lib/errors";

import {
  type RestaurantCreateInput,
  type RestaurantDto,
  RestaurantCreateInputSchema,
  type RestaurantUpdateInput,
  RestaurantUpdateInputSchema,
} from "../dto/types";
import type { IRestaurantRepository } from "../repository/IRestaurantRepository";

type Dependencies = {
  restaurantRepository: IRestaurantRepository;
};

export class RestaurantService {
  constructor(private readonly deps: Dependencies) {}

  async getById(id: string): Promise<RestaurantDto> {
    const restaurant = await this.deps.restaurantRepository.findById(id);
    if (!restaurant) {
      throw ErrorWithCode.Factory.NotFound(`Restaurant ${id} not found`);
    }
    return restaurant;
  }

  async getBySlug(slug: string): Promise<RestaurantDto> {
    const restaurant = await this.deps.restaurantRepository.findBySlug(slug);
    if (!restaurant) {
      throw ErrorWithCode.Factory.NotFound(`Restaurant with slug "${slug}" not found`);
    }
    return restaurant;
  }

  async createRestaurant(input: RestaurantCreateInput): Promise<RestaurantDto> {
    const parsed = RestaurantCreateInputSchema.parse(input);

    const existingByTeam = await this.deps.restaurantRepository.findByTeamId(parsed.teamId);
    if (existingByTeam) {
      throw new ErrorWithCode(
        ErrorCode.BadRequest,
        `Team ${parsed.teamId} already has a restaurant (${existingByTeam.slug})`
      );
    }

    const existingBySlug = await this.deps.restaurantRepository.findBySlug(parsed.slug);
    if (existingBySlug) {
      throw new ErrorWithCode(ErrorCode.BadRequest, `Slug "${parsed.slug}" is already taken`);
    }

    return this.deps.restaurantRepository.create(parsed);
  }

  async updateRestaurant(id: string, input: RestaurantUpdateInput): Promise<RestaurantDto> {
    const parsed = RestaurantUpdateInputSchema.parse(input);
    await this.getById(id);
    return this.deps.restaurantRepository.update(id, parsed);
  }

  async deleteRestaurant(id: string): Promise<void> {
    await this.getById(id);
    await this.deps.restaurantRepository.delete(id);
  }
}
