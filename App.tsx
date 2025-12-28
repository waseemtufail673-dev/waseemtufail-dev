
import React, { useState, useRef } from 'react';
import EditorPanel from './components/EditorPanel';
import Canvas from './components/Canvas';
import { generateImageFromPrompt } from './services/geminiService';
import type { Position } from './types';
import { useHistoryState } from './hooks/useHistoryState';

interface EditorState {
  prompt: string;
  brandText: string;
  logo: string | null;
  position: Position;
  fontFamily: string;
}

const App: React.FC = () => {
  const [editorState, setEditorState, undo, redo, canUndo, canRedo] = useHistoryState<EditorState>({
    prompt: 'A vibrant abstract painting of a futuristic city at sunset, with neon lights and flying vehicles.',
    brandText: '@YourBrand',
    logo: null,
    position: 'bottom-right',
    fontFamily: 'sans-serif',
  });
  
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleGenerateImage = async () => {
    if (!editorState.prompt) {
      setError('Please enter a prompt to generate an image.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const imageBase64 = await generateImageFromPrompt(editorState.prompt);
      if (imageBase64) {
        setGeneratedImage(`data:image/png;base64,${imageBase64}`);
      } else {
        setError('Failed to generate image. The API did not return image data.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && (file.type === 'image/png' || file.type === 'image/jpeg')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditorState({ ...editorState, logo: reader.result as string });
      };
      reader.readAsDataURL(file);
    } else {
        alert('Please select a PNG or JPG file.')
    }
  };

  const handleRemoveLogo = () => {
    setEditorState({ ...editorState, logo: null });
    if(logoInputRef.current) {
        logoInputRef.current.value = "";
    }
  };
  
  const handleStateChange = <K extends keyof EditorState>(key: K, value: EditorState[K]) => {
    setEditorState({ ...editorState, [key]: value });
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <header className="py-4 bg-gray-800/50 shadow-lg">
        <h1 className="text-3xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-500">
          AI Social Post Creator
        </h1>
      </header>
      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <EditorPanel
              editorState={editorState}
              onStateChange={handleStateChange}
              onGenerate={handleGenerateImage}
              isLoading={isLoading}
              onLogoUpload={handleLogoUpload}
              onRemoveLogo={handleRemoveLogo}
              logoInputRef={logoInputRef}
              onUndo={undo}
              onRedo={redo}
              canUndo={canUndo}
              canRedo={canRedo}
            />
          </div>
          <div className="lg:col-span-8">
            <Canvas
              generatedImage={generatedImage}
              isLoading={isLoading}
              error={error}
              brandText={editorState.brandText}
              logo={editorState.logo}
              position={editorState.position}
              fontFamily={editorState.fontFamily}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
