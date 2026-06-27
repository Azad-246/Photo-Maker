emailjs.init("XJqjmVHK4ISEX0Zam"); 

particlesJS('particles-js', {
  particles: {
    number: { value: 60, density: { enable: true, value_area: 800 } },
    color: { value: "#93c5fd" }, 
    shape: { type: "circle" },
    opacity: { value: 0.5, random: true }, 
    size: { value: 3, random: true },
    line_linked: { enable: true, distance: 150, color: "#cbd5e1", opacity: 0.5, width: 1 },
    move: { enable: true, speed: 1.5, direction: "none", random: true, straight: false, out_mode: "out" }
  },
  interactivity: {
    detect_on: "canvas",
    events: { onhover: { enable: true, mode: "repulse" }, onclick: { enable: true, mode: "push" } },
    modes: { repulse: { distance: 100 }, push: { particles_nb: 3 } }
  },
  retina_detect: true
});

const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const closeSettingsModal = document.getElementById('closeSettingsModal');
const apiKeyInput = document.getElementById('apiKeyInput');
const saveSettingsBtn = document.getElementById('saveSettingsBtn');

settingsBtn.addEventListener('click', () => {
  apiKeyInput.value = localStorage.getItem('removeBgApiKey') || '';
  settingsModal.classList.remove('hidden');
});
closeSettingsModal.addEventListener('click', () => settingsModal.classList.add('hidden'));

saveSettingsBtn.addEventListener('click', () => {
  const key = apiKeyInput.value.trim();
  if(key) {
    localStorage.setItem('removeBgApiKey', key);
    showNotification("API Key saved successfully!", false);
  } else {
    localStorage.removeItem('removeBgApiKey');
    showNotification("API Key removed.", false);
  }
  settingsModal.classList.add('hidden');
});

const aboutBtn = document.getElementById('aboutBtn');
const aboutModal = document.getElementById('aboutModal');
const closeAboutModal = document.getElementById('closeAboutModal');
const feedbackBtn = document.getElementById('feedbackBtn');
const feedbackModal = document.getElementById('feedbackModal');
const closeModal = document.getElementById('closeModal');
const feedbackForm = document.getElementById('feedbackForm');

aboutBtn.addEventListener('click', () => aboutModal.classList.remove('hidden'));
closeAboutModal.addEventListener('click', () => aboutModal.classList.add('hidden'));
feedbackBtn.addEventListener('click', () => feedbackModal.classList.remove('hidden'));
closeModal.addEventListener('click', () => feedbackModal.classList.add('hidden'));

let photos = [];
let nextId = 0;
let activeCropper = null;
let pendingCropId = null;
let defaultCopies = 6;

const dropZone = document.getElementById('dropZone');
const imageInput = document.getElementById('imageInput');
const photoList = document.getElementById('photoList');
const addMoreWrapper = document.getElementById('addMoreWrapper');
const addMoreBtn = document.getElementById('addMoreBtn');
const generateBtn = document.getElementById('generateBtn');
const downloadBtn = document.getElementById('downloadBtn');
const pdfPreview = document.getElementById('pdfPreview');
const loading = document.getElementById('loading');
const toggleAdvanced = document.getElementById('toggleAdvanced');
const advancedOptions = document.getElementById('advancedOptions');
const cropperModal = document.getElementById('cropperModal');
const cropModalImage = document.getElementById('cropModalImage');
const confirmCropBtn = document.getElementById('confirmCropBtn');
const cancelCropBtn = document.getElementById('cancelCropBtn');
const notification = document.getElementById('notification');
const notifMsg = document.getElementById('notification-message');

const layoutPreset = document.getElementById('layoutPreset');
const widthInput = document.getElementById('width');
const heightInput = document.getElementById('height');
const spacingInput = document.getElementById('spacing');

layoutPreset.addEventListener('change', e => {
  const val = e.target.value;
  if(val === '4x6_12') {
    widthInput.value = 30; heightInput.value = 35; spacingInput.value = 2;
    defaultCopies = 12;
  } else if (val === '4x6_8') {
    widthInput.value = 35; heightInput.value = 45; spacingInput.value = 2;
    defaultCopies = 8;
  } else { 
    widthInput.value = 30; heightInput.value = 40; spacingInput.value = 2;
    defaultCopies = 6;
  }
  
  if (photos.length > 0) {
    photos.forEach(p => p.copies = defaultCopies);
    renderPhotoList();
    showNotification(`Layout updated. Copies set to ${defaultCopies}.`, false);
  }
});

function showNotification(msg, isError = true) {
  notifMsg.textContent = msg;
  notification.classList.remove('bg-red-500', 'bg-green-500', 'text-white');
  if(isError) {
    notification.classList.add('bg-red-500', 'text-white');
  } else {
    notification.classList.add('bg-green-500', 'text-white');
  }
  notification.classList.remove('translate-x-[120%]');
  notification.classList.add('translate-x-0');
  setTimeout(() => {
    notification.classList.remove('translate-x-0');
    notification.classList.add('translate-x-[120%]');
  }, 3000);
}

function renderPhotoList() {
  photoList.innerHTML = '';
  photos.forEach(photo => {
    const card = document.createElement('div');
    card.className = 'photo-card flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm';
    
    const bgColorStyle = photo.bgRemoved ? `background-color: ${photo.bgColor};` : 'background-color: #f1f5f9;';

    card.innerHTML = `
      <div class="flex items-center gap-4 w-full sm:w-auto flex-1">
        <div class="relative w-20 h-24 sm:w-16 sm:h-20 flex-shrink-0">
          <img src="${photo.previewUrl}" class="w-full h-full object-cover rounded-lg border border-slate-200 transition-colors duration-300 shadow-sm" style="${bgColorStyle}" />
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-semibold text-slate-800 truncate">${photo.originalFile.name}</p>
          <p class="text-xs text-slate-500 mt-1">${photo.bgRemoved ? '✨ Background Removed' : (photo.croppedFile ? '✅ Cropped' : '⚠️ Original')}</p>
          ${photo.bgRemoved ? `
            <div class="mt-3 flex items-center gap-3 bg-slate-50 p-2 rounded-lg border border-slate-200 w-max">
              <label class="text-xs font-medium text-slate-600 pl-1 uppercase tracking-wider">Color:</label>
              <input type="color" value="${photo.bgColor}" class="bg-color-picker w-8 h-8 p-0 border-none bg-transparent cursor-pointer rounded-md" data-id="${photo.id}">
            </div>
          ` : ''}
        </div>
      </div>
      <div class="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-5 mt-3 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-none border-slate-100">
        <div class="flex flex-col items-center gap-1.5">
          <label class="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Copies</label>
          <input type="number" value="${photo.copies}" min="1" max="54" class="bg-white border border-slate-300 rounded-lg w-16 p-2 text-center text-sm font-semibold text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm" data-id="${photo.id}" />
        </div>
        <div class="flex flex-wrap sm:flex-col justify-end gap-2">
          <button class="crop-btn text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 px-4 py-2 sm:px-3 sm:py-1.5 rounded-lg transition-all font-medium" data-id="${photo.id}">Crop</button>
          <button class="remove-bg-btn text-xs bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 px-4 py-2 sm:px-3 sm:py-1.5 rounded-lg transition-all font-medium" data-id="${photo.id}">Remove BG</button>
          <button class="remove-btn text-xs bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-4 py-2 sm:px-3 sm:py-1.5 rounded-lg transition-all font-medium" data-id="${photo.id}">Delete</button>
        </div>
      </div>
    `;
    photoList.appendChild(card);
  });

  photoList.querySelectorAll('.bg-color-picker').forEach(input => {
    input.addEventListener('input', e => {
      const id = parseInt(e.target.dataset.id);
      const photo = photos.find(p => p.id === id);
      if (photo) {
        photo.bgColor = e.target.value;
        const imgElement = e.target.closest('.photo-card').querySelector('img');
        imgElement.style.backgroundColor = photo.bgColor;
      }
    });
  });

  photoList.querySelectorAll('input[type=number]').forEach(input => {
    input.addEventListener('change', e => {
      const id = parseInt(e.target.dataset.id);
      const photo = photos.find(p => p.id === id);
      if (photo) photo.copies = Math.max(1, parseInt(e.target.value) || 1);
    });
  });

  photoList.querySelectorAll('.remove-bg-btn').forEach(btn => {
    btn.addEventListener('click', async e => {
      const id = parseInt(e.target.dataset.id);
      await removeBackground(id, e.target);
    });
  });

  photoList.querySelectorAll('.crop-btn').forEach(btn => {
    btn.addEventListener('click', e => { openCropper(parseInt(e.target.dataset.id)); });
  });

  photoList.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      const id = parseInt(e.target.dataset.id);
      photos = photos.filter(p => p.id !== id);
      renderPhotoList();
      if (photos.length === 0) addMoreWrapper.classList.add('hidden');
    });
  });

  addMoreWrapper.classList.toggle('hidden', photos.length === 0);
}

function addFiles(files) {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  let added = 0;
  Array.from(files).forEach(file => {
    if (!validTypes.includes(file.type)) return;
    const photo = {
      id: nextId++,
      originalFile: file,
      croppedFile: null,
      previewUrl: URL.createObjectURL(file),
      copies: defaultCopies, 
      bgRemoved: false,
      bgColor: '#2563eb'
    };
    photos.push(photo);
    added++;
  });
  if (added === 0) showNotification("Please upload valid image files (JPG, PNG, WEBP).");
  renderPhotoList();
}

dropZone.addEventListener('click', () => imageInput.click());
dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('border-blue-500', 'bg-blue-50'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('border-blue-500', 'bg-blue-50'));
dropZone.addEventListener('drop', e => { e.preventDefault(); dropZone.classList.remove('border-blue-500', 'bg-blue-50'); addFiles(e.dataTransfer.files); });
imageInput.addEventListener('change', () => { addFiles(imageInput.files); imageInput.value = ''; });
addMoreBtn.addEventListener('click', () => imageInput.click());

function openCropper(id) {
  const photo = photos.find(p => p.id === id);
  if (!photo) return;
  pendingCropId = id;
  cropModalImage.src = photo.previewUrl;
  cropperModal.classList.remove('hidden');
  if (activeCropper) activeCropper.destroy();
  activeCropper = new Cropper(cropModalImage, { aspectRatio: 384 / 472, viewMode: 1, dragMode: 'move', autoCropArea: 1 });
}

confirmCropBtn.addEventListener('click', () => {
  if (!activeCropper || pendingCropId === null) return;
  const canvas = activeCropper.getCroppedCanvas({ width: 400, height: 480 });
  canvas.toBlob(blob => {
    const photo = photos.find(p => p.id === pendingCropId);
    if (!photo) return;
    photo.croppedFile = new File([blob], 'cropped-' + photo.originalFile.name, { type: 'image/png' });
    photo.previewUrl = URL.createObjectURL(blob);
    activeCropper.destroy();
    activeCropper = null;
    pendingCropId = null;
    cropperModal.classList.add('hidden');
    renderPhotoList();
    showNotification("Photo cropped successfully.", false);
  }, 'image/png');
});

cancelCropBtn.addEventListener('click', () => {
  if (activeCropper) { activeCropper.destroy(); activeCropper = null; }
  pendingCropId = null;
  cropperModal.classList.add('hidden');
});

toggleAdvanced.addEventListener('click', () => {
  const visible = advancedOptions.style.display === 'block';
  advancedOptions.style.display = visible ? 'none' : 'block';
  toggleAdvanced.innerHTML = visible 
    ? `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg> Advanced Settings` 
    : `Hide Settings`;
});

generateBtn.addEventListener('click', async () => {
  if (photos.length === 0) {
    showNotification("Please upload at least one photo.");
    return;
  }

  loading.classList.remove('hidden');
  generateBtn.disabled = true;
  downloadBtn.classList.add('hidden');
  pdfPreview.classList.add('hidden');

  try {
    const { jsPDF } = window.jspdf;
    
    const layout = layoutPreset.value;
    let formatArr = [102, 152]; 
    let docWidth = 102, docHeight = 152;
    let orientation = 'portrait';
    
    if (layout === 'a4') {
      formatArr = 'a4'; docWidth = 210; docHeight = 297;
    } else if (layout === '4x6_8') {
      formatArr = [152, 102]; 
      docWidth = 152; docHeight = 102; orientation = 'landscape';
    }

    const doc = new jsPDF({ orientation: orientation, unit: 'mm', format: formatArr });
    
    const imgW = parseFloat(widthInput.value) || 30; 
    const imgH = parseFloat(heightInput.value) || 35; 
    const gap = parseFloat(spacingInput.value) || 2; 
    const borderThickness = parseFloat(document.getElementById('border').value) || 0;
    
    const cols = Math.max(1, Math.floor((docWidth + gap) / (imgW + gap)));
    const rows = Math.max(1, Math.floor((docHeight + gap) / (imgH + gap)));

    const totalGridWidth = (cols * imgW) + ((cols - 1) * gap);
    const totalGridHeight = (rows * imgH) + ((rows - 1) * gap);
    
    const startX = (docWidth - totalGridWidth) / 2;
    const startY = (docHeight - totalGridHeight) / 2;

    let currentX = startX;
    let currentY = startY;
    let colIndex = 0;
    let rowIndex = 0;

    for (let photo of photos) {
      const fileToUse = photo.croppedFile || photo.originalFile;
      const base64data = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(fileToUse);
      });
      const format = fileToUse.type === 'image/png' ? 'PNG' : 'JPEG';

      for (let i = 0; i < photo.copies; i++) {
        if (colIndex >= cols) {
          colIndex = 0; rowIndex++;
          currentX = startX;
          currentY += imgH + gap;
        }
        if (rowIndex >= rows) {
          doc.addPage(formatArr, orientation);
          rowIndex = 0; colIndex = 0;
          currentX = startX; currentY = startY;
        }

        if (photo.bgRemoved) {
          doc.setFillColor(photo.bgColor);
          doc.rect(currentX, currentY, imgW, imgH, 'F');
        }

        doc.addImage(base64data, format, currentX, currentY, imgW, imgH);
        
        if (borderThickness > 0) {
          doc.setDrawColor(0, 0, 0); 
          doc.setLineWidth(borderThickness);
          doc.rect(currentX, currentY, imgW, imgH, 'S');
        }

        currentX += imgW + gap;
        colIndex++;
      }
    }

    const pdfBlob = doc.output('blob');
    const url = URL.createObjectURL(pdfBlob);
    
    pdfPreview.classList.remove('hidden');
    pdfPreview.src = url;
    
    downloadBtn.classList.remove('hidden');
    downloadBtn.onclick = () => { doc.save('Passport-Photos.pdf'); };

    showNotification("Document generated successfully!", false);
  } catch (err) {
    console.error(err);
    showNotification("Error generating PDF. Check console.");
  } finally {
    loading.classList.add('hidden');
    generateBtn.disabled = false;
  }
});

async function removeBackground(id, btnElement) {
  const apiKey = localStorage.getItem('removeBgApiKey');
  if (!apiKey) {
    showNotification("Please add your API Key in Settings first!");
    settingsModal.classList.remove('hidden');
    return;
  }

  const photo = photos.find(p => p.id === id);
  if (!photo) return;

  const originalText = btnElement.textContent;
  btnElement.textContent = "Processing...";
  btnElement.disabled = true;

  const fileToProcess = photo.croppedFile || photo.originalFile;
  const formData = new FormData();
  formData.append('image_file', fileToProcess);
  formData.append('size', 'auto');

  try {
    const response = await fetch('https://api.remove.bg/v1.0/removebg', { method: 'POST', headers: { 'X-Api-Key': apiKey }, body: formData });
    if (!response.ok) throw new Error("API Limit reached or Invalid Key");
    
    const blob = await response.blob();
    const newFile = new File([blob], 'nobg-' + photo.originalFile.name, { type: 'image/png' });

    photo.croppedFile = newFile; 
    photo.previewUrl = URL.createObjectURL(blob);
    photo.bgRemoved = true; 

    showNotification("Background removed successfully!", false);
    renderPhotoList(); 
  } catch (error) {
    console.error(error);
    showNotification("Failed to remove background. Check your API key.");
    btnElement.textContent = originalText;
    btnElement.disabled = false;
  }
}

feedbackForm.addEventListener('submit', e => {
  e.preventDefault();
  const contact = feedbackForm.contact.value.trim();
  const message = feedbackForm.message.value.trim();
  if (!contact || !message) { showNotification("Please fill out all fields."); return; }
  const btn = feedbackForm.querySelector('button[type="submit"]');
  btn.disabled = true; btn.textContent = 'Submitting...';
  emailjs.send("service_aoewzsq", "template_hbw13lt", { contact, message, user_agent: navigator.userAgent, time: new Date().toLocaleString() })
    .then(() => { showNotification("Feedback submitted. Thank you!", false); feedbackModal.classList.add('hidden'); feedbackForm.reset(); })
    .catch(err => { console.error(err); showNotification("Failed to send feedback. Please try again."); })
    .finally(() => { btn.disabled = false; btn.textContent = 'Submit Feedback'; });
});