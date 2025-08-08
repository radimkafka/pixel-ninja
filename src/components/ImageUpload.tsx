import { useState, useRef, DragEvent } from 'react'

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
    <div className="image-upload">
      <h2>Upload Images for Comparison</h2>
      <p>Drag and drop or click to upload two images</p>
      
      <div className="upload-container">
        {/* Image 1 Upload Area */}
        <div className="upload-area">
          <h3>Image 1</h3>
          <div
            className={`drop-zone ${isDragOver && dragTarget === 'image1' ? 'drag-over' : ''} ${image1 ? 'has-image' : ''}`}
            onDragOver={(e) => handleDragOver(e, 'image1')}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, 'image1')}
            onClick={() => fileInput1Ref.current?.click()}
          >
            {image1 ? (
              <div className="image-preview">
                <img src={image1.url} alt={image1.name} />
                <div className="image-info">
                  <span>{image1.name}</span>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation()
                      removeImage('image1')
                    }}
                    className="remove-btn"
                  >
                    ×
                  </button>
                </div>
              </div>
            ) : (
              <div className="upload-placeholder">
                <span>📁</span>
                <p>Drop image here or click to select</p>
              </div>
            )}
            <input
              ref={fileInput1Ref}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileInputChange(e, 'image1')}
              style={{ display: 'none' }}
            />
          </div>
        </div>

        {/* Image 2 Upload Area */}
        <div className="upload-area">
          <h3>Image 2</h3>
          <div
            className={`drop-zone ${isDragOver && dragTarget === 'image2' ? 'drag-over' : ''} ${image2 ? 'has-image' : ''}`}
            onDragOver={(e) => handleDragOver(e, 'image2')}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, 'image2')}
            onClick={() => fileInput2Ref.current?.click()}
          >
            {image2 ? (
              <div className="image-preview">
                <img src={image2.url} alt={image2.name} />
                <div className="image-info">
                  <span>{image2.name}</span>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation()
                      removeImage('image2')
                    }}
                    className="remove-btn"
                  >
                    ×
                  </button>
                </div>
              </div>
            ) : (
              <div className="upload-placeholder">
                <span>📁</span>
                <p>Drop image here or click to select</p>
              </div>
            )}
            <input
              ref={fileInput2Ref}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileInputChange(e, 'image2')}
              style={{ display: 'none' }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
