
import React, { useRef, useEffect, useState } from 'react';
import type { Position } from '../types';

interface CanvasProps {
  generatedImage: string | null;
  isLoading: boolean;
  error: string | null;
  brandText: string;
  logo: string | null;
  position: Position;
  fontFamily: string;
}

const Canvas: React.FC<CanvasProps> = ({
  generatedImage,
  isLoading,
  error,
  brandText,
  logo,
  position,
  fontFamily,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imageScale, setImageScale] = useState(1);
  const [baseImage, setBaseImage] = useState<HTMLImageElement | null>(null);
  const [logoImage, setLogoImage] = useState<HTMLImageElement | null>(null);

  // Effect 1: Load base image from src, and reset scale on new image
  useEffect(() => {
    if (!generatedImage) {
      setBaseImage(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = generatedImage;
    img.onload = () => {
      setBaseImage(img);
      setImageScale(1); // Reset scale for new image
    };
  }, [generatedImage]);

  // Effect 2: Load logo image from src
  useEffect(() => {
    if (!logo) {
      setLogoImage(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = logo;
    img.onload = () => {
      setLogoImage(img);
    };
  }, [logo]);

  // Helper function for positioning brand elements on the canvas
  const getPosition = (canvasW: number, canvasH: number, itemW: number, itemH: number, padding: number) => {
      let x = padding;
      let y = padding;

      if (logo) {
          if (position.includes('right')) x = canvasW - itemW - padding;
          if (position.includes('bottom')) y = canvasH - itemH - padding;
      } else {
          if (position.includes('right')) x = canvasW - padding;
          if (position.includes('bottom')) y = canvasH - padding;
      }

      return { x, y };
  }

  // Effect 3: Draw the final canvas for download
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas || !baseImage) return;

    canvas.width = baseImage.naturalWidth;
    canvas.height = baseImage.naturalHeight;
    
    // Add a dark background for cases where the image is scaled down
    ctx.fillStyle = '#1f2937'; // gray-800
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const scaledWidth = baseImage.naturalWidth * imageScale;
    const scaledHeight = baseImage.naturalHeight * imageScale;
    const dx = (canvas.width - scaledWidth) / 2;
    const dy = (canvas.height - scaledHeight) / 2;
    
    ctx.drawImage(baseImage, dx, dy, scaledWidth, scaledHeight);
    
    const padding = canvas.width * 0.025;

    if (logo && logoImage) {
      const maxLogoHeight = canvas.height * 0.12;
      const maxLogoWidth = canvas.width * 0.30;
      const heightRatio = maxLogoHeight / logoImage.naturalHeight;
      const widthRatio = maxLogoWidth / logoImage.naturalWidth;
      const scale = Math.min(heightRatio, widthRatio, 1);
      const logoWidth = logoImage.naturalWidth * scale;
      const logoHeight = logoImage.naturalHeight * scale;
      const { x, y } = getPosition(canvas.width, canvas.height, logoWidth, logoHeight, padding);
      ctx.drawImage(logoImage, x, y, logoWidth, logoHeight);
    } else if (brandText) {
      const fontSize = Math.max(16, canvas.width * 0.03);
      ctx.font = `600 ${fontSize}px ${fontFamily}`;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;
      ctx.shadowBlur = 3;
      const textMetrics = ctx.measureText(brandText);
      const { x, y } = getPosition(canvas.width, canvas.height, textMetrics.width, fontSize, padding);
      ctx.textAlign = position.includes('right') ? 'right' : 'left';
      ctx.textBaseline = position.includes('bottom') ? 'bottom' : 'top';
      ctx.fillText(brandText, x, y);
    }
  }, [baseImage, logoImage, imageScale, brandText, logo, position, fontFamily]);


  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas || !generatedImage) return;
    const link = document.createElement('a');
    link.download = 'social-post.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const getOverlayPositionClasses = () => {
    switch (position) {
      case 'top-left': return 'top-4 left-4';
      case 'top-right': return 'top-4 right-4';
      case 'bottom-left': return 'bottom-4 left-4';
      case 'bottom-right': return 'bottom-4 right-4';
      default: return 'bottom-4 right-4';
    }
  };

  const BrandOverlay = () => (
    <div className={`absolute p-2 bg-black/40 rounded-md backdrop-blur-sm ${getOverlayPositionClasses()}`}>
      {logo ? (
        <img src={logo} alt="Brand Logo" className="max-h-12 max-w-xs object-contain" />
      ) : (
        <p className="text-white text-sm md:text-base font-semibold" style={{ textShadow: '1px 1px 3px rgba(0,0,0,0.7)', fontFamily: fontFamily }}>
          {brandText}
        </p>
      )}
    </div>
  );

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="w-full aspect-square bg-gray-800 rounded-xl flex items-center justify-center p-4 shadow-2xl relative overflow-hidden">
        {generatedImage ? (
          <>
            <img 
              src={generatedImage} 
              alt="Generated social media post" 
              className="max-w-full max-h-full object-contain transition-transform duration-100 ease-linear"
              style={{ transform: `scale(${imageScale})` }}
            />
            <BrandOverlay />
          </>
        ) : (
          <div className="text-center text-gray-500">
            {isLoading ? (
              <div className="space-y-3">
                <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-solid border-indigo-500 border-t-transparent"></div>
                <p className="font-semibold">Generating your masterpiece...</p>
                <p className="text-sm">This can take a moment.</p>
              </div>
            ) : error ? (
              <div className="space-y-2 text-red-400">
                <p className="font-bold">Generation Failed</p>
                <p className="text-sm">{error}</p>
              </div>
            ) : (
              <div className="space-y-2">
                <svg className="mx-auto h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <h3 className="text-lg font-medium text-gray-400">Your generated post will appear here</h3>
                <p className="text-sm text-gray-500">Fill out the details and click "Generate Post"</p>
              </div>
            )}
          </div>
        )}
      </div>

      {generatedImage && (
        <div className="w-full max-w-sm px-2 space-y-2 self-center">
          <div className="flex justify-between items-center text-sm font-medium text-gray-300">
            <label htmlFor="image-scale">Image Scale</label>
            <span>{Math.round(imageScale * 100)}%</span>
          </div>
          <input
            id="image-scale"
            type="range"
            min="0.5"
            max="1.5"
            step="0.01"
            value={imageScale}
            onChange={(e) => setImageScale(parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
        </div>
      )}
      
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
      
      <button
        onClick={handleDownload}
        disabled={!generatedImage || isLoading}
        className="w-full max-w-xs bg-gradient-to-r from-green-500 to-teal-600 text-white font-bold py-3 px-4 rounded-lg hover:from-green-600 hover:to-teal-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
        Download Post
      </button>
    </div>
  );
};

export default Canvas;
