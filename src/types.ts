export interface LoginRequest {
  login: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  expire: string; 
}

export interface IInfoResponse { 
  eventFiltersInfo: {
    usedCompanyCount: number;
    companyLimit: number;
  }
}

export interface IHistogramsRequest { 
  issueDateInterval: {
    startDate: string; 
    endDate: string;     
  };
  searchContext: {
    targetSearchEntitiesContext: {
      targetSearchEntities: TargetSearchEntity[];
      onlyMainRole: boolean;
      tonality?: string;
      onlyWithRiskFactors: boolean;
      riskFactors: FilterGroup;
      themes: FilterGroup;
    };
    themesFilter: FilterGroup;
  };
  searchArea: {
    includedSources: string[];
    excludedSources: string[];
    includedSourceGroups: string[];
    excludedSourceGroups: string[];
  };
  attributeFilters: {
    excludeTechNews: boolean;
    excludeAnnouncements: boolean;
    excludeDigests: boolean;
  };
  similarMode: string;
  limit: number;
  sortType: string;
  sortDirectionType: string;
  intervalType: string;
  histogramTypes: string[];
}

export interface TargetSearchEntity {
  type: string;
  sparkId: number | null;
  entityId: number | null;
  inn: number | null;
  maxFullness: boolean;
  inBusinessNews: boolean | null;
}

export interface FilterGroup {
  and: string[];
  or: string[];
  not: string[];
}

export interface IHistogramsResponse {
  data: IHistogramItem[];
}

export interface IHistogramPoint {
  date: string;
  value: number;
}

export interface IHistogramItem {
  data: IHistogramPoint[];
  histogramType: string; 
}

export interface IObjectSearchRequest extends IHistogramsRequest {}

export interface SearchResultItem {
  encodedId: string;
  influence: number;
  similarCount: number;
}

export interface IObjectSearchResponse {
  items: SearchResultItem[];
  mappings: Array<{
    inn: string;
    entityIds: number[];
  }>;
}

export interface IDocumentsRequest {
  ids: string[];
}

export interface ScanDoc {
  schemaVersion: string;
  id: string;
  version: number;
  issueDate: string;
  url: string;
  source: {
    id: number;
    groupId: number;
    name: string;
    categoryId: number;
    levelId: number;
  };
  dedupClusterId: string;
  title: {
    text: string;
    markup: string;
  };
  content: {
    markup: string;
  };
  entities: {
    companies: CompanyEntity[];
    people: PersonEntity[];
    themes: ThemeEntity[];
    locations: LocationEntity[];
  };
  attributes: {
    isTechNews: boolean;
    isAnnouncement: boolean;
    isDigest: boolean;
    influence: number;
    wordCount: number;
    coverage: {
      value: number;
      state: string;
    };
  };
  language: string;
}

export interface CompanyEntity {
  suggestedCompanies?: Array<{
    sparkId: number;
    inn: string;
    ogrn: string;
    searchPrecision: string;
  }>;
  resolveInfo?: {
    resolveApproaches: string[];
  };
  tags?: string[];
  isSpeechAuthor: boolean;
  localId: number;
  name: string;
  entityId: number;
  isMainRole: boolean;
}

export interface PersonEntity {
  localId: number;
  name: string;
  entityId: number;
}

export interface ThemeEntity {
  localId: number;
  name: string;
  entityId: number;
  tonality: string;
  participant?: {
    localId: number;
    type: string;
  };
}

export interface LocationEntity {
  code?: {
    countryCode: string;
    regionCode: string;
  };
  localId: number;
  name: string;
  isMainRole: boolean;
}

export interface DocumentError {
  errorCode: string;
  errorMessage: string;
}

export interface DocumentResponseItem {
  ok?: ScanDoc;
  fail?: DocumentError;
}

export type IDocumentsResponse = DocumentResponseItem[];