import React from 'react';
import ImageUploader from './ImageUploader';
import type { ImageInputState } from '../types';

interface InputPanelProps {
  sketch: ImageInputState;
  setSketch: React.Dispatch<React.SetStateAction<ImageInputState>>;
  blurred: ImageInputState;
  setBlurred: React.Dispatch<React.SetStateAction<ImageInputState>>;
  description: string;
  setDescription: React.Dispatch<React.SetStateAction<string>>;
  onGenerate: () => void;
  isLoading: boolean;
  age: number;
  setAge: React.Dispatch<React.SetStateAction<number>>;
  gender: string;
  setGender: React.Dispatch<React.SetStateAction<string>>;
  hairLength: string;
  setHairLength: React.Dispatch<React.SetStateAction<string>>;
  eyeColor: string;
  setEyeColor: React.Dispatch<React.SetStateAction<string>>;
  skinTone: string;
  setSkinTone: React.Dispatch<React.SetStateAction<string>>;
  facialHair: string;
  setFacialHair: React.Dispatch<React.SetStateAction<string>>;
}

const SketchIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
);

const BlurredIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 8h.01M7 12h.01M12 8h.01M12 12h.01M17 8h.01M17 12h.01" strokeDasharray="0.1 2" />
    </svg>
);


const InputPanel: React.FC<InputPanelProps> = ({
  sketch,
  setSketch,
  blurred,
  setBlurred,
  description,
  setDescription,
  onGenerate,
  isLoading,
  age,
  setAge,
  gender,
  setGender,
  hairLength,
  setHairLength,
  eyeColor,
  setEyeColor,
  skinTone,
  setSkinTone,
  facialHair,
  setFacialHair,
}) => {
  
  const emptyImageState: ImageInputState = { file: null, preview: null, base64: null };

  return (
    <div className="bg-slate-800/50 p-6 rounded-lg border border-slate-700 shadow-xl w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ImageUploader
          id="sketch-upload"
          label="Upload Sketch Image"
          icon={<SketchIcon />}
          onImageUpload={(data) => setSketch(data)}
          onImageRemove={() => setSketch(emptyImageState)}
          preview={sketch.preview}
        />
        <ImageUploader
          id="blurred-upload"
          label="Upload Blurred Image"
          icon={<BlurredIcon />}
          onImageUpload={(data) => setBlurred(data)}
          onImageRemove={() => setBlurred(emptyImageState)}
          preview={blurred.preview}
        />
      </div>
      <div className="mt-6">
        <label htmlFor="description" className="block text-sm font-medium text-slate-300 mb-2">Enter Text Description</label>
        <textarea
          id="description"
          rows={4}
          className="w-full bg-slate-900 border border-slate-600 rounded-md p-3 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
          placeholder="e.g., Male, round face, short black hair, wearing glasses"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="mt-6 pt-6 border-t border-slate-700">
        <h3 className="text-lg font-semibold text-slate-200 mb-4">Refinement Options</h3>
        <div className="space-y-6">
            <div>
                <label htmlFor="age-slider" className="flex justify-between text-sm font-medium text-slate-300 mb-2">
                    <span>Age</span>
                    <span className="font-bold text-blue-400">{age} years</span>
                </label>
                <input
                    id="age-slider"
                    type="range"
                    min="18"
                    max="80"
                    value={age}
                    onChange={(e) => setAge(parseInt(e.target.value, 10))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-500 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-blue-500"
                    aria-label="Age slider"
                />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="gender-select" className="block text-sm font-medium text-slate-300 mb-2">Gender Expression</label>
                    <select
                        id="gender-select"
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-600 rounded-md p-2.5 text-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    >
                        <option>Not specified</option>
                        <option>Masculine</option>
                        <option>Feminine</option>
                        <option>Androgynous</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="hair-length-select" className="block text-sm font-medium text-slate-300 mb-2">Hair Length</label>
                    <select
                        id="hair-length-select"
                        value={hairLength}
                        onChange={(e) => setHairLength(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-600 rounded-md p-2.5 text-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    >
                        <option>Not specified</option>
                        <option>Bald</option>
                        <option>Short</option>
                        <option>Medium</option>
                        <option>Long</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="eye-color-select" className="block text-sm font-medium text-slate-300 mb-2">Eye Color</label>
                    <select
                        id="eye-color-select"
                        value={eyeColor}
                        onChange={(e) => setEyeColor(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-600 rounded-md p-2.5 text-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    >
                        <option>Not specified</option>
                        <option>Brown</option>
                        <option>Blue</option>
                        <option>Green</option>
                        <option>Hazel</option>
                        <option>Gray</option>
                        <option>Amber</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="skin-tone-select" className="block text-sm font-medium text-slate-300 mb-2">Skin Tone</label>
                    <select
                        id="skin-tone-select"
                        value={skinTone}
                        onChange={(e) => setSkinTone(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-600 rounded-md p-2.5 text-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    >
                        <option>Not specified</option>
                        <option>Fair</option>
                        <option>Light</option>
                        <option>Medium</option>
                        <option>Olive</option>
                        <option>Brown</option>
                        <option>Dark</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="facial-hair-select" className="block text-sm font-medium text-slate-300 mb-2">Facial Hair</label>
                    <select
                        id="facial-hair-select"
                        value={facialHair}
                        onChange={(e) => setFacialHair(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-600 rounded-md p-2.5 text-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    >
                        <option>Not specified</option>
                        <option>None</option>
                        <option>Stubble</option>
                        <option>Beard</option>
                        <option>Goatee</option>
                        <option>Mustache</option>
                    </select>
                </div>
            </div>
        </div>
      </div>
      
      <div className="mt-8 text-center">
        <button
          onClick={onGenerate}
          disabled={isLoading || (!sketch.file && !blurred.file && !description)}
          className="w-full md:w-auto inline-flex items-center justify-center px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-slate-500 disabled:cursor-not-allowed transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500"
        >
          {isLoading ? 'Generating...' : 'Generate Face'}
        </button>
      </div>
    </div>
  );
};

export default InputPanel;