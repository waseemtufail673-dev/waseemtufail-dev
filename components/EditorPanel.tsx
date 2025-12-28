
import React from 'react';
import type { Position } from '../types';
import { CornerTopLeft, CornerTopRight, CornerBottomLeft, CornerBottomRight } from './Icons';

interface EditorState {
  prompt: string;
  brandText: string;
  logo: string | null;
  position: Position;
  fontFamily: string;
}

interface EditorPanelProps {
  editorState: EditorState;
  onStateChange: <K extends keyof EditorState>(key: K, value: EditorState[K]) => void;
  onGenerate: () => void;
  isLoading: boolean;
  onLogoUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveLogo: () => void;
  logoInputRef: React.RefObject<HTMLInputElement>;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const EditorPanel: React.FC<EditorPanelProps> = ({
  editorState,
  onStateChange,
  onGenerate,
  isLoading,
  onLogoUpload,
  onRemoveLogo,
  logoInputRef,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}) => {
  const { prompt, brandText, logo, position, fontFamily } = editorState;
  
  const handleUploadClick = () => {
    logoInputRef.current?.click();
  };

  const positions: { id: Position; icon: React.ReactElement }[] = [
    { id: 'top-left', icon: <CornerTopLeft /> },
    { id: 'top-right', icon: <CornerTopRight /> },
    { id: 'bottom-left', icon: <CornerBottomLeft /> },
    { id: 'bottom-right', icon: <CornerBottomRight /> },
  ];

  const fontOptions = [
    { label: 'Sans-serif', value: 'sans-serif' },
    { label: 'Serif', value: 'serif' },
    { label: 'Monospace', value: 'monospace' },
    { label: 'Cursive', value: 'cursive' },
  ];

  return (
    <div className="bg-gray-800 rounded-xl p-6 shadow-2xl space-y-8 h-full flex flex-col">
      <div className="flex-grow space-y-8">
        <div>
          <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
            1. Describe your post
          </label>
          <textarea
            id="prompt"
            rows={4}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            placeholder="e.g., A futuristic sports car on a neon-lit highway..."
            value={prompt}
            onChange={(e) => onStateChange('prompt', e.target.value)}
          />
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-medium text-gray-300">2. Branding & Position</h3>
          <div className="bg-gray-700/50 rounded-lg p-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="brand-text" className="block text-xs font-medium text-gray-400 mb-1">
                  Brand Text
                </label>
                <input
                  type="text"
                  id="brand-text"
                  value={brandText}
                  onChange={(e) => onStateChange('brandText', e.target.value)}
                  disabled={!!logo}
                  className="w-full bg-gray-600 border border-gray-500 rounded-md p-2 text-sm text-gray-200 disabled:opacity-50 disabled:cursor-not-allowed focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
              </div>
               <div>
                <label htmlFor="font-family" className="block text-xs font-medium text-gray-400 mb-1">
                  Font Style
                </label>
                <select
                  id="font-family"
                  value={fontFamily}
                  onChange={(e) => onStateChange('fontFamily', e.target.value)}
                  disabled={!!logo}
                  className="w-full bg-gray-600 border border-gray-500 rounded-md p-2 text-sm text-gray-200 disabled:opacity-50 disabled:cursor-not-allowed focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition"
                >
                  {fontOptions.map(option => (
                    <option key={option.value} value={option.value} style={{ fontFamily: option.value }}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <input
                type="file"
                accept="image/png, image/jpeg"
                ref={logoInputRef}
                onChange={onLogoUpload}
                className="hidden"
              />
              <button
                onClick={handleUploadClick}
                className="text-sm bg-gray-600 hover:bg-gray-500 text-white font-semibold py-2 px-4 rounded-md transition duration-200"
              >
                Upload Logo
              </button>
              {logo && (
                <div className="flex items-center gap-2">
                  <img src={logo} alt="Logo Preview" className="h-8 w-8 object-contain rounded bg-white/10" />
                  <button
                    onClick={onRemoveLogo}
                    className="text-xs text-red-400 hover:text-red-300 font-semibold"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
            
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-2">
                Position
              </label>
              <div className="grid grid-cols-2 gap-2">
                {positions.map(({ id, icon }) => (
                  <button
                    key={id}
                    onClick={() => onStateChange('position', id)}
                    className={`p-3 rounded-md flex items-center justify-center transition ${
                      position === id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-600 hover:bg-gray-500 text-gray-300'
                    }`}
                    aria-label={`Position ${id.replace('-', ' ')}`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="space-y-3">
         <button
          onClick={onGenerate}
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:from-purple-600 hover:to-indigo-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-wait flex items-center justify-center shadow-lg"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="to 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Generating...
            </>
          ) : (
            'Generate Post'
          )}
        </button>

        <div className="flex items-center justify-center gap-3">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className="flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-white disabled:text-gray-600 disabled:cursor-not-allowed transition"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 15l-3-3m0 0l3-3m-3 3h8M3 12a9 9 0 1118 0 9 9 0 01-18 0z" />
            </svg>
            Undo
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className="flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-white disabled:text-gray-600 disabled:cursor-not-allowed transition"
          >
            Redo
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 9l3 3m0 0l-3 3m3-3H8m11 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        </div>
      </div>

    </div>
  );
};

export default EditorPanel;
