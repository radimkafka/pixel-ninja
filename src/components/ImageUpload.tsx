import { useState, useRef } from 'react'
import type { DragEvent } from 'react'

interface ImageFile {
  file: File
  url: string
  name: string
}

interface ImageUploadProps {
  onImagesSelected: (image1: ImageFile | null, image2: ImageFile | null) => void
}

export function ImageUpload({ onImagesSelected }: ImageUploadProps) {
  const [image1, setImage1] = useState<ImageFile | null>(null)
  const [image2, setImage2] = useState<ImageFile | null>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const [dragTarget, setDragTarget] = useState<'image1' | 'image2' | null>(null)
  
  const fileInput1Ref = useRef<HTMLInputElement>(null)
  const fileInput2Ref = useRef<HTMLInputElement>(null)

  const handleFileSelect = (file: File, target: 'image1' | 'image2') => {
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    const imageFile: ImageFile = {
      file,
      url: URL.createObjectURL(file),
      name: file.name
    }

    if (target === 'image1') {
      setImage1(imageFile)
    } else {
      setImage2(imageFile)
    }

    // Notify parent component
    const newImage1 = target === 'image1' ? imageFile : image1
    const newImage2 = target === 'image2' ? imageFile : image2
    onImagesSelected(newImage1, newImage2)
  }

  const handleDragOver = (e: DragEvent, target: 'image1' | 'image2') => {
    e.preventDefault()
    setIsDragOver(true)
    setDragTarget(target)
  }

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    setDragTarget(null)
  }

  const handleDrop = (e: DragEvent, target: 'image1' | 'image2') => {
    e.preventDefault()
    setIsDragOver(false)
    setDragTarget(null)

    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFileSelect(files[0], target)
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>, target: 'image1' | 'image2') => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileSelect(file, target)
    }
  }

  const removeImage = (target: 'image1' | 'image2') => {
    if (target === 'image1') {
      if (image1) URL.revokeObjectURL(image1.url)
      setImage1(null)
    } else {
      if (image2) URL.revokeObjectURL(image2.url)
      setImage2(null)
    }

    // Notify parent component
    const newImage1 = target === 'image1' ? null : image1
    const newImage2 = target === 'image2' ? null : image2
    onImagesSelected(newImage1, newImage2)
  }

  return (
    <div className="max-w-4xl mx-auto p-5">
      <h2 className="text-center text-2xl font-semibold text-gray-100 mb-3">
        Upload Images for Comparison
      </h2>
      <p className="text-center text-gray-400 mb-8">
        Drag and drop or click to upload two images
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Image 1 Upload Area */}
        <div className="upload-area">
          <h3 className="text-center text-lg font-medium text-gray-200 mb-3">
            Image 1
          </h3>
          <div
            className={`
              border-2 border-dashed rounded-lg p-5 text-center cursor-pointer transition-all duration-300
              min-h-[200px] flex items-center justify-center relative
              ${isDragOver && dragTarget === 'image1' 
                ? 'border-blue-400 bg-blue-900/20 scale-105' 
                : 'border-gray-600 bg-gray-700/50 hover:border-blue-400 hover:bg-blue-900/20'
              }
              ${image1 ? 'border-green-400 bg-green-900/20' : ''}
            `}
            onDragOver={(e) => handleDragOver(e, 'image1')}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, 'image1')}
            onClick={() => fileInput1Ref.current?.click()}
          >
            {image1 ? (
              <div className="w-full h-full">
                <img 
                  src={image1.url} 
                  alt={image1.name} 
                  className="max-w-full max-h-36 object-contain rounded shadow-lg"
                />
                <div className="flex justify-between items-center mt-3 p-2 bg-gray-600 rounded">
                  <span className="text-xs text-gray-300 truncate flex-1">
                    {image1.name}
                  </span>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation()
                      removeImage('image1')
                    }}
                    className="bg-red-500 text-white rounded-full w-6 h-6 text-sm font-bold ml-2 hover:bg-red-600 transition-colors"
                  >
                    ×
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-gray-400">
                <span className="text-5xl opacity-50">📁</span>
                <p className="text-sm">Drop image here or click to select</p>
              </div>
            )}
            <input
              ref={fileInput1Ref}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileInputChange(e, 'image1')}
              className="hidden"
            />
          </div>
        </div>

        {/* Image 2 Upload Area */}
        <div className="upload-area">
          <h3 className="text-center text-lg font-medium text-gray-200 mb-3">
            Image 2
          </h3>
          <div
            className={`
              border-2 border-dashed rounded-lg p-5 text-center cursor-pointer transition-all duration-300
              min-h-[200px] flex items-center justify-center relative
              ${isDragOver && dragTarget === 'image2' 
                ? 'border-blue-400 bg-blue-900/20 scale-105' 
                : 'border-gray-600 bg-gray-700/50 hover:border-blue-400 hover:bg-blue-900/20'
              }
              ${image2 ? 'border-green-400 bg-green-900/20' : ''}
            `}
            onDragOver={(e) => handleDragOver(e, 'image2')}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, 'image2')}
            onClick={() => fileInput2Ref.current?.click()}
          >
            {image2 ? (
              <div className="w-full h-full">
                <img 
                  src={image2.url} 
                  alt={image2.name} 
                  className="max-w-full max-h-36 object-contain rounded shadow-lg"
                />
                <div className="flex justify-between items-center mt-3 p-2 bg-gray-600 rounded">
                  <span className="text-xs text-gray-300 truncate flex-1">
                    {image2.name}
                  </span>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation()
                      removeImage('image2')
                    }}
                    className="bg-red-500 text-white rounded-full w-6 h-6 text-sm font-bold ml-2 hover:bg-red-600 transition-colors"
                  >
                    ×
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-gray-400">
                <span className="text-5xl opacity-50">📁</span>
                <p className="text-sm">Drop image here or click to select</p>
              </div>
            )}
            <input
              ref={fileInput2Ref}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileInputChange(e, 'image2')}
              className="hidden"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
