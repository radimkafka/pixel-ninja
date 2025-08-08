import { useState } from 'react'
import { ImageUpload } from './components/ImageUpload'
import { ImageDisplay } from './components/ImageDisplay'
import { ImageComparison } from './components/ImageComparison'
import { ImagePositioner } from './components/ImagePositioner'

interface ImageFile {
  file: File
  url: string
  name: string
}

interface Position {
  x: number
  y: number
}

function App() {
  const [image1, setImage1] = useState<ImageFile | null>(null)
  const [image2, setImage2] = useState<ImageFile | null>(null)
  const [position1, setPosition1] = useState<Position>({ x: 0, y: 0 })
  const [position2, setPosition2] = useState<Position>({ x: 0, y: 0 })
  const [currentStep, setCurrentStep] = useState<'upload' | 'position' | 'compare'>('upload')

  const handleImagesSelected = (img1: ImageFile | null, img2: ImageFile | null) => {
    setImage1(img1)
    setImage2(img2)
    if (img1 && img2) {
      setCurrentStep('position')
    }
  }

  const handleImagesPositioned = (img1: ImageFile | null, img2: ImageFile | null, pos1: Position, pos2: Position) => {
    setPosition1(pos1)
    setPosition2(pos2)
  }

  const handleStartComparison = () => {
    setCurrentStep('compare')
  }

  const handleBackToPosition = () => {
    setCurrentStep('position')
  }

  const handleBackToUpload = () => {
    setCurrentStep('upload')
    setImage1(null)
    setImage2(null)
    setPosition1({ x: 0, y: 0 })
    setPosition2({ x: 0, y: 0 })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-5">
      <header className="text-center mb-10 text-white">
        <h1 className="text-4xl font-bold mb-3 drop-shadow-lg">
          Image Comparison Tool
        </h1>
        <p className="text-lg opacity-90">
          Upload, position, and compare images pixel by pixel
        </p>
      </header>
      
      <main className="max-w-6xl mx-auto bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-700">
        {/* Step Indicator */}
        <div className="flex justify-center p-4 bg-gray-700 border-b border-gray-600">
          <div className="flex items-center space-x-4">
            <div 
              className={`flex items-center cursor-pointer transition-colors ${
                currentStep === 'upload' ? 'text-blue-400' : 'text-gray-400 hover:text-gray-300'
              }`}
              onClick={() => setCurrentStep('upload')}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                currentStep === 'upload' ? 'bg-blue-600' : 'bg-gray-600'
              }`}>
                1
              </div>
              <span className="ml-2">Upload</span>
            </div>
            <div className="text-gray-500">→</div>
            <div 
              className={`flex items-center cursor-pointer transition-colors ${
                currentStep === 'position' ? 'text-blue-400' : 'text-gray-400 hover:text-gray-300'
              }`}
              onClick={() => {
                if (image1 && image2) {
                  setCurrentStep('position')
                }
              }}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                currentStep === 'position' ? 'bg-blue-600' : 'bg-gray-600'
              }`}>
                2
              </div>
              <span className="ml-2">Position</span>
            </div>
            <div className="text-gray-500">→</div>
            <div 
              className={`flex items-center cursor-pointer transition-colors ${
                currentStep === 'compare' ? 'text-blue-400' : 'text-gray-400 hover:text-gray-300'
              }`}
              onClick={() => {
                if (image1 && image2) {
                  setCurrentStep('compare')
                }
              }}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                currentStep === 'compare' ? 'bg-blue-600' : 'bg-gray-600'
              }`}>
                3
              </div>
              <span className="ml-2">Compare</span>
            </div>
          </div>
        </div>

        {/* Upload Step */}
        {currentStep === 'upload' && (
          <ImageUpload onImagesSelected={handleImagesSelected} />
        )}

        {/* Position Step */}
        {currentStep === 'position' && image1 && image2 && (
          <>
            <div className="text-center py-4 px-6 bg-gray-700 border-b border-gray-600">
              <h3 className="text-green-400 text-lg font-semibold mb-2">
                ✅ Images uploaded! Now position them for alignment.
              </h3>
              <p className="text-gray-300 text-sm">
                Drag the images to align them before comparison
              </p>
            </div>
            <ImagePositioner 
              image1={image1} 
              image2={image2} 
              onImagesPositioned={handleImagesPositioned}
            />
            <div className="text-center py-4 px-6 bg-gray-700 border-t border-gray-600">
              <button
                onClick={handleStartComparison}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Start Comparison
              </button>
            </div>
          </>
        )}

        {/* Compare Step */}
        {currentStep === 'compare' && image1 && image2 && (
          <>
            <div className="text-center py-4 px-6 bg-gray-700 border-b border-gray-600">
              <h3 className="text-green-400 text-lg font-semibold mb-2">
                ✅ Images positioned! Ready for pixel-by-pixel comparison.
              </h3>
              <div className="flex justify-center gap-4 mt-3">
                <button
                  onClick={handleBackToPosition}
                  className="px-4 py-2 bg-gray-600 text-white rounded font-medium hover:bg-gray-500 transition-colors"
                >
                  ← Back to Position
                </button>
                <button
                  onClick={handleBackToUpload}
                  className="px-4 py-2 bg-gray-600 text-white rounded font-medium hover:bg-gray-500 transition-colors"
                >
                  Upload New Images
                </button>
              </div>
            </div>
            <ImageDisplay image1={image1} image2={image2} />
            <div className="border-t border-gray-600">
              <ImageComparison 
                image1={image1} 
                image2={image2}
                position1={position1}
                position2={position2}
              />
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default App
