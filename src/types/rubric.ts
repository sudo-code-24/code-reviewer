/** 1–5 scores from the model; higher = better for every dimension. */
export type CodeRubric = {
  reusability: number;
  simplicity: number;
  maintainability: number;
  readability: number;
  testability: number;
  security: number;
};

export const RUBRIC_DIMENSIONS: {
  key: keyof CodeRubric;
  label: string;
  hint: string;
}[] = [
  {
    key: "reusability",
    label: "Reusability",
    hint: "DRY, composable modules",
  },
  {
    key: "simplicity",
    label: "Simplicity",
    hint: "Low incidental complexity",
  },
  {
    key: "maintainability",
    label: "Maintainability",
    hint: "Easy to change safely",
  },
  {
    key: "readability",
    label: "Readability",
    hint: "Clear naming & structure",
  },
  {
    key: "testability",
    label: "Testability",
    hint: "Observable, mockable seams",
  },
  {
    key: "security",
    label: "Security",
    hint: "Safe patterns & boundaries",
  },
];
