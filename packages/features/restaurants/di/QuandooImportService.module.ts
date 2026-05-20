import { bindModuleToClassOnToken, createModule, type ModuleLoader } from "@calcom/features/di/di";
import { QuandooImportService } from "@calcom/features/restaurants/lib/import/quandoo/QuandooImportService";

import { moduleLoader as reservationRepoModuleLoader } from "./RestaurantReservationRepository.module";
import { RESTAURANT_DI_TOKENS } from "./tokens";

const thisModule = createModule();
const token = RESTAURANT_DI_TOKENS.QUANDOO_IMPORT_SERVICE;
const moduleToken = RESTAURANT_DI_TOKENS.QUANDOO_IMPORT_SERVICE_MODULE;

const loadModule = bindModuleToClassOnToken({
  module: thisModule,
  moduleToken,
  token,
  classs: QuandooImportService,
  depsMap: {
    reservationRepository: reservationRepoModuleLoader,
  },
});

export const moduleLoader: ModuleLoader = {
  token,
  loadModule,
};

export type { QuandooImportService };
