export type Kind = string;
export type Style = 'partial' | 'full' | 'hash';

export interface Options {
  style?: Style;
  countries?: string[];
  kinds?: string[];
}

export interface Finding {
  kind: Kind;
  value: string;
  start: number;
  end: number;
  valid?: boolean;
  reason?: string;
  meta?: Record<string, string>;
}

export interface Country {
  code: string;
  name: string;
  patterns: RegExp[];
  validate(value: string): { valid: boolean; reason?: string; meta?: Record<string, string> };
  mask(value: string): string;
}

export declare function find(text: string, opts?: Options): Finding[];
export declare function mask(text: string, opts?: Options): string;
export declare function maskObject<T>(value: T, opts?: Options): T;
export declare function countries(): Array<{ code: string; name: string }>;
export declare function digits(s: string): string;
