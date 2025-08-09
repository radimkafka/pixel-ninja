import { useState } from 'react'

interface ImageFile {
  id: string
  file: File
  url: string
  name: string
  size: number
}

interface ImageDisplayProps {
  image1: ImageFile | null
  image2: ImageFile | null
}

export function ImageDisplay({ image1, image2 }: ImageDisplayProps) {
  const [opacity, setOpacity] = useState(0.5)
  const [showOverlay, setShowOverlay] = useState(false)

  if (!image1 || !image2) {
    return null
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-100 mb-4 text-center">
          Image Comparison View
        </h3>
        
        {/* Controls */}
        <div className="flex flex-wrap gap-4 justify-center items-center mb-6 p-4 bg-gray-700 rounded-lg">
          <div className="flex items-center gap-3">
            <label className="text-gray-300 text-sm font-medium">
              Overlay Mode:
            </label>
            <button
              onClick={() => setShowOverlay(false)}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                !showOverlay 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
              }`}
            >
              Side by Side
            </button>
            <button
              onClick={() => setShowOverlay(true)}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                showOverlay 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
              }`}
            >
              Overlay
            </button>
          </div>
          
          {showOverlay && (
            <div className="flex items-center gap-3">
              <label className="text-gray-300 text-sm font-medium">
                Opacity:
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={opacity}
                onChange={(e) => setOpacity(parseFloat(e.target.value))}
                className="w-24 h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
              />
              <span className="text-gray-300 text-sm w-8">
                {Math.round(opacity * 100)}%
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Image Display */}
      <div className="relative">
        {showOverlay ? (
          // Overlay Mode
          <div className="relative w-full max-w-4xl mx-auto">
            <div className="relative">
              {/* Base Image (Image 1) */}
              <img
                src={image1.url}
                alt={image1.name}
                className="w-full h-auto rounded-lg shadow-lg"
              />
              
              {/* Overlay Image (Image 2) */}
              <div 
                className="absolute inset-0 rounded-lg overflow-hidden"
                style={{ opacity: opacity }}
              >
                <img
                  src={image2.url}
                  alt={image2.name}
                  className="w-full h-full object-cover"
                />
              </div>
              
              {/* Image Labels */}
              <div className="absolute top-4 left-4 bg-black/50 text-white px-3 py-1 rounded text-sm">
                {image1.name}
              </div>
              <div className="absolute top-4 right-4 bg-black/50 text-white px-3 py-1 rounded text-sm">
                {image2.name}
              </div>
            </div>
          </div>
        ) : (
          // Side by Side Mode
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="text-gray-300 font-medium text-center">
                Image 1: {image1.name}
              </h4>
              <div className="bg-gray-700 rounded-lg p-4">
                <img
                  src={image1.url}
                  alt={image1.name}
                  className="w-full h-auto rounded shadow-lg"
                />
              </div>
            </div>
            
            <div className="space-y-3">
              <h4 className="text-gray-300 font-medium text-center">
                Image 2: {image2.name}
              </h4>
              <div className="bg-gray-700 rounded-lg p-4">
                <img
                  src={image2.url}
                  alt={image2.name}
                  className="w-full h-auto rounded shadow-lg"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
