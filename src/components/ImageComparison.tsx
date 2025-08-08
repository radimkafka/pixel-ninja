import { useState, useRef, useEffect } from 'react'

interface ImageFile {
  file: File
  url: string
  name: string
}

interface ImageComparisonProps {
  image1: ImageFile | null
  image2: ImageFile | null
}

interface ComparisonResult {
  differenceMap: ImageData | null
  differencePercentage: number
  totalPixels: number
  differentPixels: number
}

export function ImageComparison({ image1, image2 }: ImageComparisonProps) {
  const [isComparing, setIsComparing] = useState(false)
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null)
  const [tolerance, setTolerance] = useState(10)
  const [highlightColor, setHighlightColor] = useState('#ff0000')
  
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const compareImages = async () => {
    if (!image1 || !image2 || !canvasRef.current) return

    setIsComparing(true)
    
    try {
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      // Load both images
      const img1 = new Image()
      const img2 = new Image()
      
      await Promise.all([
        new Promise<void>((resolve) => {
          img1.onload = () => resolve()
          img1.src = image1.url
        }),
        new Promise<void>((resolve) => {
          img2.onload = () => resolve()
          img2.src = image2.url
        })
      ])

      // Get the larger dimensions to accommodate both images
      const maxWidth = Math.max(img1.width, img2.width)
      const maxHeight = Math.max(img1.height, img2.height)
      
      // Set canvas size
      canvas.width = maxWidth
      canvas.height = maxHeight

      // Draw both images to get their pixel data
      ctx.drawImage(img1, 0, 0)
      const imageData1 = ctx.getImageData(0, 0, maxWidth, maxHeight)
      
      ctx.clearRect(0, 0, maxWidth, maxHeight)
      ctx.drawImage(img2, 0, 0)
      const imageData2 = ctx.getImageData(0, 0, maxWidth, maxHeight)

      // Compare pixels
      const result = comparePixelData(imageData1, imageData2, tolerance, highlightColor)
      setComparisonResult(result)

      // Draw the difference map
      if (result.differenceMap) {
        ctx.putImageData(result.differenceMap, 0, 0)
      }

    } catch (error) {
      console.error('Error comparing images:', error)
    } finally {
      setIsComparing(false)
    }
  }

  const comparePixelData = (
    data1: ImageData, 
    data2: ImageData, 
    tolerance: number, 
    highlightColor: string
  ): ComparisonResult => {
    const { data: pixels1 } = data1
    const { data: pixels2 } = data2
    const { width, height } = data1
    
    // Create new ImageData for the difference map
    const differenceData = new ImageData(width, height)
    const { data: differencePixels } = differenceData
    
    // Parse highlight color
    const highlightR = parseInt(highlightColor.slice(1, 3), 16)
    const highlightG = parseInt(highlightColor.slice(3, 5), 16)
    const highlightB = parseInt(highlightColor.slice(5, 7), 16)
    
    let differentPixels = 0
    const totalPixels = width * height
    
    for (let i = 0; i < pixels1.length; i += 4) {
      const r1 = pixels1[i]
      const g1 = pixels1[i + 1]
      const b1 = pixels1[i + 2]
      const a1 = pixels1[i + 3]
      
      const r2 = pixels2[i]
      const g2 = pixels2[i + 1]
      const b2 = pixels2[i + 2]
      const a2 = pixels2[i + 3]
      
      // Calculate color difference
      const diffR = Math.abs(r1 - r2)
      const diffG = Math.abs(g1 - g2)
      const diffB = Math.abs(b1 - b2)
      const diffA = Math.abs(a1 - a2)
      
      const maxDiff = Math.max(diffR, diffG, diffB, diffA)
      
      if (maxDiff > tolerance) {
        // Highlight the difference
        differencePixels[i] = highlightR
        differencePixels[i + 1] = highlightG
        differencePixels[i + 2] = highlightB
        differencePixels[i + 3] = 255
        differentPixels++
      } else {
        // Keep original pixel
        differencePixels[i] = r1
        differencePixels[i + 1] = g1
        differencePixels[i + 2] = b1
        differencePixels[i + 3] = a1
      }
    }
    
    const differencePercentage = (differentPixels / totalPixels) * 100
    
    return {
      differenceMap: differenceData,
      differencePercentage,
      totalPixels,
      differentPixels
    }
  }

  const resetComparison = () => {
    setComparisonResult(null)
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d')
      if (ctx) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
      }
    }
  }

  useEffect(() => {
    if (image1 && image2) {
      resetComparison()
    }
  }, [image1, image2])

  if (!image1 || !image2) {
    return null
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-100 mb-4 text-center">
          Pixel-by-Pixel Comparison
        </h3>
        
        {/* Controls */}
        <div className="flex flex-wrap gap-4 justify-center items-center mb-6 p-4 bg-gray-700 rounded-lg">
          <div className="flex items-center gap-3">
            <label className="text-gray-300 text-sm font-medium">
              Tolerance:
            </label>
            <input
              type="range"
              min="0"
              max="255"
              value={tolerance}
              onChange={(e) => setTolerance(parseInt(e.target.value))}
              className="w-24 h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-gray-300 text-sm w-12">
              {tolerance}
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            <label className="text-gray-300 text-sm font-medium">
              Highlight Color:
            </label>
            <input
              type="color"
              value={highlightColor}
              onChange={(e) => setHighlightColor(e.target.value)}
              className="w-8 h-8 rounded cursor-pointer"
            />
          </div>
          
          <button
            onClick={compareImages}
            disabled={isComparing}
            className="px-4 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isComparing ? 'Comparing...' : 'Compare Images'}
          </button>
          
          {comparisonResult && (
            <button
              onClick={resetComparison}
              className="px-4 py-2 bg-gray-600 text-white rounded font-medium hover:bg-gray-500 transition-colors"
            >
              Reset
            </button>
          )}
        </div>
        
        {/* Results */}
        {comparisonResult && (
          <div className="mb-6 p-4 bg-gray-700 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-400">
                  {comparisonResult.differentPixels.toLocaleString()}
                </div>
                <div className="text-gray-300 text-sm">Different Pixels</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-400">
                  {comparisonResult.differencePercentage.toFixed(2)}%
                </div>
                <div className="text-gray-300 text-sm">Difference</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-400">
                  {comparisonResult.totalPixels.toLocaleString()}
                </div>
                <div className="text-gray-300 text-sm">Total Pixels</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Canvas for comparison result */}
      <div className="flex justify-center">
        <div className="bg-gray-700 rounded-lg p-4">
          <canvas
            ref={canvasRef}
            className="max-w-full h-auto rounded shadow-lg border border-gray-600"
            style={{ maxHeight: '600px' }}
          />
        </div>
      </div>
      
      {comparisonResult && (
        <div className="mt-4 text-center text-gray-300 text-sm">
          <p>
            Red areas highlight pixels that differ by more than {tolerance} levels.
          </p>
          <p className="mt-1">
            Use the tolerance slider to adjust sensitivity and the color picker to change the highlight color.
          </p>
        </div>
      )}
    </div>
  )
}
