// إحداثيات السودان والنيل
const sudanBounds = [
    [3.5, 22.0],   // الجنوب الغربي
    [9.5, 41.0]    // الشمال الشرقي
];

const sudanCenter = [6.5, 31.5];
const nileCoordinates = [
    [3.5, 30.5],
    [4.5, 31.0],
    [5.5, 31.5],
    [6.5, 31.2],
    [7.5, 31.0],
    [8.5, 30.8],
    [9.5, 30.5]
];

// إنشاء الخرائط
let mapVector, mapRaster, mapCombined;
let vectorBoundaryVisible = true;
let vectorRiverVisible = true;
let rasterDEMVisible = true;
let combinedBoundaryVisible = true;
let combinedRiverVisible = true;
let combinedDEMVisible = true;

// طبقات الخرائط
let vectorBoundaryLayer, vectorRiverLayer;
let rasterDEMLayer;
let combinedBoundaryLayer, combinedRiverLayer, combinedDEMLayer;

// ألوان مختلفة لـ Raster
let rasterColorScheme = 0;
const colorSchemes = [
    {name: 'Terrain', colors: ['#1a472a', '#2d5a3d', '#4a7c59', '#6fa86f', '#a8d5a8', '#d4e8d4']},
    {name: 'Viridis', colors: ['#440154', '#31688e', '#35b779', '#fde724']},
    {name: 'Cool', colors: ['#0000ff', '#00ffff', '#00ff00', '#ffff00', '#ff0000']}
];

// ==================== خريطة Vector ====================
function initMapVector() {
    mapVector = L.map('map-vector').setView(sudanCenter, 5);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap',
        maxZoom: 19
    }).addTo(mapVector);

    // إضافة حدود السودان
    vectorBoundaryLayer = L.rectangle(sudanBounds, {
        color: '#0066cc',
        weight: 3,
        opacity: 0.8,
        fillColor: '#ccddff',
        fillOpacity: 0.3
    }).addTo(mapVector);

    // إضافة نهر النيل
    vectorRiverLayer = L.polyline(nileCoordinates, {
        color: '#0099ff',
        weight: 4,
        opacity: 0.8,
        lineCap: 'round',
        lineJoin: 'round'
    }).addTo(mapVector);

    // إضافة ملصقات
    vectorBoundaryLayer.bindPopup('<b>حدود السودان</b><br>Vector: Polygon<br>دقة عالية');
    vectorRiverLayer.bindPopup('<b>نهر النيل</b><br>Vector: LineString<br>طول ~6,650 كم');
}

function toggleVectorBoundary() {
    vectorBoundaryVisible = !vectorBoundaryVisible;
    if (vectorBoundaryVisible) {
        mapVector.addLayer(vectorBoundaryLayer);
    } else {
        mapVector.removeLayer(vectorBoundaryLayer);
    }
}

function toggleVectorRiver() {
    vectorRiverVisible = !vectorRiverVisible;
    if (vectorRiverVisible) {
        mapVector.addLayer(vectorRiverLayer);
    } else {
        mapVector.removeLayer(vectorRiverLayer);
    }
}

// ==================== خريطة Raster ====================
function initMapRaster() {
    mapRaster = L.map('map-raster').setView(sudanCenter, 5);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap',
        maxZoom: 19
    }).addTo(mapRaster);

    // إضافة طبقة DEM (نموذج الارتفاع) كـ ImageOverlay
    createRasterLayer();
}

function createRasterLayer() {
    // إنشاء canvas لرسم بيانات DEM
    const canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 60;
    const ctx = canvas.getContext('2d');

    // رسم تدرج لون يمثل الارتفاع
    const imageData = ctx.createImageData(canvas.width, canvas.height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
        const index = i / 4;
        const x = index % canvas.width;
        const y = Math.floor(index / canvas.width);
        
        // تدرج من الأزرق (منخفض) إلى الأحمر (مرتفع)
        const value = (x / canvas.width) * 255;
        data[i] = value;      // R
        data[i + 1] = 100;    // G
        data[i + 2] = 255 - value; // B
        data[i + 3] = 200;    // A
    }

    ctx.putImageData(imageData, 0, 0);

    if (rasterDEMLayer) {
        mapRaster.removeLayer(rasterDEMLayer);
    }

    rasterDEMLayer = L.imageOverlay(canvas.toDataURL(), sudanBounds, {
        opacity: 0.7
    }).addTo(mapRaster);
}

function toggleRasterDEM() {
    rasterDEMVisible = !rasterDEMVisible;
    if (rasterDEMVisible) {
        mapRaster.addLayer(rasterDEMLayer);
    } else {
        mapRaster.removeLayer(rasterDEMLayer);
    }
}

function changeRasterStyle() {
    rasterColorScheme = (rasterColorScheme + 1) % colorSchemes.length;
    createRasterLayer();
}

// ==================== خريطة مدمجة ====================
function initMapCombined() {
    mapCombined = L.map('map-combined').setView(sudanCenter, 5);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap',
        maxZoom: 19
    }).addTo(mapCombined);

    // إضافة طبقة DEM
    createCombinedRasterLayer();

    // إضافة حدود السودان
    combinedBoundaryLayer = L.rectangle(sudanBounds, {
        color: '#cc0000',
        weight: 3,
        opacity: 0.8,
        fillColor: 'transparent'
    }).addTo(mapCombined);

    // إضافة نهر النيل
    combinedRiverLayer = L.polyline(nileCoordinates, {
        color: '#00ccff',
        weight: 5,
        opacity: 0.9,
        lineCap: 'round',
        lineJoin: 'round'
    }).addTo(mapCombined);

    // إضافة ملصقات
    combinedBoundaryLayer.bindPopup('<b>حدود السودان</b><br>Vector: Polygon');
    combinedRiverLayer.bindPopup('<b>نهر النيل</b><br>Vector: LineString');

    // إضافة مفتاح الخريطة
    addLegend(mapCombined);
}

function createCombinedRasterLayer() {
    const canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 60;
    const ctx = canvas.getContext('2d');

    const imageData = ctx.createImageData(canvas.width, canvas.height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
        const index = i / 4;
        const x = index % canvas.width;
        const y = Math.floor(index / canvas.width);
        
        const value = (x / canvas.width) * 255;
        data[i] = Math.floor(value * 0.8);      // R
        data[i + 1] = Math.floor(150 - value * 0.3);    // G
        data[i + 2] = Math.floor(255 - value); // B
        data[i + 3] = 180;    // A
    }

    ctx.putImageData(imageData, 0, 0);

    if (combinedDEMLayer) {
        mapCombined.removeLayer(combinedDEMLayer);
    }

    combinedDEMLayer = L.imageOverlay(canvas.toDataURL(), sudanBounds, {
        opacity: 0.6
    }).addTo(mapCombined);
}

function toggleCombinedBoundary() {
    combinedBoundaryVisible = !combinedBoundaryVisible;
    if (combinedBoundaryVisible) {
        mapCombined.addLayer(combinedBoundaryLayer);
    } else {
        mapCombined.removeLayer(combinedBoundaryLayer);
    }
}

function toggleCombinedRiver() {
    combinedRiverVisible = !combinedRiverVisible;
    if (combinedRiverVisible) {
        mapCombined.addLayer(combinedRiverLayer);
    } else {
        mapCombined.removeLayer(combinedRiverLayer);
    }
}

function toggleCombinedDEM() {
    combinedDEMVisible = !combinedDEMVisible;
    if (combinedDEMVisible) {
        mapCombined.addLayer(combinedDEMLayer);
    } else {
        mapCombined.removeLayer(combinedDEMLayer);
    }
}

// ==================== مفتاح الخريطة ====================
function addLegend(map) {
    const legend = L.control({position: 'bottomright'});

    legend.onAdd = function() {
        const div = L.DomUtil.create('div', 'legend-control');
        div.style.background = 'white';
        div.style.padding = '10px';
        div.style.borderRadius = '5px';
        div.style.boxShadow = '0 0 15px rgba(0,0,0,0.2)';
        div.style.fontSize = '12px';
        div.style.lineHeight = '1.5';

        div.innerHTML = `
            <div style="margin-bottom: 5px; font-weight: bold;">مفتاح الخريطة</div>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 5px;">
                <div style="width: 20px; height: 3px; background: #00ccff;"></div>
                <span>نهر النيل</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 5px;">
                <div style="width: 20px; height: 2px; border: 2px solid #cc0000;"></div>
                <span>حدود السودان</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
                <div style="width: 20px; height: 20px; background: linear-gradient(to right, #0000ff, #ff0000);"></div>
                <span>نموذج الارتفاع</span>
            </div>
        `;

        return div;
    };

    legend.addTo(map);
}

// ==================== التحكم بالتبويبات ====================
function showTab(tabName) {
    // إخفاء جميع التبويبات
    const contents = document.querySelectorAll('.tab-content');
    contents.forEach(content => {
        content.classList.remove('active');
    });

    // إزالة الفئة النشطة من جميع الأزرار
    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => {
        btn.classList.remove('active');
    });

    // إظهار التبويب المختار
    document.getElementById(tabName).classList.add('active');

    // تفعيل الزر المناسب
    event.target.classList.add('active');
}

// ==================== التهيئة ====================
document.addEventListener('DOMContentLoaded', function() {
    // تأخير قليل للتأكد من تحميل DOM بالكامل
    setTimeout(() => {
        initMapVector();
        initMapRaster();
        initMapCombined();
    }, 100);
});

// ==================== معالجة تغيير حجم النافذة ====================
window.addEventListener('resize', function() {
    if (mapVector) mapVector.invalidateSize();
    if (mapRaster) mapRaster.invalidateSize();
    if (mapCombined) mapCombined.invalidateSize();
});
