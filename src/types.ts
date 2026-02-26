export interface SubCriteria {
  id: string;
  name: string;
  weight: number; // Weight relative to the parent criteria (0-100)
}

export interface NonCostCriteria {
  id: string;
  name: string;
  description?: string;
  weight: number; // Weight relative to total non-cost (0-100)
  subCriteria: SubCriteria[];
}

export interface OptionData {
  id: string;
  name: string;
  description?: string;
  isBaseCase: boolean;
  nonCostScores: Record<string, number>; // subCriteriaId -> score (0-100)
  costs: {
    capex: number;
    opex: number;
    totex: number;
  };
}

export interface AssessmentResult {
  optionId: string;
  optionName: string;
  performance: number;
  categoryScores: Record<string, number>; // criteriaId -> weighted score (0-100)
  valueCapex: number;
  valueOpex: number;
  valueTotex: number;
  isBaseCase: boolean;
}
