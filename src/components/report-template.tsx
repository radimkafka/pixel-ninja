import type { UploadedImage } from "../types"

interface ReportTemplateProps {
  selectedImages: UploadedImage[]
  comparisonMode: string
  zoom: number
  opacity?: number
  reportSettings: {
    reportTitle: string
    notes: string
    includeMetadata: boolean
    includeSettings: boolean
  }
}

export function ReportTemplate({ selectedImages, comparisonMode, zoom, opacity, reportSettings }: ReportTemplateProps) {
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  return (
    <div className="max-w-4xl mx-auto p-8 bg-white text-black">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-4">{reportSettings.reportTitle}</h1>
        <p className="text-gray-600">
          Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}
        </p>
      </div>

      {/* Executive Summary */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4 border-b-2 border-gray-200 pb-2">Executive Summary</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <strong>Comparison Mode:</strong> {comparisonMode.replace("-", " ").toUpperCase()}
          </div>
          <div>
            <strong>Images Compared:</strong> {selectedImages.length}
          </div>
          <div>
            <strong>Zoom Level:</strong> {zoom}%
          </div>
          {opacity !== undefined && (
            <div>
              <strong>Overlay Opacity:</strong> {opacity}%
            </div>
          )}
        </div>
      </div>

      {/* Image Details */}
      {reportSettings.includeMetadata && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 border-b-2 border-gray-200 pb-2">Image Information</h2>
          <div className="space-y-4">
            {selectedImages.map((image, index) => (
              <div key={image.id} className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-lg mb-2">
                  Image {index + 1}: {image.name}
                </h3>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <strong>File Size:</strong> {formatFileSize(image.size)}
                  </div>
                  <div>
                    <strong>File Type:</strong> {image.file.type}
                  </div>
                  <div>
                    <strong>Last Modified:</strong> {new Date(image.file.lastModified).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Analysis Notes */}
      {reportSettings.notes.trim() && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 border-b-2 border-gray-200 pb-2">Analysis Notes</h2>
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{reportSettings.notes}</p>
          </div>
        </div>
      )}

      {/* Comparison Results */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4 border-b-2 border-gray-200 pb-2">Comparison Results</h2>
        <p className="text-sm text-gray-600 mb-4">
          The comparison view is captured below showing the {comparisonMode.replace("-", " ")} layout with the current
          zoom and opacity settings applied.
        </p>
      </div>

      {/* Footer */}
      <div className="mt-12 pt-4 border-t border-gray-200 text-center text-xs text-gray-500">
        <p>This report was generated using the Image Comparison Tool</p>
        <p>Report ID: {Date.now().toString(36).toUpperCase()}</p>
      </div>
    </div>
  )
}
