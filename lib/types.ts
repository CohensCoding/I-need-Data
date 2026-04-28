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
  size?: string; // human-readable, e.g. "2.3 GB" or "10k rows"
  popularity?: number; // 0-1
  relevanceScore?: number; // computed at search time
}

export interface SearchResponse {
  query: string;
  results: DatasetResult[];
  sourceErrors: { source: DatasetSource; error: string }[];
  totalDuration: number; // ms
}

