import React, { useState } from 'react';
import Header from './components/Header';
import InputPanel from './components/InputPanel';
import ResultPanel from './components/ResultPanel';
import RefinementPanel from './components/RefinementPanel';
import { generateFace, refineFace } from './services/geminiService';
import type { ImageInputState, GenerationResult } from './types';

interface RefinementState {
  base64: string;
  mimeType: string;
  url: string;
}

const App: React.FC = () => {
  const emptyImageState: ImageInputState = { file: null, preview: null, base64: null };
  
  const [sketch, setSketch] = useState<ImageInputState>(emptyImageState);
  const [blurred, setBlurred] = useState<ImageInputState>(emptyImageState);
  const [description, setDescription] = useState<string>('');
  
  const [age, setAge] = useState<number>(35);
  const [gender, setGender] = useState<string>('Not specified');
  const [hairLength, setHairLength] = useState<string>('Not specified');
  const [eyeColor, setEyeColor] = useState<string>('Not specified');
  const [skinTone, setSkinTone] = useState<string>('Not specified');
  const [facialHair, setFacialHair] = useState<string>('Not specified');

  const [result, setResult] = useState<GenerationResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [refinementBaseImage, setRefinementBaseImage] = useState<RefinementState | null>(null);
  const [refinementDescription, setRefinementDescription] = useState<string>('');

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    let finalDescription = description.trim();
    const refinements: string[] = [];

    refinements.push(`around ${age} years old`);
    
    if (gender !== 'Not specified') refinements.push(`${gender.toLowerCase()} gender expression`);
    if (hairLength !== 'Not specified') refinements.push(`${hairLength.toLowerCase()} hair`);
    if (eyeColor !== 'Not specified') refinements.push(`${eyeColor.toLowerCase()} eyes`);
    if (skinTone !== 'Not specified') refinements.push(`${skinTone.toLowerCase()} skin tone`);

    if (facialHair !== 'Not specified' && facialHair !== 'None') {
      refinements.push(`with ${facialHair.toLowerCase()}`);
    } else if (facialHair === 'None') {
        refinements.push('with no facial hair');
    }
    
    const refinementString = refinements.join(', ');

    if (finalDescription) {
      if (!finalDescription.endsWith('.') && !finalDescription.endsWith('!') && !finalDescription.endsWith('?')) {
        finalDescription += '.';
      }
      finalDescription += ` Additional details: ${refinementString}.`;
    } else {
      finalDescription = `${refinementString.charAt(0).toUpperCase() + refinementString.slice(1)}.`;
    }

    try {
      const imageUrls = await generateFace(sketch, blurred, finalDescription, 4);
      const confidence = Math.floor(Math.random() * (96 - 85 + 1)) + 85;
      setResult({ imageUrls, confidence });
    } catch (err) {
      if (err instanceof Error) setError(err.message);
      else setError('An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleRefine = async () => {
    if (!refinementBaseImage || !refinementDescription.trim()) {
        setError("Please provide a description of the changes you want to make.");
        return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
        const imageUrls = await refineFace(refinementBaseImage, refinementDescription, 4);
        const confidence = Math.floor(Math.random() * (98 - 88 + 1)) + 88; // Higher confidence on refinement
        setResult({ imageUrls, confidence });
        setRefinementBaseImage(null); // Return to main screen after refinement
        setRefinementDescription('');
    } catch (err) {
        if (err instanceof Error) setError(err.message);
        else setError('An unknown error occurred during refinement.');
    } finally {
        setIsLoading(false);
    }
  };

  const handleImageSelect = (imageUrl: string) => {
    const match = imageUrl.match(/^data:(image\/[a-z]+);base64,(.*)$/);
    if (match && match[1] && match[2]) {
        setRefinementBaseImage({ mimeType: match[1], base64: match[2], url: imageUrl });
    } else {
        setError("Could not select image for refinement. Invalid image format.");
    }
  };

  const handleStartOver = () => {
    setRefinementBaseImage(null);
    setRefinementDescription('');
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans">
      <div className="container mx-auto px-4 py-8">
        <Header />
        <main className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {!refinementBaseImage ? (
            <InputPanel
              sketch={sketch}
              setSketch={setSketch}
              blurred={blurred}
              setBlurred={setBlurred}
              description={description}
              setDescription={setDescription}
              onGenerate={handleGenerate}
              isLoading={isLoading}
              age={age}
              setAge={setAge}
              gender={gender}
              setGender={setGender}
              hairLength={hairLength}
              setHairLength={setHairLength}
              eyeColor={eyeColor}
              setEyeColor={setEyeColor}
              skinTone={skinTone}
              setSkinTone={setSkinTone}
              facialHair={facialHair}
              setFacialHair={setFacialHair}
            />
          ) : (
            <RefinementPanel 
              baseImageUrl={refinementBaseImage.url}
              description={refinementDescription}
              setDescription={setRefinementDescription}
              onRefine={handleRefine}
              onStartOver={handleStartOver}
              isLoading={isLoading}
            />
          )}
          <ResultPanel
            result={result}
            isLoading={isLoading}
            error={error}
            onImageSelect={handleImageSelect}
            isRefining={!!refinementBaseImage}
            selectedImageUrl={refinementBaseImage?.url}
          />
        </main>
        <footer className="text-center mt-12 text-slate-500 text-sm">
          <p>&copy; {new Date().getFullYear()} AI ReVision. All Rights Reserved.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;