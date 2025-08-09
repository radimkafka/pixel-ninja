import { useState, useRef } from 'react'
import type { DragEvent } from 'react'
import { Upload, X } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'

interface ImageFile {
  id: string
  file: File
  url: string
  name: string
  size: number
}

interface ImageUploadProps {
  onImagesSelected: (image1: ImageFile, image2: ImageFile) => void
}

export function ImageUpload({ onImagesSelected }: ImageUploadProps) {
  const [uploadedImages, setUploadedImages] = useState<ImageFile[]>([])
  const [isDragOver, setIsDragOver] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = (files: FileList | null) => {
    if (!files) return

    // Clear any previous errors
    setUploadError(null)
    
    const newImages: ImageFile[] = []
    
    // Process all files first
    Array.from(files).forEach((file) => {
      if (file.type.startsWith('image/') && newImages.length < 2) {
        // Check if we already have 2 images total
        if (uploadedImages.length + newImages.length >= 2) {
          setUploadError('Maximum of 2 images allowed. Please remove some images first.')
          return
        }
        
        const id = Math.random().toString(36).substr(2, 9)
        const url = URL.createObjectURL(file)
        const newImage: ImageFile = {
          id,
          file,
          url,
          name: file.name,
          size: file.size,
        }
        newImages.push(newImage)
      }
    })
    
    // Update state with all new images at once
    if (newImages.length > 0) {
      const updatedImages = [...uploadedImages, ...newImages].slice(0, 2)
      setUploadedImages(updatedImages)
      
      // If we now have 2 images, automatically trigger the callback
      if (updatedImages.length === 2) {
        onImagesSelected(updatedImages[0], updatedImages[1])
      }
    }
  }

  const handleDrop = (e: DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    handleFileUpload(e.dataTransfer.files)
  }

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = () => {
    setIsDragOver(false)
  }

  const removeImage = (id: string) => {
    setUploadedImages((prev) => prev.filter((img) => img.id !== id))
  }

  const clearAllImages = () => {
    // Revoke all object URLs to prevent memory leaks
    uploadedImages.forEach(img => URL.revokeObjectURL(img.url))
    setUploadedImages([])
    setUploadError(null)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Upload Images for Comparison
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-center text-muted-foreground mb-8">
          Select up to 2 images for comparison
        </p>
        
        <div
          className={`
            border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all duration-300
            ${isDragOver 
              ? 'border-primary bg-primary/10 scale-105' 
              : 'border-muted-foreground/25 bg-muted/25 hover:border-primary hover:bg-primary/10'
            }
            ${uploadedImages.length >= 2 ? 'border-green-500 bg-green-500/10' : ''}
          `}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">
            {uploadedImages.length >= 2 ? 'Images Ready!' : 'Drop images here or click to browse'}
          </h3>
          <p className="text-muted-foreground mb-4">
            {uploadedImages.length >= 2 
              ? 'You can now proceed to position your images' 
              : 'Support for JPG, PNG, GIF, and WebP formats'
            }
          </p>
          {uploadedImages.length < 2 && (
            <Button variant="outline">Choose Files</Button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => handleFileUpload(e.target.files)}
            className="hidden"
          />
        </div>

        {/* Error Display */}
        {uploadError && (
          <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-sm text-destructive">{uploadError}</p>
          </div>
        )}

        {uploadedImages.length > 0 && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold">
                Uploaded Images ({uploadedImages.length}/2)
              </h4>
              {uploadedImages.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearAllImages}
                  className="text-destructive hover:text-destructive"
                >
                  Clear All
                </Button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {uploadedImages.map((image) => (
                <div key={image.id} className="relative group">
                  <div className="aspect-square rounded-lg overflow-hidden border bg-muted/25">
                    <img
                      src={image.url}
                      alt={image.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.stopPropagation()
                      removeImage(image.id)
                    }}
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
  )
}
