import { useState } from 'react'
import { ImageUpload } from './components/ImageUpload'
import './App.css'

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
    <div className="app">
      <header className="app-header">
        <h1>Image Comparison Tool</h1>
        <p>Upload two images to compare them pixel by pixel</p>
      </header>
      
      <main className="app-main">
        <ImageUpload onImagesSelected={handleImagesSelected} />
        
        {image1 && image2 && (
          <div className="comparison-ready">
            <h3>✅ Both images uploaded! Ready for comparison.</h3>
            <p>Next step: Add comparison functionality</p>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
