import { useState } from 'react'
import { ImageUpload } from './components/ImageUpload'

interface ImageFile {
  file: File
  url: string
  name: string
}

function App() {
  const [image1, setImage1] = useState<ImageFile | null>(null)
  const [image2, setImage2] = useState<ImageFile | null>(null)

  const handleImagesSelected = (img1: ImageFile | null, img2: ImageFile | null) => {
    setImage1(img1)
    setImage2(img2)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-5">
      <header className="text-center mb-10 text-white">
        <h1 className="text-4xl font-bold mb-3 drop-shadow-lg">
          Image Comparison Tool
        </h1>
        <p className="text-lg opacity-90">
          Upload two images to compare them pixel by pixel
        </p>
      </header>
      
      <main className="max-w-6xl mx-auto bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-700">
        <ImageUpload onImagesSelected={handleImagesSelected} />
        
        {image1 && image2 && (
          <div className="text-center py-8 px-6 bg-gray-700 border-t border-gray-600">
            <h3 className="text-green-400 text-xl font-semibold mb-2">
              ✅ Both images uploaded! Ready for comparison.
            </h3>
            <p className="text-gray-300">
              Next step: Add comparison functionality
            </p>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
