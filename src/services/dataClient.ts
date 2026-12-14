import type {
  AdmissionsMonthlyDataset,
  ClaimsByPayerDataset,
  ClaimsMonthlyDataset,
  EncountersByClassDataset,
  KpisDataset,
  PatientsDemographicsDataset,
  PipelineStatusDataset,
  TopConditionsDataset,
  TopDiagnosesDataset,
} from '../types/mediflow';

const DEFAULT_BASE_URL = '/data/';

export function getDataBaseUrl(): string {
  const configured = import.meta.env.VITE_DATA_BASE_URL;
  if (typeof configured === 'string' && configured.trim().length > 0) {
    const trimmed = configured.trim();
    return trimmed.endsWith('/') ? trimmed : `${trimmed}/`;
  }
  return DEFAULT_BASE_URL;
}

export function isRemoteDataUrl(): boolean {
  const base = getDataBaseUrl();
  return base.startsWith('https://') || base.startsWith('http://');
}

export class DataFetchError extends Error {
  public readonly endpoint: string;
  public readonly statusCode?: number;

  constructor(message: string, endpoint: string, statusCode?: number) {
    super(message);
    this.name = 'DataFetchError';
    this.endpoint = endpoint;
    this.statusCode = statusCode;
  }
}

async function fetchJson<T>(filename: string, signal?: AbortSignal): Promise<T> {
  const baseUrl = getDataBaseUrl();
  const url = `${baseUrl}${filename}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new DataFetchError(
      `Unable to reach ${filename}. Check network connectivity or VITE_DATA_BASE_URL.`,
      url,
    );
  }

  if (!response.ok) {
    throw new DataFetchError(
      `Failed to load ${filename} (HTTP ${response.status}).`,
      url,
      response.status,
    );
  }

  try {
    const data = (await response.json()) as T;
    return data;
  } catch {
    throw new DataFetchError(
      `Invalid JSON payload received from ${filename}.`,
      url,
    );
  }
}

export const mediflowDataClient = {
  getKpis: (signal?: AbortSignal) => fetchJson<KpisDataset>('kpis.json', signal),
  getAdmissionsMonthly: (signal?: AbortSignal) =>
    fetchJson<AdmissionsMonthlyDataset>('admissions_monthly.json', signal),
  getEncountersByClass: (signal?: AbortSignal) =>
    fetchJson<EncountersByClassDataset>('encounters_by_class.json', signal),
  getTopDiagnoses: (signal?: AbortSignal) =>
    fetchJson<TopDiagnosesDataset>('top_diagnoses.json', signal),
  getClaimsMonthly: (signal?: AbortSignal) =>
    fetchJson<ClaimsMonthlyDataset>('claims_monthly.json', signal),
  getClaimsByPayer: (signal?: AbortSignal) =>
    fetchJson<ClaimsByPayerDataset>('claims_by_payer.json', signal),
  getPatientsDemographics: (signal?: AbortSignal) =>
    fetchJson<PatientsDemographicsDataset>('patients_demographics.json', signal),
  getTopConditions: (signal?: AbortSignal) =>
    fetchJson<TopConditionsDataset>('top_conditions.json', signal),
  getPipelineStatus: (signal?: AbortSignal) =>
    fetchJson<PipelineStatusDataset>('pipeline_status.json', signal),
};
