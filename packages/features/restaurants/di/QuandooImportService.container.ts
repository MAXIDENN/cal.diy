import { createContainer } from "@calcom/features/di/di";

import {
  type QuandooImportService,
  moduleLoader as quandooImportServiceModuleLoader,
} from "./QuandooImportService.module";

const container = createContainer();

export function getQuandooImportService(): QuandooImportService {
  quandooImportServiceModuleLoader.loadModule(container);
  return container.get<QuandooImportService>(quandooImportServiceModuleLoader.token);
}
