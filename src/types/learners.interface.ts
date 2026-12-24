export type Learner = {
  id: string;
  name: string;
  phone: string | null;
  roll: string | null;
  semester: number | null;
  shift: string | null;
  group: string | null;
  email?: string;
  status?: string;
};

export type LearnersMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages?: number;
};