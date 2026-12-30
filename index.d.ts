export type ExpiryRiskLevel = 'high' | 'medium' | 'low' | 'none' | 'unknown';

export interface ProviderEntry {
  hosts: string[];
  provider: string;
  category: 'dynamic_qr' | 'url_shortener';
  risk: 'high' | 'medium' | 'low';
  source: string;
  fact: string;
  checked_at: string;
}

export interface ExpiryCheckResult {
  input: string;
  host?: string;
  classification:
    | 'non_url_static'
    | 'frankqr_editable'
    | 'google_maps_share_link'
    | 'known_dynamic_qr_redirect'
    | 'known_url_shortener'
    | 'unknown';
  risk: ExpiryRiskLevel;
  provider: string | null;
  source: string | null;
  summary: string;
}

export declare const DATASET_META: {
  schema_version: string;
  dataset_version: string;
  updated_at: string;
  sources_checked_at: string;
  license: string;
};

export declare const PROVIDERS: ReadonlyArray<ProviderEntry>;
export declare const DOMAIN_ENTRIES: ReadonlyArray<ProviderEntry>;

export declare function findLinkHost(host: string): ProviderEntry | null;
export declare function isGoogleMapsShareLink(host: string, pathname?: string): boolean;
export declare function checkQrExpiryRisk(rawInput: string): ExpiryCheckResult;
