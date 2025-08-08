import { useState, useRef, useEffect } from 'react'

interface ImageFile {
  file: File
  url: string
  name: string
}

interface Position {
  x: number
  y: number
}

interface ImagePositionerProps {
  image1: ImageFile | null
  image2: ImageFile | null
  onImagesPositioned: (image1: ImageFile | null, image2: ImageFile | null, position1: Position, position2: Position) => void
}

export function ImagePositioner({ image1, image2, onImagesPositioned }: ImagePositionerProps) {
  const [position1, setPosition1] = useState<Position>({ x: 0, y: 0 })
  const [position2, setPosition2] = useState<Position>({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState<'image1' | 'image2' | null>(null)
  const [dragOffset, setDragOffset] = useState<Position>({ x: 0, y: 0 })
  const [showGrid, setShowGrid] = useState(true)
  const [zoom, setZoom] = useState(1)
  const [image2Opacity, setImage2Opacity] = useState(0.5)
  
  const containerRef = useRef<HTMLDivElement>(null)
  const img1Ref = useRef<HTMLImageElement>(null)
  const img2Ref = useRef<HTMLImageElement>(null)

  const centerImages = () => {
    if (!containerRef.current) return
    
    const containerRect = containerRef.current.getBoundingClientRect()
    const containerCenterX = containerRect.width / 2
    const containerCenterY = containerRect.height / 2
    
    // Center both images with a small offset between them
    const offset = 50 // pixels between images
    setPosition1({ x: containerCenterX - offset, y: containerCenterY })
    setPosition2({ x: containerCenterX + offset, y: containerCenterY })
  }

  useEffect(() => {
    if (image1 && image2) {
      // Reset positions and center images when images change
      setZoom(1)
      setImage2Opacity(0.5)
      
      // Use setTimeout to ensure container is rendered before centering
      setTimeout(() => {
        centerImages()
      }, 100)
    }
  }, [image1, image2])

  useEffect(() => {
    // Notify parent of current positions
    onImagesPositioned(image1, image2, position1, position2)
  }, [image1, image2, position1, position2, onImagesPositioned])

  const handleMouseDown = (e: React.MouseEvent, image: 'image1' | 'image2') => {
    e.preventDefault()
    setIsDragging(image)
    
    if (!containerRef.current) return
    
    const containerRect = containerRef.current.getBoundingClientRect()
    const currentPosition = image === 'image1' ? position1 : position2
    
    // Calculate offset from mouse position to current image position
    const mouseX = e.clientX - containerRect.left
    const mouseY = e.clientY - containerRect.top
    
    setDragOffset({
      x: mouseX - currentPosition.x,
      y: mouseY - currentPosition.y
    })
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !containerRef.current) return

    const rect = containerRef.current.getBoundingClientRect()
    const newX = e.clientX - rect.left - dragOffset.x
    const newY = e.clientY - rect.top - dragOffset.y

    if (isDragging === 'image1') {
      setPosition1({ x: newX, y: newY })
    } else {
      setPosition2({ x: newX, y: newY })
    }
  }

  const handleMouseUp = () => {
    setIsDragging(null)
  }

  const resetPositions = () => {
    centerImages()
  }

  if (!image1 || !image2) {
    return null
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-100 mb-4 text-center">
          Position Images for Alignment
        </h3>
        
        {/* Controls */}
        <div className="flex flex-wrap gap-4 justify-center items-center mb-6 p-4 bg-gray-700 rounded-lg">
          <div className="flex items-center gap-3">
            <label className="text-gray-300 text-sm font-medium">
              Zoom:
            </label>
            <input
              type="range"
              min="0.1"
              max="3"
              step="0.1"
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="w-24 h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-gray-300 text-sm w-12">
              {Math.round(zoom * 100)}%
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            <label className="text-gray-300 text-sm font-medium">
              Image 2 Opacity:
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={image2Opacity}
              onChange={(e) => setImage2Opacity(parseFloat(e.target.value))}
              className="w-24 h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-gray-300 text-sm w-12">
              {Math.round(image2Opacity * 100)}%
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            <label className="text-gray-300 text-sm font-medium">
              Grid:
            </label>
            <button
              onClick={() => setShowGrid(!showGrid)}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                showGrid 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
              }`}
            >
              {showGrid ? 'Hide' : 'Show'}
            </button>
          </div>
          
          <button
            onClick={resetPositions}
            className="px-4 py-2 bg-gray-600 text-white rounded font-medium hover:bg-gray-500 transition-colors"
          >
            Center Images
          </button>
        </div>
      </div>

      {/* Positioning Area */}
      <div className="relative bg-gray-900 rounded-lg overflow-hidden border border-gray-600">
        <div
          ref={containerRef}
          className="relative w-full h-96 cursor-move"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* Grid Background */}
          {showGrid && (
            <div 
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: `
                  linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
                `,
                backgroundSize: `${20 * zoom}px ${20 * zoom}px`
              }}
            />
          )}
          
          {/* Image 1 (Base Image) */}
          <div
            className={`absolute cursor-move select-none ${
              isDragging === 'image1' ? 'z-20' : 'z-10'
            }`}
            style={{
              transform: `translate(${position1.x}px, ${position1.y}px) scale(${zoom})`,
              transformOrigin: 'center'
            }}
            onMouseDown={(e) => handleMouseDown(e, 'image1')}
          >
            <div className="relative">
              <img
                ref={img1Ref}
                src={image1.url}
                alt={image1.name}
                className="max-w-xs max-h-48 object-contain rounded shadow-lg border-2 border-blue-400"
                draggable={false}
              />
            </div>
          </div>
          
          {/* Image 1 Label - Outside the image */}
          <div
            className="absolute z-30"
            style={{
              transform: `translate(${position1.x}px, ${position1.y - 30}px) scale(${zoom})`,
              transformOrigin: 'center'
            }}
          >
            <div className="bg-blue-600 text-white px-2 py-1 rounded text-xs font-medium shadow-lg">
              Image 1 (Base)
            </div>
          </div>
          
          {/* Image 2 (Overlay Image) */}
          <div
            className={`absolute cursor-move select-none ${
              isDragging === 'image2' ? 'z-20' : 'z-10'
            }`}
            style={{
              transform: `translate(${position2.x}px, ${position2.y}px) scale(${zoom})`,
              transformOrigin: 'center',
              opacity: image2Opacity
            }}
            onMouseDown={(e) => handleMouseDown(e, 'image2')}
          >
            <div className="relative">
              <img
                ref={img2Ref}
                src={image2.url}
                alt={image2.name}
                className="max-w-xs max-h-48 object-contain rounded shadow-lg border-2 border-green-400"
                draggable={false}
              />
            </div>
          </div>
          
          {/* Image 2 Label - Outside the image */}
          <div
            className="absolute z-30"
            style={{
              transform: `translate(${position2.x}px, ${position2.y - 30}px) scale(${zoom})`,
              transformOrigin: 'center'
            }}
          >
            <div className="bg-green-600 text-white px-2 py-1 rounded text-xs font-medium shadow-lg">
              Image 2 (Overlay) - {Math.round(image2Opacity * 100)}%
            </div>
          </div>
          
          {/* Instructions */}
          <div className="absolute bottom-4 left-4 bg-black/50 text-white px-3 py-2 rounded text-sm">
            Drag images to align • Adjust opacity for precise placement • Use zoom for details
          </div>
        </div>
      </div>
      
      {/* Position Info */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-center">
        <div className="p-3 bg-gray-700 rounded">
          <div className="text-blue-400 font-medium">Image 1 Position</div>
          <div className="text-gray-300 text-sm">
            X: {Math.round(position1.x)}px, Y: {Math.round(position1.y)}px
          </div>
        </div>
        <div className="p-3 bg-gray-700 rounded">
          <div className="text-green-400 font-medium">Image 2 Position</div>
          <div className="text-gray-300 text-sm">
            X: {Math.round(position2.x)}px, Y: {Math.round(position2.y)}px
          </div>
        </div>
      </div>
      
      {/* Alignment Tips */}
      <div className="mt-4 p-4 bg-blue-900/20 border border-blue-600/30 rounded-lg">
        <h4 className="text-blue-400 font-medium mb-2">Alignment Tips:</h4>
        <ul className="text-gray-300 text-sm space-y-1">
          <li>• Use the opacity slider to make Image 2 transparent for precise alignment</li>
          <li>• Zoom in to see fine details and align pixel-perfect</li>
          <li>• Toggle the grid for reference lines</li>
          <li>• Image 1 is the base, Image 2 is the overlay</li>
        </ul>
      </div>
    </div>
  )
}
