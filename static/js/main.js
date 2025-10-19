document.addEventListener('DOMContentLoaded', () => {
    // --- STATE ---
    let sketchState = { file: null, base64: null, mimeType: null };
    let blurredState = { file: null, base64: null, mimeType: null };
    let refinementBaseImage = { base64: null, mimeType: null };
    let isLoading = false;
    
    // --- DOM ELEMENTS ---
    const inputPanel = document.getElementById('input-panel');
    const refinementPanel = document.getElementById('refinement-panel');
    const resultPanelContainer = document.getElementById('result-panel-container');

    // Input panel elements
    const sketchUpload = document.getElementById('sketch-upload');
    const sketchDropzone = document.getElementById('sketch-dropzone');
    const sketchPreviewContainer = document.getElementById('sketch-preview-container');
    const sketchPreviewImg = document.getElementById('sketch-preview-img');
    const sketchRemoveBtn = document.getElementById('sketch-remove-btn');
    const sketchPlaceholder = document.getElementById('sketch-placeholder');

    const blurredUpload = document.getElementById('blurred-upload');
    const blurredDropzone = document.getElementById('blurred-dropzone');
    const blurredPreviewContainer = document.getElementById('blurred-preview-container');
    const blurredPreviewImg = document.getElementById('blurred-preview-img');
    const blurredRemoveBtn = document.getElementById('blurred-remove-btn');
    const blurredPlaceholder = document.getElementById('blurred-placeholder');
    
    const descriptionInput = document.getElementById('description');
    const ageSlider = document.getElementById('age-slider');
    const ageValue = document.getElementById('age-value');
    const generateBtn = document.getElementById('generate-btn');

    // Refinement panel elements
    const refinementImgPreview = document.getElementById('refinement-img-preview');
    const refinementDescriptionInput = document.getElementById('refinement-description');
    const refineBtn = document.getElementById('refine-btn');
    const startOverBtn = document.getElementById('start-over-btn');

    // --- TEMPLATES ---
    const initialResultPanel = `
        <div class="w-full bg-slate-800/50 p-6 rounded-lg border border-dashed border-slate-600 flex flex-col items-center justify-center min-h-[300px]">
           <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M12 11c0 3.517-1.009 6.789-2.756 9.356-1.749-2.567-2.756-5.839-2.756-9.356s1.007-6.789 2.756-9.356C10.991 4.211 12 7.483 12 11z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M12 11c0-3.517 1.009-6.789 2.756-9.356 1.749 2.567 2.756 5.839 2.756 9.356s-1.007 6.789-2.756 9.356C13.009 17.789 12 14.517 12 11z"></path>
            </svg>
           <p class="mt-4 text-slate-500">Generated images will appear here</p>
        </div>`;

    const loadingResultPanel = `
        <div class="w-full bg-slate-800/50 p-6 rounded-lg border border-slate-700 flex flex-col items-center justify-center min-h-[300px] shadow-xl">
            <svg class="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            <p class="mt-4 text-slate-300">Generating reconstructions... this may take a moment.</p>
        </div>`;

    const errorResultPanel = (message) => `
        <div class="w-full bg-red-900/30 p-6 rounded-lg border border-red-700 flex flex-col items-center justify-center min-h-[300px] shadow-xl">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <p class="mt-4 text-red-300 font-semibold">An Error Occurred</p>
            <p class="mt-1 text-red-400 text-center">${message}</p>
        </div>`;

    // --- HELPER FUNCTIONS ---
    const fileToBase64 = (file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
    
    const setLoading = (loading) => {
        isLoading = loading;
        generateBtn.disabled = isLoading;
        refineBtn.disabled = isLoading;
        startOverBtn.disabled = isLoading;
        generateBtn.textContent = isLoading ? 'Generating...' : 'Generate Face';
        refineBtn.textContent = isLoading ? 'Refining...' : 'Refine Image';
    };

    const updateGenerateButtonState = () => {
        generateBtn.disabled = isLoading || (!sketchState.file && !blurredState.file && !descriptionInput.value.trim());
    };

    // --- IMAGE UPLOADER LOGIC ---
    const setupUploader = (fileInput, dropzone, previewContainer, previewImg, removeBtn, placeholder, state) => {
        const handleFile = async (file) => {
            if (!file) return;
            if (file.size > 4 * 1024 * 1024) {
                alert('File size should not exceed 4MB.');
                return;
            }
            try {
                const base64String = await fileToBase64(file);
                state.file = file;
                state.mimeType = base64String.split(';')[0].split(':')[1];
                state.base64 = base64String;
                
                previewImg.src = URL.createObjectURL(file);
                previewContainer.classList.remove('hidden');
                placeholder.classList.add('hidden');
                updateGenerateButtonState();
            } catch (error) {
                console.error("Error processing file:", error);
                alert("Failed to process image.");
            }
        };

        dropzone.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => handleFile(e.target.files[0]));

        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            fileInput.value = "";
            state.file = null;
            state.base64 = null;
            state.mimeType = null;
            previewImg.src = "";
            previewContainer.classList.add('hidden');
            placeholder.classList.remove('hidden');
            updateGenerateButtonState();
        });
    };

    // --- UI RENDERING ---
    const renderResults = (result, selectedImageUrl = null) => {
        const { imageUrls, confidence } = result;
        const confidenceColor = confidence > 85 ? 'bg-green-500' : confidence > 70 ? 'bg-yellow-500' : 'bg-red-500';

        const imageCards = imageUrls.map((url, index) => {
          const isSelected = selectedImageUrl === url;
          return `
            <div class="bg-slate-900 rounded-lg overflow-hidden border flex flex-col transition-all duration-300 ${isSelected ? 'border-blue-500 ring-2 ring-blue-500' : 'border-slate-700'}">
                <div class="relative group">
                    <img src="${url}" alt="Generated face ${index + 1}" class="w-full h-auto object-cover aspect-square" />
                    <div class="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <a href="${url}" download="generated_face_${index + 1}.png" class="inline-flex items-center justify-center gap-2 px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg shadow-md hover:bg-slate-700 transition-all duration-300">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                            Download
                        </a>
                    </div>
                </div>
                <div class="p-3 bg-slate-800/80 border-t border-slate-700">
                    <button data-image-url="${url}" class="select-refine-btn w-full inline-flex items-center justify-center gap-2 px-4 py-2 font-semibold rounded-lg shadow-md transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 ${isSelected ? 'bg-green-600 hover:bg-green-700 text-white focus:ring-green-500' : 'bg-blue-600 hover:bg-blue-700 text-white focus:ring-blue-500'}">
                       ${isSelected ? `
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path></svg> Selected` : `
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"></path></svg> Select &amp; Refine`}
                    </button>
                </div>
            </div>`;
        }).join('');

        resultPanelContainer.innerHTML = `
            <div class="w-full bg-slate-800/50 p-6 rounded-lg border border-slate-700 shadow-xl">
                <h3 class="text-xl font-semibold text-slate-200 mb-4 text-center">Generated Results</h3>
                <p class="text-center text-sm text-slate-400 mb-4 -mt-2">Change your selection by clicking 'Select &amp; Refine' on another image.</p>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">${imageCards}</div>
                <div class="mt-6">
                    <div class="flex justify-between items-center mb-1">
                        <span class="text-sm font-medium text-slate-300">Overall Match Confidence</span>
                        <span class="text-sm font-bold text-slate-100">${confidence}%</span>
                    </div>
                    <div class="w-full bg-slate-700 rounded-full h-2.5">
                        <div class="${confidenceColor} h-2.5 rounded-full transition-all duration-500" style="width: ${confidence}%"></div>
                    </div>
                </div>
                <div class="mt-6 text-center text-xs text-amber-400 bg-amber-900/30 p-3 rounded-lg border border-amber-600/50">
                    <p class="font-bold">Disclaimer</p>
                    <p>Generated results are probabilistic and intended for forensic simulation and educational use only. They are not legally verified evidence.</p>
                </div>
            </div>`;

        // Add event listeners to new buttons
        document.querySelectorAll('.select-refine-btn').forEach(button => {
            button.addEventListener('click', handleImageSelect);
        });
    };

    // --- EVENT HANDLERS ---
    
    function handleImageSelect(event) {
        const imageUrl = event.currentTarget.dataset.imageUrl;
        const match = imageUrl.match(/^data:(image\/[a-z]+);base64,(.*)$/);
        if (match && match[1] && match[2]) {
            refinementBaseImage = { mimeType: match[1], base64: `data:image/${match[1]};base64,${match[2]}` };
            
            // Show refinement panel
            inputPanel.classList.add('hidden');
            refinementPanel.classList.remove('hidden');
            refinementImgPreview.src = imageUrl;

            // Re-render the results to show the new selection
            const currentResults = JSON.parse(resultPanelContainer.dataset.results || '{}');
            if (currentResults.imageUrls) {
                renderResults(currentResults, imageUrl);
            }

        } else {
            resultPanelContainer.innerHTML = errorResultPanel("Could not select image for refinement. Invalid image format.");
        }
    }

    async function handleGenerate() {
        setLoading(true);
        resultPanelContainer.innerHTML = loadingResultPanel;

        let finalDescription = descriptionInput.value.trim();
        const refinements = [];
        
        refinements.push(`around ${ageSlider.value} years old`);
        const getSelectValue = id => document.getElementById(id).value;
        const gender = getSelectValue('gender-select');
        const hairLength = getSelectValue('hair-length-select');
        const eyeColor = getSelectValue('eye-color-select');
        const skinTone = getSelectValue('skin-tone-select');
        const facialHair = getSelectValue('facial-hair-select');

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
            finalDescription += `. Additional details: ${refinementString}.`;
        } else {
            finalDescription = `${refinementString.charAt(0).toUpperCase() + refinementString.slice(1)}.`;
        }

        try {
            const response = await fetch('/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sketch: sketchState.base64 ? { base64: sketchState.base64 } : null,
                    blurred: blurredState.base64 ? { base64: blurredState.base64 } : null,
                    description: finalDescription,
                }),
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'Failed to generate images.');
            }
            resultPanelContainer.dataset.results = JSON.stringify(data);
            renderResults(data);
        } catch (err) {
            resultPanelContainer.innerHTML = errorResultPanel(err.message);
        } finally {
            setLoading(false);
        }
    }
    
    async function handleRefine() {
        const description = refinementDescriptionInput.value.trim();
        if (!description) {
            alert("Please describe the changes you want to make.");
            return;
        }

        setLoading(true);
        resultPanelContainer.innerHTML = loadingResultPanel;
        
        try {
            const response = await fetch('/refine', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    baseImage: refinementBaseImage,
                    description: description,
                }),
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'Failed to refine image.');
            }
            // After refining, go back to the start screen but show results
            handleStartOver(false); // don't clear results
            resultPanelContainer.dataset.results = JSON.stringify(data);
            renderResults(data);
        } catch (err) {
            resultPanelContainer.innerHTML = errorResultPanel(err.message);
        } finally {
            setLoading(false);
        }
    }

    function handleStartOver(clearResults = true) {
        refinementBaseImage = { base64: null, mimeType: null };
        refinementDescriptionInput.value = '';
        inputPanel.classList.remove('hidden');
        refinementPanel.classList.add('hidden');
        
        if (clearResults) {
            resultPanelContainer.innerHTML = initialResultPanel;
            resultPanelContainer.removeAttribute('data-results');
        }
    }

    // --- INITIALIZATION ---
    document.getElementById('year').textContent = new Date().getFullYear();
    resultPanelContainer.innerHTML = initialResultPanel;

    setupUploader(sketchUpload, sketchDropzone, sketchPreviewContainer, sketchPreviewImg, sketchRemoveBtn, sketchPlaceholder, sketchState);
    setupUploader(blurredUpload, blurredDropzone, blurredPreviewContainer, blurredPreviewImg, blurredRemoveBtn, blurredPlaceholder, blurredState);
    
    ageSlider.addEventListener('input', (e) => ageValue.textContent = `${e.target.value} years`);
    descriptionInput.addEventListener('input', updateGenerateButtonState);

    generateBtn.addEventListener('click', handleGenerate);
    refineBtn.addEventListener('click', handleRefine);
    startOverBtn.addEventListener('click', () => handleStartOver(true));
    
    updateGenerateButtonState();
});
