// DOM Elemanları
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const uploadButton = document.getElementById('upload-button');
const uploadInput = document.getElementById('upload');
const canvasContainer = document.getElementById('canvas-container');
const popup = document.getElementById('popup');
const saveButton = document.getElementById('save');
const labelInput = document.getElementById('label');
const labelsList = document.getElementById('labels-list');
const filesList = document.getElementById('files-list');
const objectsList = document.getElementById('objects-list'); // Object listesi gösterimi
const colorList = [
    "#FF0000", // Neon Kırmızı
    "#00FF00", // Neon Yeşil
    "#0000FF", // Neon Mavi
    "#FFFF00", // Neon Sarı
    "#FF00FF", // Neon Pembe
    "#00FFFF", // Neon Cyan
    "#8A2BE2", // Neon Mavi-Mor
    "#FF1493", // Neon Pembe Fuşya
    "#1E90FF", // Neon Gökyüzü Mavisi
    "#00FA9A", // Neon Orman Yeşili
    "#ADFF2F", // Neon Sarı-Yeşil
    "#40E0D0", // Neon Turkuaz
    "#EE82EE", // Neon Mor
    "#FF4500", // Neon Turuncu
    "#FF69B4", // Neon Açık Pembe
    "#FFD700", // Neon Altın
];
const drawButton = document.getElementById('draw-button');
const editButton = document.getElementById('edit-button');

// Global Değişkenler
let clickCount = 0;
let firstClick = null;
let dynamicEnd = null;
let labels = [];
let currentImage = null;
let naturalWidth = 0;
let naturalHeight = 0;
let imageOffsetX = 0;
let imageOffsetY = 0;
let imageScaleX = 1;
let imageScaleY = 1;
let activeImageIndex = -1; // Aktif resmin index'i
let images = []; // Yüklenen resimlerin listesi
let objectsPerImage = []; // Her resme ait objeler
let currentStage = 0; // Aşama 0: Henüz işlem yok
let selectedObjects = []; // Seçili objelerin indekslerini tutar
let isDrawModeActive = true; // Çizim modu varsayılan olarak pasif
let isDragging = false; // Kullanıcı şu anda bir dikdörtgeni taşıyor mu?
let dragOffset = null; // Fare ile dikdörtgenin başlangıç noktasındaki mesafe
let activeRectangleIndex = -1; // Taşınan dikdörtgenin indeksi

// Global Değişkenler
let useLastLabel = false; // Varsayılan olarak pasif
let lastUsedLabel = null; // Son kullanılan etiket

// Checkbox Durumunu Takip Etme
document.getElementById('use-last-label').addEventListener('change', (event) => {
    useLastLabel = event.target.checked;
});

// Son Kullanılan Etiketi Güncelleme
function updateLastUsedLabel(labelName) {
    lastUsedLabel = labelName;
}

// Butonları Pasif Hale Getirme
function disableButtons() {
    drawButton.disabled = true;
    editButton.disabled = true;
    saveButton.disabled = true;
    document.getElementById('download-all').disabled = true;
    document.getElementById('use-last-label').disabled = true; // Checkbox'ı da pasif hale getir
}

// Butonları Aktif Hale Getirme
function enableButtons() {
    drawButton.disabled = false;
    editButton.disabled = false;
    saveButton.disabled = false;
    document.getElementById('download-all').disabled = false;
    document.getElementById('use-last-label').disabled = false; // Checkbox'ı da aktif hale getir
    toggleMode('draw');
}

// Başlangıçta butonları pasif hale getir
disableButtons();


// Resmi Canvas'a Çiz ve Ölçekleme Bilgilerini Kaydet
function drawImageOnCanvas(image) {
    const padding = 20; // Kenar boşluğu değeri (px)
    const aspectRatio = naturalWidth / naturalHeight;
    let drawWidth = canvas.width - 2 * padding;
    let drawHeight = canvas.height - 2 * padding;

    if (drawWidth / drawHeight > aspectRatio) {
        drawWidth = drawHeight * aspectRatio;
    } else {
        drawHeight = drawWidth / aspectRatio;
    }

    imageOffsetX = (canvas.width - drawWidth) / 2;
    imageOffsetY = (canvas.height - drawHeight) / 2;
    imageScaleX = drawWidth / naturalWidth;
    imageScaleY = drawHeight / naturalHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, imageOffsetX, imageOffsetY, drawWidth, drawHeight);
}

// Canvas Yeniden Boyutlandırma
function resizeCanvas() {
    const containerWidth = canvasContainer.offsetWidth;
    const containerHeight = canvasContainer.offsetHeight;

    canvas.width = containerWidth;
    canvas.height = containerHeight;

    if (activeImageIndex !== -1) {
        const activeImage = images[activeImageIndex];
        naturalWidth = activeImage.naturalWidth;
        naturalHeight = activeImage.naturalHeight;
        drawImageOnCanvas(activeImage);
        drawAllRectangles(); // O resme ait rectangle'ları yeniden çiz
    }
}


// Tüm Rectangle'ları Yeniden Çiz
function drawAllRectangles() {
    const objects = objectsPerImage[activeImageIndex] || [];
    objects.forEach((obj, index) => {
        const [start, end] = obj.points.map(p => ({
            x: p[0] * imageScaleX + imageOffsetX,
            y: p[1] * imageScaleY + imageOffsetY,
        }));

        const isSelected = selectedObjects.includes(index); // Obje seçili mi?
        drawRectangle(start, end, obj.label, isSelected);
    });
}



// Rectangle Çizimi
function drawRectangle(start, end, labelName, isSelected = false) {
    const label = labels.find(l => l.name === labelName);
    const color = label ? label.color : "green";

    // Resim sınırlarını kontrol et
    const boundedStart = {
        x: Math.max(imageOffsetX, Math.min(start.x, imageOffsetX + naturalWidth * imageScaleX)),
        y: Math.max(imageOffsetY, Math.min(start.y, imageOffsetY + naturalHeight * imageScaleY))
    };
    const boundedEnd = {
        x: Math.max(imageOffsetX, Math.min(end.x, imageOffsetX + naturalWidth * imageScaleX)),
        y: Math.max(imageOffsetY, Math.min(end.y, imageOffsetY + naturalHeight * imageScaleY))
    };

    // Dikdörtgeni çiz
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = isSelected ? 4 : 2;
    ctx.strokeRect(
        boundedStart.x,
        boundedStart.y,
        boundedEnd.x - boundedStart.x,
        boundedEnd.y - boundedStart.y
    );
    ctx.closePath();

    // Seçiliyse iç dolgu ekle
    if (isSelected) {
        ctx.fillStyle = `${color}33`;
        ctx.fillRect(
            boundedStart.x,
            boundedStart.y,
            boundedEnd.x - boundedStart.x,
            boundedEnd.y - boundedStart.y
        );

        // Tutamaçları çiz (sadece seçili dikdörtgenler için)
        const handleSize = 6; // Tutamaç boyutu
        const handles = [
            { x: boundedStart.x, y: boundedStart.y }, // Sol üst
            { x: boundedEnd.x, y: boundedStart.y },   // Sağ üst
            { x: boundedEnd.x, y: boundedEnd.y },     // Sağ alt
            { x: boundedStart.x, y: boundedEnd.y },   // Sol alt
        ];

        handles.forEach(handle => {
            ctx.beginPath();
            ctx.fillStyle = color;
            ctx.arc(handle.x, handle.y, handleSize, 0, Math.PI * 2);
            ctx.fill();
            ctx.closePath();
        });
    }
}


function updateSelectionHighlight() {
    const objectItems = document.querySelectorAll('.object-item');
    objectItems.forEach((item, index) => {
        if (selectedObjects.includes(index)) {
            item.classList.add('selected'); // Seçili durumu vurgula
        } else {
            item.classList.remove('selected'); // Seçili değilse vurguyu kaldır
        }
    });

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawImageOnCanvas(images[activeImageIndex]);
    drawAllRectangles(); // Seçim vurgusuyla yeniden çiz
}



// Dinamik Rectangle Çizimi
canvas.addEventListener('mousemove', (event) => {
    if (!isDrawModeActive || currentStage !== 1 || !firstClick) {
        return; // Çizim modu aktif değilse işlem yapma
    }

    const rect = canvas.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    dynamicEnd = { x: mouseX, y: mouseY };

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawImageOnCanvas(images[activeImageIndex]);
    drawAllRectangles();
    drawRectangle(firstClick, dynamicEnd, "blue"); // Dinamik rectangle
});


// Klasör seçimi için input ayarı
// Upload button click event
uploadButton.addEventListener('click', () => {
    uploadInput.click(); // Gizli input'u tetikle
});

uploadInput.addEventListener('change', (event) => {
    const files = Array.from(event.target.files);

    const fileMap = new Map();

    // Resim ve JSON dosyalarını eşleştir
    files.forEach((file) => {
        const baseName = file.name.replace(/\.[^/.]+$/, '').toLowerCase();
        if (/\.(jpe?g|png)$/i.test(file.name)) {
            if (!fileMap.has(baseName)) {
                fileMap.set(baseName, { image: file, json: null });
            } else {
                fileMap.get(baseName).image = file;
            }
        } else if (/\.json$/i.test(file.name)) {
            if (!fileMap.has(baseName)) {
                fileMap.set(baseName, { image: null, json: file });
            } else {
                fileMap.get(baseName).json = file;
            }
        }
    });

    // Eşleştirilmiş dosyaları işle
    fileMap.forEach(({ image, json }) => {
        if (image) {
            if (json) {
                loadImageAndJson(image, json);
            } else {
                loadImage(image);
            }
        }
    });

    // FileList'i güncelle
    updateFilesList();
    enableButtons();
});



function loadImageAndJson(imageFile, jsonFile) {
    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            img.name = imageFile.name;
            images.push(img);

            const jsonReader = new FileReader();
            jsonReader.onload = (jsonEvent) => {
                let jsonContent;
                try {
                    jsonContent = JSON.parse(jsonEvent.target.result);
                } catch (error) {
                    console.error(`${jsonFile.name} geçersiz JSON formatına sahip.`);
                    return;
                }

                if (!validateJson(jsonContent)) {
                    console.error(`${jsonFile.name} JSON doğrulama hatası.`);
                    return;
                }

                const objects = jsonContent.shapes.map(shape => {
                    if (!labels.some(label => label.name === shape.label)) {
                        addNewLabel(shape.label);
                    }
                    return shape;
                });

                const index = images.indexOf(img);
                objectsPerImage[index] = objects;
                updateFilesList();
                updateObjectsList();
                drawAllRectangles();
            };
            jsonReader.readAsText(jsonFile);
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(imageFile);
}

function loadImage(imageFile) {
    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            img.name = imageFile.name;
            images.push(img);
            objectsPerImage.push([]);
            updateFilesList();
            if (activeImageIndex === -1) {
                setActiveImage(0);
            }
            enableButtons();
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(imageFile);
}



function validateJson(jsonContent) {
    if (!jsonContent.shapes || !Array.isArray(jsonContent.shapes)) {
        console.error("JSON formatı geçersiz.");
        return false;
    }
    return true;
}

function drawObjectsFromJson(jsonContent) {
    jsonContent.shapes.forEach((shape) => {
        if (shape.shape_type === "rectangle") {
            const [start, end] = shape.points.map(p => ({
                x: p[0] * imageScaleX + imageOffsetX,
                y: p[1] * imageScaleY + imageOffsetY,
            }));
            drawRectangle(start, end, shape.label);
        }
    });
}




// Canvas Tıklama İşlemi
canvas.addEventListener('click', (event) => {
    if (!isDrawModeActive) {
        console.log("Çizim modu pasif. Etiketleme yapılamaz.");
        return;
    }

    const rect = canvas.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;

    const resimGenişliği = naturalWidth * imageScaleX;
    const resimYüksekliği = naturalHeight * imageScaleY;

    if (clickX < imageOffsetX || clickX > imageOffsetX + resimGenişliği ||
        clickY < imageOffsetY || clickY > imageOffsetY + resimYüksekliği) {
        console.log("Tıklama resim dışında, işlem iptal edildi.");
        return;
    }

    if (currentStage === 0) {
        firstClick = { x: clickX, y: clickY };
        currentStage = 1;
    } else if (currentStage === 1) {
        const secondClick = { x: clickX, y: clickY };

        const topLeft = {
            x: Math.min(firstClick.x, secondClick.x),
            y: Math.min(firstClick.y, secondClick.y),
        };

        const bottomRight = {
            x: Math.max(firstClick.x, secondClick.x),
            y: Math.max(firstClick.y, secondClick.y),
        };

        const normalizedStart = {
            x: (topLeft.x - imageOffsetX) / imageScaleX,
            y: (topLeft.y - imageOffsetY) / imageScaleY,
        };

        const normalizedEnd = {
            x: (bottomRight.x - imageOffsetX) / imageScaleX,
            y: (bottomRight.y - imageOffsetY) / imageScaleY,
        };

        if (useLastLabel && lastUsedLabel) {
            // Popup açılmadan son kullanılan etiket ile işlemi tamamla
            const obj = {
                label: lastUsedLabel,
                points: [[normalizedStart.x, normalizedStart.y], [normalizedEnd.x, normalizedEnd.y]],
                shape_type: "rectangle",
            };
            objectsPerImage[activeImageIndex].push(obj);
            updateObjectsList();
            drawAllRectangles();
            currentStage = 0;
        } else {
            // Popup aç ve kullanıcıdan etiket seçmesini bekle
            showPopup(normalizedStart, normalizedEnd);
            currentStage = 2;
        }
    }
});
canvas.addEventListener('mousemove', (event) => {
    if (!isDragging || activeRectangleIndex === -1) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    const objects = objectsPerImage[activeImageIndex];
    const obj = objects[activeRectangleIndex];

    const width = (obj.points[1][0] - obj.points[0][0]) * imageScaleX;
    const height = (obj.points[1][1] - obj.points[0][1]) * imageScaleY;

    const newStartX = Math.max(imageOffsetX, Math.min(mouseX - dragOffset.x, imageOffsetX + naturalWidth * imageScaleX - width));
    const newStartY = Math.max(imageOffsetY, Math.min(mouseY - dragOffset.y, imageOffsetY + naturalHeight * imageScaleY - height));

    const newEndX = newStartX + width;
    const newEndY = newStartY + height;

    obj.points = [
        [(newStartX - imageOffsetX) / imageScaleX, (newStartY - imageOffsetY) / imageScaleY],
        [(newEndX - imageOffsetX) / imageScaleX, (newEndY - imageOffsetY) / imageScaleY],
    ];

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawImageOnCanvas(images[activeImageIndex]);
    drawAllRectangles();
});

//Edit mode işlemleri
let isResizing = false;
let resizeHandleIndex = -1; // Hangi tutamaç seçili?



canvas.addEventListener('mousedown', (event) => {
    if (!isEditModeActive) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    const objects = objectsPerImage[activeImageIndex] || [];
    activeRectangleIndex = -1;

    objects.forEach((obj, index) => {
        const [start, end] = obj.points.map(p => ({
            x: p[0] * imageScaleX + imageOffsetX,
            y: p[1] * imageScaleY + imageOffsetY,
        }));

        // Köşe tutamaçlarını kontrol et
        const handles = [
            { x: start.x, y: start.y }, // Sol üst
            { x: end.x, y: start.y },   // Sağ üst
            { x: end.x, y: end.y },     // Sağ alt
            { x: start.x, y: end.y },   // Sol alt
        ];

        handles.forEach((handle, handleIndex) => {
            if (Math.abs(mouseX - handle.x) < 6 && Math.abs(mouseY - handle.y) < 6) {
                isResizing = true;
                resizeHandleIndex = handleIndex;
                activeRectangleIndex = index;
                selectedObjects = [index];
                isDragging = false; // Taşıma modunu devre dışı bırak
            }
        });

        // Eğer tutamaç seçilmediyse, taşıma modunu aktif et
        if (!isResizing && mouseX >= start.x && mouseX <= end.x && mouseY >= start.y && mouseY <= end.y) {
            activeRectangleIndex = index;
            selectedObjects = [index];
            dragOffset = {
                x: mouseX - start.x,
                y: mouseY - start.y
            };
            isDragging = true;
        }
    });
});



canvas.addEventListener('mouseup', () => {
    if (isDragging) {
        isDragging = false;
        activeRectangleIndex = -1;
        dragOffset = null;

        // Seçimi güncelle ve vurguyu koru
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawImageOnCanvas(images[activeImageIndex]);
        drawAllRectangles();
    }
});
canvas.addEventListener('mouseup', () => {
    if (isResizing && activeRectangleIndex !== -1) {
        const objects = objectsPerImage[activeImageIndex];
        const obj = objects[activeRectangleIndex];
        let [start, end] = obj.points.map(p => ({
            x: p[0] * imageScaleX + imageOffsetX,
            y: p[1] * imageScaleY + imageOffsetY,
        }));

        // Normalize edilen start ve end noktalarını al
        [start, end] = normalizeRectangle(start, end);

        // Normalized start ve end noktalarını kaydet
        obj.points = [
            [(start.x - imageOffsetX) / imageScaleX, (start.y - imageOffsetY) / imageScaleY],
            [(end.x - imageOffsetX) / imageScaleX, (end.y - imageOffsetY) / imageScaleY],
        ];

        // İşlemi bitir
        isResizing = false;
        resizeHandleIndex = -1;
        activeRectangleIndex = -1;

        // Canvas'ı temizle ve yeniden çiz
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawImageOnCanvas(images[activeImageIndex]);
        drawAllRectangles();
    }
});


// Start ve end noktalarını normalize et (her zaman sol üst ve sağ alt olarak ayarla)
function normalizeRectangle(start, end) {
    const topLeft = {
        x: Math.min(start.x, end.x),
        y: Math.min(start.y, end.y),
    };
    const bottomRight = {
        x: Math.max(start.x, end.x),
        y: Math.max(start.y, end.y),
    };
    return [topLeft, bottomRight];
}

canvas.addEventListener('mousemove', (event) => {
    if (isResizing && activeRectangleIndex !== -1) {
        const rect = canvas.getBoundingClientRect();
        const mouseX = event.clientX - rect.left;
        const mouseY = event.clientY - rect.top;

        const objects = objectsPerImage[activeImageIndex];
        const obj = objects[activeRectangleIndex];
        let [start, end] = obj.points.map(p => ({
            x: p[0] * imageScaleX + imageOffsetX,
            y: p[1] * imageScaleY + imageOffsetY,
        }));

        // Seçilen tutamaça göre boyutlandır
        switch (resizeHandleIndex) {
            case 0: // Sol üst
                // Sol üst noktayı güncelle, sağ alt nokta sabit kalsın
                start.x = mouseX;
                start.y = mouseY;
                break;
            case 1: // Sağ üst
                // Sağ üst noktayı güncelle, sol alt nokta sabit kalsın
                end.x = mouseX;
                start.y = mouseY;
                break;
            case 2: // Sağ alt
                // Sağ alt noktayı güncelle, sol üst nokta sabit kalsın
                end.x = mouseX;
                end.y = mouseY;
                break;
            case 3: // Sol alt
                // Sol alt noktayı güncelle, sağ üst nokta sabit kalsın
                start.x = mouseX;
                end.y = mouseY;
                break;
        }

        // Noktaları normalize et
        obj.points = [
            [(start.x - imageOffsetX) / imageScaleX, (start.y - imageOffsetY) / imageScaleY],
            [(end.x - imageOffsetX) / imageScaleX, (end.y - imageOffsetY) / imageScaleY],
        ];

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawImageOnCanvas(images[activeImageIndex]);
        drawAllRectangles();
    }
});

// Popup İşlemleri
function showPopup(start, end) {
    popup.style.display = 'block';
    labelInput.value = ''; // labelInput içeriğini temizle
    updateLabelLists();
    labelInput.focus();

    document.addEventListener('keydown', handlePopupEscape);

    const handleEnterKey = (event) => {
        if (event.key === 'Enter') {
            saveButton.click();
        }
    };
    document.addEventListener('keydown', handleEnterKey);

    saveButton.onclick = () => {
        const labelName = labelInput.value.trim();

        if (labelName !== "") {
            addNewLabel(labelName);
            updateLastUsedLabel(labelName); // Son kullanılan etiketi güncelle

            const obj = {
                label: labelName,
                points: [[start.x, start.y], [end.x, end.y]],
                shape_type: "rectangle",
            };
            objectsPerImage[activeImageIndex].push(obj);

            popup.style.display = 'none';
            labelInput.value = '';
            updateObjectsList();
            drawAllRectangles();
            currentStage = 0;

            document.removeEventListener('keydown', handlePopupEscape);
            document.removeEventListener('keydown', handleEnterKey);
        }
    };
}

// Popup İptal
function handlePopupEscape(event) {
    if (event.key === 'Escape') {canvas.addEventListener('mousemove', (event) => {
    if (currentStage === 1 && firstClick) {
        const rect = canvas.getBoundingClientRect();
        const mouseX = event.clientX - rect.left;
        const mouseY = event.clientY - rect.top;

        dynamicEnd = { x: mouseX, y: mouseY };

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawImageOnCanvas(images[activeImageIndex]);
        drawAllRectangles();
        drawRectangle(firstClick, dynamicEnd, "blue"); // Dinamik rectangle
    }
});

        popup.style.display = 'none';
        currentStage = 1; // Aşama 1'e dön
        document.removeEventListener('keydown', handlePopupEscape); // Esc dinleyicisini kaldır
        document.removeEventListener('keydown', handleEnterKey);
    }
}

// Genel İptal (Canvas'da İşlem)
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        if (currentStage === 1) {
            // İlk tıklamadan sonra iptal
            firstClick = null;
            currentStage = 0; // Aşama sıfırlanır
            ctx.clearRect(0, 0, canvas.width, canvas.height); // Canvas temizlenir
            drawImageOnCanvas(images[activeImageIndex]); // Resim yeniden çizilir
            drawAllRectangles(); // Mevcut rectangle'lar yeniden çizilir
        } else if (currentStage === 2) {
            // Popup açıkken iptal
            popup.style.display = 'none'; // Popup kapatılır
            currentStage = 1; // Aşama 1'e dönülür
        }
    }
    if (event.key === "Delete" || event.key === "Del" || event.key === "Backspace") {
        // Seçilen objeleri sil
        selectedObjects.forEach(index => {
            objectsPerImage[activeImageIndex] = objectsPerImage[activeImageIndex].filter((_, i) => i !== index);
        });
        selectedObjects = []; // Seçim listesini temizle
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawImageOnCanvas(images[activeImageIndex]);
        drawAllRectangles();
        updateObjectsList();
    }

    // Eğer aktif eleman labelInput ise klavye kontrollerini devre dışı bırak
    if (document.activeElement === labelInput) {
        return; // Kullanıcı `labelInput` içindeyken klavye işlemi yapma
    }

    // Popup açıkken klavye kontrollerini devre dışı bırak
    if (popup.style.display === 'block') return;

    // A ve D tuşları ile resim geçişi
    if (event.key === 'a' || event.key === 'A') {
        if (activeImageIndex > 0) {
            setActiveImage(activeImageIndex - 1);
            updateFilesList();
        }
    } else if (event.key === 'd' || event.key === 'D') {
        if (activeImageIndex < images.length - 1) {
            setActiveImage(activeImageIndex + 1);
            updateFilesList();
        }
    }
    if (event.key === 'e' || event.key === 'E') {
        toggleMode('edit');
    }
    if (event.key === 'q' || event.key === 'Q') {
        toggleMode('draw');
    }
});

function addNewLabel(labelName) {
    if (!labels.some(label => label.name === labelName)) {
        const color = colorList[labels.length % colorList.length]; // Mevcut renklerden sırayla ata
        labels.push({ name: labelName, color: color }); // Etiket ve rengi ekle
        updateLabelLists(); // Label listesini güncelle
    }
}


function updateLabelLists() {
    // Popup içindeki popup-label-list'i güncelle
    const popupLabelList = document.getElementById('popup-label-list');
    popupLabelList.innerHTML = '';

    labels.forEach(label => {
        const li = document.createElement('li');
        li.className = 'label-item';

        // Renk göstergesi ekle (yuvarlak şekil)
        const colorBox = document.createElement('span');
        colorBox.style.backgroundColor = label.color;
        colorBox.style.display = 'inline-block';
        colorBox.style.width = '10px';
        colorBox.style.height = '10px';
        colorBox.style.borderRadius = '50%'; // Yuvarlak yap
        colorBox.style.marginRight = '5px'; // Yazıdan önce olduğu için marginRight kullan
        li.appendChild(colorBox);

        // Metin içeriğini ekle
        const textNode = document.createTextNode(label.name);
        li.appendChild(textNode);

        // Tıklanabilir hale getir
        li.addEventListener('click', () => {
            const labelInput = document.getElementById('label');
            labelInput.value = label.name; // Tıklanan etiketi input alanına yaz
        });

        popupLabelList.appendChild(li);
    });

    // Sidecar içindeki labels-list'i güncelle
    const sidecarLabelList = document.getElementById('labels-list');
    sidecarLabelList.innerHTML = '';

    labels.forEach(label => {
        const li = document.createElement('li');
        li.className = 'label-item';

        // Renk göstergesi ekle (yuvarlak şekil)
        const colorBox = document.createElement('span');
        colorBox.style.backgroundColor = label.color;
        colorBox.style.display = 'inline-block';
        colorBox.style.width = '10px';
        colorBox.style.height = '10px';
        colorBox.style.borderRadius = '50%'; // Yuvarlak yap
        colorBox.style.marginRight = '5px'; // Yazıdan önce olduğu için marginRight kullan
        li.appendChild(colorBox);

        // Metin içeriğini ekle
        const textNode = document.createTextNode(label.name);
        li.appendChild(textNode);

        sidecarLabelList.appendChild(li);
    });
}

function updateObjectsList() {
    const objects = objectsPerImage[activeImageIndex] || [];
    objectsList.innerHTML = '';
    selectedObjects = []; // Seçili objeleri sıfırla

    objects.forEach((obj, index) => {
        const li = document.createElement('li');
        li.className = 'object-item';

        // Renk göstergesi ekle
        const label = labels.find(l => l.name === obj.label);
        if (label) {
            const colorBox = document.createElement('span');
            colorBox.style.backgroundColor = label.color;
            colorBox.style.display = 'inline-block';
            colorBox.style.width = '10px';
            colorBox.style.height = '10px';
            colorBox.style.borderRadius = '50%';
            colorBox.style.marginRight = '5px';
            li.appendChild(colorBox);
        }
        

        // Silme ikonu ekle
        const deleteIcon = document.createElement('i');
        deleteIcon.className = 'fas fa-trash-alt'; // Font Awesome çöp kutusu ikonu
        deleteIcon.style.display = 'inline-block';
        deleteIcon.style.float = 'right';
        deleteIcon.style.padding = '1px';
        deleteIcon.style.color = 'darkred'; // Rengi kırmızı yap
        deleteIcon.style.cursor = 'pointer'; // İmleci pointer yap
        deleteIcon.addEventListener('mouseover', () => {
            deleteIcon.style.color = 'red'; // Hover'da koyu kırmızı yap
        });
        deleteIcon.addEventListener('mouseout', () => {
            deleteIcon.style.color = 'darkred'; // Hover dışı rengi kırmızı yap
        });
        deleteIcon.addEventListener('click', (event) => {
            event.stopPropagation(); // Tıklama olayını durdur
            objectsPerImage[activeImageIndex] = objectsPerImage[activeImageIndex].filter((_, i) => i !== index);
            updateObjectsList();
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            drawImageOnCanvas(images[activeImageIndex]);
            drawAllRectangles();
        });
        li.appendChild(deleteIcon);

        // Metin içeriğini ekle
        const textNode = document.createTextNode(obj.label);
        li.appendChild(textNode);

        // Tıklama olayını ekle
        li.addEventListener('click', (event) => {
            if (selectedObjects.includes(index)) {
                // Seçiliyse seçimden çıkar
                selectedObjects = selectedObjects.filter(i => i !== index);
            } else if (event.shiftKey) {
                // Shift tuşuna basılıysa çoklu seçim ekle
                selectedObjects.push(index);
            } else {
                // Tekli seçim
                selectedObjects = [index];
            }

            updateSelectionHighlight(); // Seçim vurgusunu güncelle
        });

        objectsList.appendChild(li);
    });
}

// Etiket Listesini Güncelle
function updateFilesList() {
    filesList.innerHTML = '';

    images.forEach((image, index) => {
        const li = document.createElement('li');
        li.textContent = image.name || `Image ${index + 1}`;
        li.className = index === activeImageIndex ? 'active-file' : '';
        li.addEventListener('click', () => setActiveImage(index));
        filesList.appendChild(li);
    });

    // Toplam dosya sayısını güncelle
    const fileCountElement = document.getElementById('file-count');
    fileCountElement.textContent = `Total Images: ${images.length}`;

    // Aktif dosya görünümde üstte olacak şekilde kaydır
    const activeFileElement = document.querySelector('.active-file');
    if (activeFileElement) {
        activeFileElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}


// Aktif Resmi Ayarla
function setActiveImage(index) {
    activeImageIndex = index;
    const activeImage = images[index];
    naturalWidth = activeImage.naturalWidth;
    naturalHeight = activeImage.naturalHeight;

    drawImageOnCanvas(activeImage);
    drawAllRectangles();
    updateObjectsList();
}


// Canvas Yeniden Boyutlandığında
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function generateJSONFiles() {
    const jsonFiles = []; // JSON dosyalarını burada tutacağız

    images.forEach((image, index) => {
        const objects = objectsPerImage[index] || [];

        if (objects.length === 0) {
            return; // Eğer obje yoksa JSON dosyası oluşturma
        }

        const fileName = image.name || `image${index + 1}.json`; // Dosya adı

        const jsonContent = {
            version: "0.4.15",
            flags: {},
            shapes: objects.map(obj => ({
                label: obj.label || "",
                text: obj.text || "",
                points: obj.points, // Noktalar zaten normalize edilmiş durumda
                group_id: null,
                shape_type: "rectangle",
                flags: {}
            })),
            imagePath: image.name || `image${index + 1}.jpg`,
            imageData: null,
            imageHeight: naturalHeight,
            imageWidth: naturalWidth,
            text: ""
        };

        jsonFiles.push({
            fileName: fileName.replace(/\.[^/.]+$/, ".json"), // JSON uzantılı dosya adı
            content: JSON.stringify(jsonContent, null, 2) // JSON formatında içerik
        });
    });

    return jsonFiles;
}

function downloadAsZip() {
    const zip = new JSZip();

    images.forEach((image, index) => {
        const imageFileName = image.name || `image${index + 1}.jpg`;
        const jsonFileName = imageFileName.replace(/\.[^/.]+$/, ".json");
        const objects = objectsPerImage[index] || [];

        if (objects.length > 0) {
            // JSON dosyasını oluştur
            const jsonContent = {
                version: "0.4.15",
                flags: {},
                shapes: objects,
                imagePath: imageFileName,
                imageData: null,
                imageHeight: naturalHeight,
                imageWidth: naturalWidth,
            };

            // JSON'u zip'e ekle
            zip.file(jsonFileName, JSON.stringify(jsonContent, null, 2));
        }

        // Resmi zip'e ekle
        const dataUrl = image.src;
        const base64Data = dataUrl.split(',')[1];
        const mimeType = dataUrl.match(/^data:(.*?);base64,/)[1];
        zip.file(imageFileName, Uint8Array.from(atob(base64Data), c => c.charCodeAt(0)), {
            binary: true
        });
    });

    // Zip'i indir
    zip.generateAsync({ type: "blob" }).then((content) => {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(content);
        link.download = "annotations.zip";
        link.click();
    });
}


document.getElementById('download-all').addEventListener('click', downloadAsZip);

// `draw` ve `edit` Modları Arasındaki Geçiş
function toggleMode(mode) {
    if (mode === 'draw') {
        isDrawModeActive = true;
        isEditModeActive = false;
        drawButton.classList.add('active');
        editButton.classList.remove('active');
    } else if (mode === 'edit') {
        isDrawModeActive = false;
        isEditModeActive = true;
        drawButton.classList.remove('active');
        editButton.classList.add('active');
    }

    selectedObjects = []; // Seçim vurgusunu temizle
    updateSelectionHighlight();
}

// `draw` ve `edit` Butonlarına Tıklama İşlemleri
drawButton.addEventListener('click', () => {
    toggleMode('draw');
});

editButton.addEventListener('click', () => {
    toggleMode('edit');
});

function updateLabelLists() {
    // Yan paneldeki labels-list'i güncelle
    const sidecarLabelList = document.getElementById('labels-list');
    sidecarLabelList.innerHTML = '';

    labels.forEach(label => {
        const li = document.createElement('li');
        li.className = 'label-item';

        // Renk göstergesi ekle
        const colorBox = document.createElement('span');
        colorBox.style.backgroundColor = label.color;
        colorBox.style.display = 'inline-block';
        colorBox.style.width = '10px';
        colorBox.style.height = '10px';
        colorBox.style.borderRadius = '50%'; // Yuvarlak yap
        colorBox.style.marginRight = '5px'; // Metin öncesine boşluk

        li.appendChild(colorBox);

        // Etiket adı
        const textNode = document.createTextNode(label.name);
        li.appendChild(textNode);

        sidecarLabelList.appendChild(li);
    });

    // Popup içindeki labels-list'i güncelle
    const popupLabelList = document.getElementById('popup-label-list');
    popupLabelList.innerHTML = '';

    labels.forEach(label => {
        const li = document.createElement('li');
        li.className = 'popup-label-item';

        // Renk göstergesi ekle
        const colorBox = document.createElement('span');
        colorBox.style.backgroundColor = label.color;
        colorBox.style.display = 'inline-block';
        colorBox.style.width = '10px';
        colorBox.style.height = '10px';
        colorBox.style.borderRadius = '50%'; // Yuvarlak yap
        colorBox.style.marginRight = '5px'; // Metin öncesine boşluk

        li.appendChild(colorBox);

        // Etiket adı
        const textNode = document.createTextNode(label.name);
        li.appendChild(textNode);

        // Tıklanabilirlik ekle
        li.addEventListener('click', () => {
            const labelInput = document.getElementById('label');
            labelInput.value = label.name; // Tıklanan etiketi input alanına yaz
        });

        popupLabelList.appendChild(li);
    });
}