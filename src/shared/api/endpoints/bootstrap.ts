import { http } from "@/shared/api/http";
import type { BootstrapResponse } from "@/shared/api/types";

export const bootstrapApi = {
  load: () => http.get<BootstrapResponse>("/api/bootstrap"),
};
