import { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react'

interface ImageFile {
  id: string
  file: File
  url: string
  name: string
  size: number
}

interface Position {
  x: number
  y: number
}

interface ImagePositionerProps {
  image1: ImageFile | null
  image2: ImageFile | null
}

export interface ImagePositionerRef {
  getCurrentPositions: () => { position1: Position; position2: Position }
}

export const ImagePositioner = forwardRef<ImagePositionerRef, ImagePositionerProps>(({ image1, image2 }, ref) => {
  const [position1, setPosition1] = useState<Position>({ x: 0, y: 0 })
  const [position2, setPosition2] = useState<Position>({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState<'image1' | 'image2' | 'both' | null>(null)
  const [dragOffset, setDragOffset] = useState<Position>({ x: 0, y: 0 })
  const [showGrid, setShowGrid] = useState(true)
  const [zoom, setZoom] = useState(1)
  const [image2Opacity, setImage2Opacity] = useState(0.5)
  const [isFullscreen, setIsFullscreen] = useState(false)
  
  const containerRef = useRef<HTMLDivElement>(null)
  const img1Ref = useRef<HTMLImageElement>(null)
  const img2Ref = useRef<HTMLImageElement>(null)

  // Expose getCurrentPositions function to parent component
  useImperativeHandle(ref, () => ({
    getCurrentPositions: () => ({ position1, position2 })
  }), [position1, position2])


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

  // Remove automatic positioning callback - let user control when to proceed
  // useEffect(() => {
  //   // Notify parent of current positions
  //   onImagesPositioned(image1, image2, position1, position2)
  // }, [image1, image2, position1, position2, onImagesPositioned])

  // Add wheel event listener to prevent page scrolling
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const handleWheelEvent = (e: WheelEvent) => {
      e.preventDefault()
      e.stopPropagation()
      
      // Only zoom when Alt is held down
      if (e.altKey) {
        const delta = e.deltaY > 0 ? -0.1 : 0.1
        const newZoom = Math.max(0.1, Math.min(10, zoom + delta))
        setZoom(newZoom)
      }
      
      return false
    }

    container.addEventListener('wheel', handleWheelEvent, { passive: false })
    
    return () => {
      container.removeEventListener('wheel', handleWheelEvent)
    }
  }, [zoom, isFullscreen]) // Added isFullscreen dependency to re-attach when mode changes

  const handleMouseDown = (e: React.MouseEvent, image?: 'image1' | 'image2') => {
    e.preventDefault()
    
    if (!containerRef.current) return
    
    const containerRect = containerRef.current.getBoundingClientRect()
    const mouseX = e.clientX - containerRect.left
    const mouseY = e.clientY - containerRect.top
    
    // Middle mouse button (scroll wheel click) always moves both images
    if (e.button === 1) {
      setIsDragging('both')
      setDragOffset({
        x: mouseX,
        y: mouseY
      })
      return
    }
    
    if (image) {
      // Dragging a specific image with left mouse button
      setIsDragging(image)
      const currentPosition = image === 'image1' ? position1 : position2
      setDragOffset({
        x: mouseX - currentPosition.x,
        y: mouseY - currentPosition.y
      })
    } else {
      // Dragging empty space to move both images
      setIsDragging('both')
      setDragOffset({
        x: mouseX,
        y: mouseY
      })
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !containerRef.current) return

    const rect = containerRef.current.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    if (isDragging === 'image1') {
      const newX = mouseX - dragOffset.x
      const newY = mouseY - dragOffset.y
      setPosition1({ x: newX, y: newY })
    } else if (isDragging === 'image2') {
      const newX = mouseX - dragOffset.x
      const newY = mouseY - dragOffset.y
      setPosition2({ x: newX, y: newY })
    } else if (isDragging === 'both') {
      // Move both images together
      const deltaX = mouseX - dragOffset.x
      const deltaY = mouseY - dragOffset.y
      setPosition1(prev => ({ x: prev.x + deltaX, y: prev.y + deltaY }))
      setPosition2(prev => ({ x: prev.x + deltaX, y: prev.y + deltaY }))
      setDragOffset({ x: mouseX, y: mouseY })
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
              max="10"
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
          
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className={`px-4 py-2 rounded font-medium transition-colors ${
              isFullscreen 
                ? 'bg-red-600 text-white hover:bg-red-700' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          </button>
        </div>
      </div>

      {/* Fullscreen Overlay */}
      {isFullscreen && (
        <div className="fixed inset-0 bg-gray-900 z-50 flex flex-col">
          {/* Fullscreen Header */}
          <div className="flex justify-between items-center p-4 bg-gray-800 border-b border-gray-600">
            <h3 className="text-xl font-semibold text-gray-100">
              Fullscreen Positioning Mode
            </h3>
            <button
              onClick={() => setIsFullscreen(false)}
              className="px-4 py-2 bg-red-600 text-white rounded font-medium hover:bg-red-700 transition-colors"
            >
              Exit Fullscreen
            </button>
          </div>
          
          {/* Fullscreen Controls */}
          <div className="flex flex-wrap gap-4 justify-center items-center p-4 bg-gray-700 border-b border-gray-600">
            <div className="flex items-center gap-3">
              <label className="text-gray-300 text-sm font-medium">
                Zoom:
              </label>
              <input
                type="range"
                min="0.1"
                max="10"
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
          
          {/* Fullscreen Positioning Area */}
          <div className="flex-1 relative bg-gray-900 overflow-hidden">
            <div
              ref={containerRef}
              className="relative w-full h-full cursor-move"
              onMouseMove={handleMouseMove}
              onMouseDown={(e) => handleMouseDown(e)}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              style={{ overflow: 'hidden' }}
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
                onMouseDown={(e) => {
                  e.stopPropagation()
                  handleMouseDown(e, 'image1')
                }}
              >
                {/* Image 1 Label - Inside the same div as the image */}
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 z-30">
                  <div className="bg-blue-600 text-white px-2 py-1 rounded text-xs font-medium shadow-lg whitespace-nowrap">
                    Image 1 (Base)
                  </div>
                </div>
                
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
                onMouseDown={(e) => {
                  e.stopPropagation()
                  handleMouseDown(e, 'image2')
                }}
              >
                {/* Image 2 Label - Inside the same div as the image */}
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 z-30">
                  <div className="bg-green-600 text-white px-2 py-1 rounded text-xs font-medium shadow-lg whitespace-nowrap">
                    Image 2 (Overlay) - {Math.round(image2Opacity * 100)}%
                  </div>
                </div>
                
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
              
              {/* Instructions */}
              <div className="absolute bottom-4 left-4 bg-black/50 text-white px-3 py-2 rounded text-sm">
                Left-click drag images individually • Middle-click or drag empty space to move both • Adjust opacity for precise placement • Use Alt+scroll to zoom
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Normal Positioning Area */}
      {!isFullscreen && (
        <div 
          className="relative bg-gray-900 rounded-lg overflow-hidden border border-gray-600"
        >
          <div
            ref={containerRef}
            className="relative w-full h-[600px] cursor-move"
            onMouseMove={handleMouseMove}
            onMouseDown={(e) => handleMouseDown(e)}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            style={{ overflow: 'hidden' }}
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
            onMouseDown={(e) => {
              e.stopPropagation()
              handleMouseDown(e, 'image1')
            }}
          >
            {/* Image 1 Label - Inside the same div as the image */}
            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 z-30">
              <div className="bg-blue-600 text-white px-2 py-1 rounded text-xs font-medium shadow-lg whitespace-nowrap">
                Image 1 (Base)
              </div>
            </div>
            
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
            onMouseDown={(e) => {
              e.stopPropagation()
              handleMouseDown(e, 'image2')
            }}
          >
            {/* Image 2 Label - Inside the same div as the image */}
            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 z-30">
              <div className="bg-green-600 text-white px-2 py-1 rounded text-xs font-medium shadow-lg whitespace-nowrap">
                Image 2 (Overlay) - {Math.round(image2Opacity * 100)}%
              </div>
            </div>
            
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
          
          {/* Instructions */}
          <div className="absolute bottom-4 left-4 bg-black/50 text-white px-3 py-2 rounded text-sm">
            Left-click drag images individually • Middle-click or drag empty space to move both • Adjust opacity for precise placement • Use Alt+scroll to zoom
          </div>
        </div>
      </div>
      )}
    </div>
  )
})
