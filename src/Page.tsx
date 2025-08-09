import type React from "react"

import { useState, useRef } from "react"
import { Upload, X, Move, ZoomIn, Download, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
// import jsPDF from "jspdf"
// import html2canvas from "html2canvas"

interface UploadedImage {
  id: string
  file: File
  url: string
  name: string
  size: number
}

export default function ImageComparisonApp() {
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([])
  const [selectedImages, setSelectedImages] = useState<UploadedImage[]>([])
  const [comparisonMode, setComparisonMode] = useState<"side-by-side" | "overlay" | "split">("side-by-side")
  const [opacity, setOpacity] = useState([50])
  const [zoom, setZoom] = useState([100])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isGeneratingReport, setIsGeneratingReport] = useState(false)
  const [reportSettings, setReportSettings] = useState({
    includeMetadata: true,
    includeSettings: true,
    reportTitle: "PixelNinja Comparison Report",
    notes: "",
  })

  const handleFileUpload = (files: FileList | null) => {
    if (!files) return

    Array.from(files).forEach((file) => {
      if (file.type.startsWith("image/")) {
        const id = Math.random().toString(36).substr(2, 9)
        const url = URL.createObjectURL(file)
        const newImage: UploadedImage = {
          id,
          file,
          url,
          name: file.name,
          size: file.size,
        }
        setUploadedImages((prev) => [...prev, newImage])
      }
    })
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    handleFileUpload(e.dataTransfer.files)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const removeImage = (id: string) => {
    setUploadedImages((prev) => prev.filter((img) => img.id !== id))
    setSelectedImages((prev) => prev.filter((img) => img.id !== id))
  }

  const toggleImageSelection = (image: UploadedImage) => {
    setSelectedImages((prev) => {
      const isSelected = prev.find((img) => img.id === image.id)
      if (isSelected) {
        return prev.filter((img) => img.id !== image.id)
      } else if (prev.length < 4) {
        return [...prev, image]
      }
      return prev
    })
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

//   const generatePDFReport = async () => {
//     if (selectedImages.length === 0) return

//     setIsGeneratingReport(true)

//     try {
//       const pdf = new jsPDF("p", "mm", "a4")
//       const pageWidth = pdf.internal.pageSize.getWidth()
//       const pageHeight = pdf.internal.pageSize.getHeight()
//       let yPosition = 20

//       // Header
//       pdf.setFontSize(20)
//       pdf.setFont("helvetica", "bold")
//       pdf.text(reportSettings.reportTitle, pageWidth / 2, yPosition, { align: "center" })
//       yPosition += 15

//       // Date and time
//       pdf.setFontSize(10)
//       pdf.setFont("helvetica", "normal")
//       const now = new Date()
//       pdf.text(`Generated on: ${now.toLocaleDateString()} at ${now.toLocaleTimeString()}`, pageWidth / 2, yPosition, {
//         align: "center",
//       })
//       yPosition += 20

//       // Comparison details
//       if (reportSettings.includeSettings) {
//         pdf.setFontSize(14)
//         pdf.setFont("helvetica", "bold")
//         pdf.text("Comparison Details", 20, yPosition)
//         yPosition += 10

//         pdf.setFontSize(10)
//         pdf.setFont("helvetica", "normal")
//         pdf.text(`Comparison Mode: ${comparisonMode.replace("-", " ").toUpperCase()}`, 20, yPosition)
//         yPosition += 6
//         pdf.text(`Number of Images: ${selectedImages.length}`, 20, yPosition)
//         yPosition += 6
//         pdf.text(`Zoom Level: ${zoom[0]}%`, 20, yPosition)
//         yPosition += 6

//         if (comparisonMode === "overlay") {
//           pdf.text(`Overlay Opacity: ${opacity[0]}%`, 20, yPosition)
//           yPosition += 6
//         }
//         yPosition += 10
//       }

//       // Image metadata
//       if (reportSettings.includeMetadata) {
//         pdf.setFontSize(14)
//         pdf.setFont("helvetica", "bold")
//         pdf.text("Image Information", 20, yPosition)
//         yPosition += 10

//         selectedImages.forEach((image, index) => {
//           pdf.setFontSize(10)
//           pdf.setFont("helvetica", "bold")
//           pdf.text(`${index + 1}. ${image.name}`, 20, yPosition)
//           yPosition += 6

//           pdf.setFont("helvetica", "normal")
//           pdf.text(`   File Size: ${formatFileSize(image.size)}`, 20, yPosition)
//           yPosition += 6
//           pdf.text(`   File Type: ${image.file.type}`, 20, yPosition)
//           yPosition += 8
//         })
//         yPosition += 5
//       }

//       // Notes section
//       if (reportSettings.notes.trim()) {
//         pdf.setFontSize(14)
//         pdf.setFont("helvetica", "bold")
//         pdf.text("Notes", 20, yPosition)
//         yPosition += 10

//         pdf.setFontSize(10)
//         pdf.setFont("helvetica", "normal")
//         const splitNotes = pdf.splitTextToSize(reportSettings.notes, pageWidth - 40)
//         pdf.text(splitNotes, 20, yPosition)
//         yPosition += splitNotes.length * 5 + 10
//       }

//       // Capture comparison view
//       const comparisonElement = document.getElementById("comparison-view")
//       if (comparisonElement) {
//         const canvas = await html2canvas(comparisonElement, {
//           scale: 2,
//           useCORS: true,
//           allowTaint: true,
//         })

//         const imgData = canvas.toDataURL("image/png")
//         const imgWidth = pageWidth - 40
//         const imgHeight = (canvas.height * imgWidth) / canvas.width

//         // Check if we need a new page
//         if (yPosition + imgHeight > pageHeight - 20) {
//           pdf.addPage()
//           yPosition = 20
//         }

//         pdf.setFontSize(14)
//         pdf.setFont("helvetica", "bold")
//         pdf.text("Comparison View", 20, yPosition)
//         yPosition += 10

//         pdf.addImage(imgData, "PNG", 20, yPosition, imgWidth, imgHeight)
//       }

//       // Save the PDF
//       const fileName = `${reportSettings.reportTitle.replace(/[^a-z0-9]/gi, "_").toLowerCase()}_${now.getTime()}.pdf`
//       pdf.save(fileName)
//     } catch (error) {
//       console.error("Error generating PDF report:", error)
//       alert("Error generating PDF report. Please try again.")
//     } finally {
//       setIsGeneratingReport(false)
//     }
//   }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        <div className="mb-8 flex items-center gap-4">
          <div className="flex items-center gap-3">
            <Image src="/pixelninja-icon.png" alt="PixelNinja Logo" width={48} height={48} className="rounded-lg" />
            <div>
              <h1 className="text-4xl font-bold mb-2">PixelNinja</h1>
              <p className="text-muted-foreground">Upload, position, and compare your images with ninja precision</p>
            </div>
          </div>
        </div>

        <Tabs defaultValue="upload" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="upload">1. Upload Images</TabsTrigger>
            <TabsTrigger value="position">2. Position Images</TabsTrigger>
            <TabsTrigger value="compare">3. Compare</TabsTrigger>
          </TabsList>

          {/* Upload Section */}
          <TabsContent value="upload" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Upload Images
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center hover:border-muted-foreground/50 transition-colors cursor-pointer"
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">Drop images here or click to browse</h3>
                  <p className="text-muted-foreground mb-4">Support for JPG, PNG, GIF, and WebP formats</p>
                  <Button variant="outline">Choose Files</Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e.target.files)}
                  />
                </div>

                {uploadedImages.length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-lg font-semibold mb-4">Uploaded Images ({uploadedImages.length})</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {uploadedImages.map((image) => (
                        <div key={image.id} className="relative group">
                          <div className="aspect-square rounded-lg overflow-hidden border">
                            <Image
                              src={image.url || "/placeholder.svg"}
                              alt={image.name}
                              width={200}
                              height={200}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => removeImage(image.id)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                          <div className="mt-2">
                            <p className="text-sm font-medium truncate">{image.name}</p>
                            <p className="text-xs text-muted-foreground">{formatFileSize(image.size)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Position Section */}
          <TabsContent value="position" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Move className="h-5 w-5" />
                  Position Images for Comparison
                </CardTitle>
              </CardHeader>
              <CardContent>
                {uploadedImages.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No images uploaded yet. Go to the Upload tab to add images.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div>
                      <p className="text-sm text-muted-foreground mb-4">
                        Select up to 4 images for comparison. Click on images to select/deselect them.
                      </p>
                      <div className="flex items-center gap-2 mb-4">
                        <Badge variant="outline">{selectedImages.length}/4 selected</Badge>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {uploadedImages.map((image) => {
                        const isSelected = selectedImages.find((img) => img.id === image.id)
                        return (
                          <div
                            key={image.id}
                            className={`relative cursor-pointer transition-all ${
                              isSelected
                                ? "ring-2 ring-primary ring-offset-2"
                                : "hover:ring-2 hover:ring-muted-foreground/50 hover:ring-offset-2"
                            }`}
                            onClick={() => toggleImageSelection(image)}
                          >
                            <div className="aspect-square rounded-lg overflow-hidden border">
                              <Image
                                src={image.url || "/placeholder.svg"}
                                alt={image.name}
                                width={200}
                                height={200}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            {isSelected && (
                              <div className="absolute top-2 left-2">
                                <Badge className="bg-primary text-primary-foreground">
                                  {selectedImages.findIndex((img) => img.id === image.id) + 1}
                                </Badge>
                              </div>
                            )}
                            <div className="mt-2">
                              <p className="text-sm font-medium truncate">{image.name}</p>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    {selectedImages.length > 0 && (
                      <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                        <h4 className="font-semibold mb-2">Selected Images Preview</h4>
                        <div className="flex gap-2 flex-wrap">
                          {selectedImages.map((image, index) => (
                            <div
                              key={image.id}
                              className="flex items-center gap-2 bg-background px-3 py-1 rounded-full text-sm"
                            >
                              <span className="font-medium">{index + 1}.</span>
                              <span className="truncate max-w-24">{image.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Compare Section */}
          <TabsContent value="compare" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ZoomIn className="h-5 w-5" />
                  Compare Images
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedImages.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">
                      No images selected for comparison. Go to the Position tab to select images.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Comparison Controls */}
                    <div className="flex flex-wrap gap-4 items-center justify-between">
                      <div className="flex gap-2">
                        <Button
                          variant={comparisonMode === "side-by-side" ? "default" : "outline"}
                          size="sm"
                          onClick={() => setComparisonMode("side-by-side")}
                        >
                          Side by Side
                        </Button>
                        <Button
                          variant={comparisonMode === "overlay" ? "default" : "outline"}
                          size="sm"
                          onClick={() => setComparisonMode("overlay")}
                          disabled={selectedImages.length !== 2}
                        >
                          Overlay
                        </Button>
                        <Button
                          variant={comparisonMode === "split" ? "default" : "outline"}
                          size="sm"
                          onClick={() => setComparisonMode("split")}
                          disabled={selectedImages.length !== 2}
                        >
                          Split View
                        </Button>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                        //   onClick={generatePDFReport}
                          disabled={isGeneratingReport || selectedImages.length === 0}
                        >
                          {isGeneratingReport ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                              Generating...
                            </>
                          ) : (
                            <>
                              <Download className="h-4 w-4 mr-2" />
                              Generate Report
                            </>
                          )}
                        </Button>
                        <Button variant="outline" size="sm">
                          <Share2 className="h-4 w-4 mr-2" />
                          Share
                        </Button>
                      </div>
                    </div>

                    {/* Comparison Controls */}
                    {comparisonMode === "overlay" && selectedImages.length === 2 && (
                      <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-2 flex-1">
                          <Label htmlFor="opacity" className="text-sm font-medium">
                            Opacity:
                          </Label>
                          <Slider
                            id="opacity"
                            min={0}
                            max={100}
                            step={1}
                            value={opacity}
                            onValueChange={setOpacity}
                            className="flex-1"
                          />
                          <span className="text-sm font-medium w-12">{opacity[0]}%</span>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2 flex-1">
                        <Label htmlFor="zoom" className="text-sm font-medium">
                          Zoom:
                        </Label>
                        <Slider
                          id="zoom"
                          min={25}
                          max={200}
                          step={5}
                          value={zoom}
                          onValueChange={setZoom}
                          className="flex-1"
                        />
                        <span className="text-sm font-medium w-12">{zoom[0]}%</span>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setZoom([100])}>
                        Reset
                      </Button>
                    </div>

                    {selectedImages.length > 0 && (
                      <Card className="mb-6">
                        <CardHeader>
                          <CardTitle className="text-lg">Report Settings</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="reportTitle">Report Title</Label>
                              <input
                                id="reportTitle"
                                type="text"
                                value={reportSettings.reportTitle}
                                onChange={(e) =>
                                  setReportSettings((prev) => ({ ...prev, reportTitle: e.target.value }))
                                }
                                className="w-full px-3 py-2 border border-input rounded-md text-sm"
                                placeholder="Enter report title"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Include in Report</Label>
                              <div className="flex gap-4">
                                <label className="flex items-center space-x-2 text-sm">
                                  <input
                                    type="checkbox"
                                    checked={reportSettings.includeMetadata}
                                    onChange={(e) =>
                                      setReportSettings((prev) => ({ ...prev, includeMetadata: e.target.checked }))
                                    }
                                    className="rounded"
                                  />
                                  <span>Image Metadata</span>
                                </label>
                                <label className="flex items-center space-x-2 text-sm">
                                  <input
                                    type="checkbox"
                                    checked={reportSettings.includeSettings}
                                    onChange={(e) =>
                                      setReportSettings((prev) => ({ ...prev, includeSettings: e.target.checked }))
                                    }
                                    className="rounded"
                                  />
                                  <span>Comparison Settings</span>
                                </label>
                              </div>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="notes">Notes (Optional)</Label>
                            <textarea
                              id="notes"
                              value={reportSettings.notes}
                              onChange={(e) => setReportSettings((prev) => ({ ...prev, notes: e.target.value }))}
                              className="w-full px-3 py-2 border border-input rounded-md text-sm resize-none"
                              rows={3}
                              placeholder="Add any notes or observations about the comparison..."
                            />
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Comparison View */}
                    <div id="comparison-view" className="border rounded-lg overflow-hidden bg-muted/25">
                      {comparisonMode === "side-by-side" && (
                        <div
                          className={`grid gap-2 p-4 ${
                            selectedImages.length === 1
                              ? "grid-cols-1"
                              : selectedImages.length === 2
                                ? "grid-cols-2"
                                : selectedImages.length === 3
                                  ? "grid-cols-3"
                                  : "grid-cols-2"
                          }`}
                        >
                          {selectedImages.map((image, index) => (
                            <div key={image.id} className="space-y-2">
                              <div className="aspect-square rounded-lg overflow-hidden border bg-background">
                                <Image
                                  src={image.url || "/placeholder.svg"}
                                  alt={image.name}
                                  width={400}
                                  height={400}
                                  className="w-full h-full object-contain"
                                  style={{ transform: `scale(${zoom[0] / 100})` }}
                                />
                              </div>
                              <p className="text-sm font-medium text-center">{image.name}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {comparisonMode === "overlay" && selectedImages.length === 2 && (
                        <div className="relative p-4">
                          <div className="aspect-square rounded-lg overflow-hidden border bg-background relative">
                            <Image
                              src={selectedImages[0].url || "/placeholder.svg"}
                              alt={selectedImages[0].name}
                              width={600}
                              height={600}
                              className="w-full h-full object-contain absolute inset-0"
                              style={{ transform: `scale(${zoom[0] / 100})` }}
                            />
                            <Image
                              src={selectedImages[1].url || "/placeholder.svg"}
                              alt={selectedImages[1].name}
                              width={600}
                              height={600}
                              className="w-full h-full object-contain absolute inset-0"
                              style={{
                                opacity: opacity[0] / 100,
                                transform: `scale(${zoom[0] / 100})`,
                              }}
                            />
                          </div>
                          <div className="flex justify-between mt-2 text-sm">
                            <span>Base: {selectedImages[0].name}</span>
                            <span>
                              Overlay: {selectedImages[1].name} ({opacity[0]}%)
                            </span>
                          </div>
                        </div>
                      )}

                      {comparisonMode === "split" && selectedImages.length === 2 && (
                        <div className="relative p-4">
                          <div className="aspect-square rounded-lg overflow-hidden border bg-background relative">
                            <div className="absolute inset-0 flex">
                              <div className="w-1/2 overflow-hidden">
                                <Image
                                  src={selectedImages[0].url || "/placeholder.svg"}
                                  alt={selectedImages[0].name}
                                  width={600}
                                  height={600}
                                  className="w-full h-full object-contain"
                                  style={{ transform: `scale(${zoom[0] / 100})` }}
                                />
                              </div>
                              <div className="w-1/2 overflow-hidden">
                                <Image
                                  src={selectedImages[1].url || "/placeholder.svg"}
                                  alt={selectedImages[1].name}
                                  width={600}
                                  height={600}
                                  className="w-full h-full object-contain"
                                  style={{ transform: `scale(${zoom[0] / 100})` }}
                                />
                              </div>
                            </div>
                            <div className="absolute inset-y-0 left-1/2 w-0.5 bg-primary transform -translate-x-0.5"></div>
                          </div>
                          <div className="flex justify-between mt-2 text-sm">
                            <span>Left: {selectedImages[0].name}</span>
                            <span>Right: {selectedImages[1].name}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
