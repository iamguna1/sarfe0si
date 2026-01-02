
export interface ExtractedData {
  raw: string;
}

export interface FileData {
  file: File;
  preview: string;
  type: string;
  base64: string;
}

export enum ExtractionStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}
