import { useState, useRef } from 'react'
import { ImageUpload } from './components/ImageUpload'
import { ImageDisplay } from './components/ImageDisplay'
import { ImageComparison } from './components/ImageComparison'
import { ImagePositioner } from './components/ImagePositioner'
import type { ImagePositionerRef } from './components/ImagePositioner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card'
import { Button } from './components/ui/button'
import { Move, ZoomIn } from 'lucide-react'
import { ThemeToggle } from './components/ThemeToggle'

interface ImageFile {
  id: string
  file: File
  url: string
  name: string
  size: number
}

function App() {
  const [image1, setImage1] = useState<ImageFile | null>(null)
  const [image2, setImage2] = useState<ImageFile | null>(null)
  const [position1, setPosition1] = useState({ x: 0, y: 0 })
  const [position2, setPosition2] = useState({ x: 0, y: 0 })
  const [currentStep, setCurrentStep] = useState<'upload' | 'position' | 'compare'>('upload')
  const positionerRef = useRef<ImagePositionerRef>(null)

  const handleImagesSelected = (img1: ImageFile, img2: ImageFile) => {
    setImage1(img1)
    setImage2(img2)
    // Automatically switch to position tab when 2 images are selected
    setCurrentStep('position')
  }



  const handleStartComparison = () => {
    // Get current positions from the ImagePositioner component
    if (positionerRef.current) {
      const { position1: currentPos1, position2: currentPos2 } = positionerRef.current.getCurrentPositions()
      setPosition1(currentPos1)
      setPosition2(currentPos2)
    }
    setCurrentStep('compare')
  }

  const handleBackToPosition = () => {
    setCurrentStep('position')
  }

  const handleBackToUpload = () => {
    setCurrentStep('upload')
    // Clear images when going back to upload
    if (image1) URL.revokeObjectURL(image1.url)
    if (image2) URL.revokeObjectURL(image2.url)
    setImage1(null)
    setImage2(null)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <img src="/pixelninja-logo.png" alt="PixelNinja Logo" width={48} height={48} className="rounded-lg" />
              <div>
                <h1 className="text-4xl font-bold mb-2">PixelNinja</h1>
                <p className="text-muted-foreground">Stealthy image comparison with pixel-perfect precision</p>
              </div>
            </div>
          </div>
          <ThemeToggle />
        </div>

        <Tabs value={currentStep} onValueChange={(value) => setCurrentStep(value as 'upload' | 'position' | 'compare')} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="upload">1. Upload Images</TabsTrigger>
            <TabsTrigger value="position" disabled={!image1 || !image2}>2. Position Images</TabsTrigger>
            <TabsTrigger value="compare" disabled={!image1 || !image2}>3. Compare</TabsTrigger>
          </TabsList>

          {/* Upload Section */}
          <TabsContent value="upload" className="space-y-6">
            <ImageUpload onImagesSelected={handleImagesSelected} />
          </TabsContent>

          {/* Position Section */}
          <TabsContent value="position" className="space-y-6">
            {image1 && image2 && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Move className="h-5 w-5" />
                      Position Images for Alignment
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Drag the images to align them before comparison
                    </p>
                    <ImagePositioner 
                      image1={image1} 
                      image2={image2} 
                      ref={positionerRef}
                    />
                  </CardContent>
                </Card>
                <div className="text-center">
                  <Button
                    onClick={handleStartComparison}
                    className="px-6 py-3"
                  >
                    Start Comparison
                  </Button>
                </div>
              </>
            )}
          </TabsContent>

          {/* Compare Section */}
          <TabsContent value="compare" className="space-y-6">
            {image1 && image2 && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ZoomIn className="h-5 w-5" />
                      Compare Images
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-center gap-4 mb-6">
                      <Button
                        variant="outline"
                        onClick={handleBackToPosition}
                      >
                        ← Back to Position
                      </Button>
                      <Button
                        variant="outline"
                        onClick={handleBackToUpload}
                      >
                        Upload New Images
                      </Button>
                    </div>
                    <ImageDisplay image1={image1} image2={image2} />
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <ImageComparison 
                      image1={image1} 
                      image2={image2}
                      position1={position1}
                      position2={position2}
                    />
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default App
