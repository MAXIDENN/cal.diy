import { createContainer } from "@calcom/features/di/di";

import {
  type RestaurantService,
  moduleLoader as restaurantServiceModuleLoader,
} from "./RestaurantService.module";

const container = createContainer();

export function getRestaurantService(): RestaurantService {
  restaurantServiceModuleLoader.loadModule(container);
  return container.get<RestaurantService>(restaurantServiceModuleLoader.token);
}
