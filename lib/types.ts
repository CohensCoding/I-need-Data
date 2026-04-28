export type DatasetSource =
  | "kaggle"
  | "huggingface"
  | "github"
  | "datagov"
  | "zenodo";

export interface DatasetResult {
  id: string; // unique within source
  source: DatasetSource;
  title: string;
  description: string;
  url: string; // direct link to dataset
  tags: string[];
  lastUpdated?: string; // ISO date
  updatedAt?: string; // ISO date (source-specific)
  size?: string; // human-readable, e.g. "2.3 GB" or "10k rows"
  popularity?: number; // 0-1
  stars?: number; // GitHub stars (when available)
  topics?: string[]; // source topics (when available)
  relevanceScore?: number; // computed at search time
}

export interface SearchResponse {
  query: string;
  results: DatasetResult[];
  sourceErrors: { source: DatasetSource; error: string }[];
  totalDuration: number; // ms
}

