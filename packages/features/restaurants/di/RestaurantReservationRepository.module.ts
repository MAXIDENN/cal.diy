import { bindModuleToClassOnToken, createModule, type ModuleLoader } from "@calcom/features/di/di";
import { moduleLoader as prismaModuleLoader } from "@calcom/features/di/modules/Prisma";
import { PrismaRestaurantReservationRepository } from "@calcom/features/restaurants/lib/repository/PrismaRestaurantReservationRepository";

import { RESTAURANT_DI_TOKENS } from "./tokens";

const thisModule = createModule();
const token = RESTAURANT_DI_TOKENS.RESTAURANT_RESERVATION_REPOSITORY;
const moduleToken = RESTAURANT_DI_TOKENS.RESTAURANT_RESERVATION_REPOSITORY_MODULE;

const loadModule = bindModuleToClassOnToken({
  module: thisModule,
  moduleToken,
  token,
  classs: PrismaRestaurantReservationRepository,
  depsMap: {
    prismaClient: prismaModuleLoader,
  },
});

export const moduleLoader: ModuleLoader = {
  token,
  loadModule,
};
