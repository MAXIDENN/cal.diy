import { bindModuleToClassOnToken, createModule, type ModuleLoader } from "@calcom/features/di/di";
import { RestaurantService } from "@calcom/features/restaurants/lib/service/RestaurantService";

import { moduleLoader as restaurantRepositoryModuleLoader } from "./RestaurantRepository.module";
import { RESTAURANT_DI_TOKENS } from "./tokens";

const thisModule = createModule();
const token = RESTAURANT_DI_TOKENS.RESTAURANT_SERVICE;
const moduleToken = RESTAURANT_DI_TOKENS.RESTAURANT_SERVICE_MODULE;

const loadModule = bindModuleToClassOnToken({
  module: thisModule,
  moduleToken,
  token,
  classs: RestaurantService,
  depsMap: {
    restaurantRepository: restaurantRepositoryModuleLoader,
  },
});

export const moduleLoader: ModuleLoader = {
  token,
  loadModule,
};

export type { RestaurantService };
