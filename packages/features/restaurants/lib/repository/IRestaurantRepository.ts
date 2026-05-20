import type { RestaurantCreateInput, RestaurantDto, RestaurantUpdateInput } from "../dto/types";

export interface IRestaurantRepository {
  findById(id: string): Promise<RestaurantDto | null>;
  findBySlug(slug: string): Promise<RestaurantDto | null>;
  findByTeamId(teamId: number): Promise<RestaurantDto | null>;
  create(input: RestaurantCreateInput): Promise<RestaurantDto>;
  update(id: string, input: RestaurantUpdateInput): Promise<RestaurantDto>;
  delete(id: string): Promise<void>;
}
