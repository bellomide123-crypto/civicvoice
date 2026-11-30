export interface HealthResponse {
  application_name: string;
  status: "healthy" | string;
  api_version: string;
}
