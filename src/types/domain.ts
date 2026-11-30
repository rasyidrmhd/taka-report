export const CATEGORIES = [
  { value: "manufacture", label: "Manufacture" },
  { value: "service-unit", label: "Service Unit" },
  { value: "repair-part", label: "Repair Part" },
  { value: "other", label: "Other" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["value"];

export const STEPS = [
  { key: "work-order-release", title: "Work Order Release" },
  { key: "work-plan", title: "Work Plan" },
  { key: "itp", title: "ITP" },
] as const;

export interface ProjectFormValues {
  category: CategoryId;
  workOrderRelease: {
    number: string;
    customer: string;
    scopeOfWork: string;
    release: string; // YYYY-MM-DD
    formNumber: string;
  };
  workPlan: {
    title: string;
    release: string;
    steps: { value: string }[];
  };
  itp: {
    title: string;
    release: string;
    steps: { step: string; description: string }[];
  };
}

export interface Project extends ProjectFormValues {
  id: string;
  createdAt: string;
}

export interface Draft {
  id: string;
  form: ProjectFormValues;
  updatedAt: string;
}

export interface TreeNode {
  id: string;
  name: string;
  children?: TreeNode[];
}

export const emptyForm = (): ProjectFormValues => ({
  category: "manufacture",
  workOrderRelease: {
    number: "",
    customer: "",
    scopeOfWork: "",
    release: "",
    formNumber: "",
  },
  workPlan: { title: "", release: "", steps: [] },
  itp: { title: "", release: "", steps: [] },
});

// Fills missing fields (e.g. projects saved before the new fields existed)
export const normalizeForm = (
  v: Partial<ProjectFormValues>,
): ProjectFormValues => {
  const base = emptyForm();
  return {
    category: v.category ?? base.category,
    workOrderRelease: { ...base.workOrderRelease, ...v.workOrderRelease },
    workPlan: { ...base.workPlan, ...v.workPlan },
    itp: { ...base.itp, ...v.itp },
  };
};

// Library data shape
export interface LibraryData {
  job: {
    "work-order-release": string[];
    "work-plan": string[];
    itp: string[];
  };
}

export function buildLibrary(projects: Project[]): LibraryData {
  return {
    job: {
      "work-order-release": projects.map((p) => p.workOrderRelease.number),
      "work-plan": [],
      itp: [],
    },
  };
}
