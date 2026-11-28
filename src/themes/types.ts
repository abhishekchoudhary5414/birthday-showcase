export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'date'
  | 'time'
  | 'url'
  | 'image'
  | 'boolean'
  | 'select';

export interface ThemeFieldSchema {
  key: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  helperText?: string;
  required?: boolean;
  options?: { label: string; value: string }[];
}

export interface ThemeSectionSchema {
  id: string;
  title: string;
  description?: string;
  fields: ThemeFieldSchema[];
}

export interface ThemeDefinition {
  id: string;
  slug: 'panda-theme' | 'barbie-theme' | string;
  name: string;
  tagline: string;
  description: string;
  priceInr: number;
  priceUsd: number;
  previewImage: string;
  accentToken: string;
  features: string[];
  sections: ThemeSectionSchema[];
  defaultContent: Record<string, unknown>;
}
