export interface UploadedImage {
  id: string
  file: File
  url: string
  name: string
  size: number
}

export interface ReportSettings {
  includeMetadata: boolean
  includeSettings: boolean
  reportTitle: string
  notes: string
}
