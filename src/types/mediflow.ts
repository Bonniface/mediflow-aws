export interface BaseDataset {
  generated_at: string;
}

export interface KpiSummary {
  total_patients: number;
  patients_delta_pct: number;
  total_encounters: number;
  encounters_delta_pct: number;
  total_claims_cost_usd: number;
  claims_cost_delta_pct: number;
  avg_length_of_stay_days: number;
  avg_los_delta_days: number;
  readmission_rate_30d_pct: number;
  readmission_delta_pct: number;
  data_quality_score_pct: number;
  quality_checks_passed: number;
  quality_checks_total: number;
}

export interface KpisDataset extends BaseDataset {
  window_months: number;
  kpis: KpiSummary;
}

export interface MonthlyAdmissionPoint {
  month: string;
  label: string;
  total_admissions: number;
  inpatient: number;
  outpatient: number;
  emergency: number;
  wellness: number;
  avg_los_days: number;
  readmission_rate_pct: number;
}

export interface AdmissionsMonthlyDataset extends BaseDataset {
  months: MonthlyAdmissionPoint[];
}

export interface EncounterClassRecord {
  encounter_class: string;
  count: number;
  share_pct: number;
  total_cost_usd: number;
  avg_cost_usd: number;
  avg_los_days: number;
}

export interface EncountersByClassDataset extends BaseDataset {
  classes: EncounterClassRecord[];
}

export interface DiagnosisRecord {
  rank: number;
  code: string;
  description: string;
  category: string;
  encounter_count: number;
  unique_patients: number;
  avg_los_days: number;
  total_cost_usd: number;
}

export interface TopDiagnosesDataset extends BaseDataset {
  diagnoses: DiagnosisRecord[];
}

export interface MonthlyClaimPoint {
  month: string;
  label: string;
  total_billed_usd: number;
  covered_usd: number;
  out_of_pocket_usd: number;
  claim_count: number;
  coverage_ratio_pct: number;
}

export interface CostDistributionBucket {
  bucket: string;
  claim_count: number;
  share_pct: number;
  total_cost_usd: number;
}

export interface ClaimsMonthlyDataset extends BaseDataset {
  months: MonthlyClaimPoint[];
  cost_distribution: CostDistributionBucket[];
}

export interface PayerClaimRecord {
  payer: string;
  claim_count: number;
  avg_claim_cost_usd: number;
  total_cost_usd: number;
  covered_pct: number;
}

export interface ClaimsByPayerDataset extends BaseDataset {
  payers: PayerClaimRecord[];
}

export interface AgeGenderGroup {
  age_group: string;
  female: number;
  male: number;
  other: number;
  total: number;
  share_pct: number;
}

export interface PatientsDemographicsSummary {
  total_patients: number;
  active_patients_12m: number;
  median_age: number;
  female_pct: number;
  male_pct: number;
  other_pct: number;
}

export interface PatientsDemographicsDataset extends BaseDataset {
  summary: PatientsDemographicsSummary;
  age_gender_groups: AgeGenderGroup[];
}

export interface ConditionRecord {
  condition: string;
  snomed_code: string;
  patient_count: number;
  prevalence_pct: number;
  avg_encounters_per_patient: number;
}

export interface TopConditionsDataset extends BaseDataset {
  conditions: ConditionRecord[];
}

export type CheckStatus = 'pass' | 'warn' | 'fail';

export interface PipelineTableMetric {
  table_name: string;
  layer: string;
  rows_processed: number;
  null_rate_pct: number;
  last_updated: string;
  status: CheckStatus;
}

export interface QualityCheckRecord {
  id: string;
  category: string;
  check_name: string;
  table: string;
  rule: string;
  measured_value: string;
  status: CheckStatus;
}

export interface ArchitectureStage {
  step: number;
  name: string;
  service: string;
  artifact: string;
  detail: string;
}

export interface PipelineStatusDataset extends BaseDataset {
  last_successful_run: string;
  run_id: string;
  duration_seconds: number;
  overall_status: 'healthy' | 'warning' | 'failed';
  data_quality_score_pct: number;
  total_rows_processed: number;
  tables: PipelineTableMetric[];
  quality_checks: QualityCheckRecord[];
  architecture_stages: ArchitectureStage[];
}
