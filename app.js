/* ==========================================================================
   CIVICFIX — CORE APPLICATION INTERACTION ENGINE
   ========================================================================== */

// Global State
const state = {
  currentTab: 'home',
  reportFlowStep: 1,
  selectedPhotoCategory: 'pothole',
  selectedPhotoUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80',
  aiDetectedCategory: 'pothole',
  aiConfidence: '96.4%',
  selectedPriority: 'Critical',
  reportAddress: '452 Elm Street, District 3, Metro City',
  reportNotes: '',
  mapFilter: 'all',
  myReportsFilter: 'all',
  
  // Initial Mock Database of Community Issues
  issues: [
    {
      id: '#CIV-8942-X9',
      category: 'pothole',
      categoryName: 'Deep Road Pothole',
      priority: 'Critical',
      statusStep: 3, // 1: Reported, 2: Acknowledged, 3: In Progress, 4: Resolved
      statusText: 'In Progress (Crew #12 Dispatched)',
      address: '452 Elm Street, District 3',
      lat: 40.7128,
      lng: -74.0060,
      photoUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80',
      reasoning: 'Deep asphalt displacement (~14cm) posing hazard to cyclists and vehicles.',
      upvotes: 24,
      userUpvoted: false,
      timestamp: '20m ago',
      dept: 'Dept of Public Works & Roads'
    },
    {
      id: '#CIV-7811-M3',
      category: 'water',
      categoryName: 'Gushing Main Water Leak',
      priority: 'Critical',
      statusStep: 2,
      statusText: 'Acknowledged by Municipal Engineer',
      address: '891 Pine Ave, District 2',
      lat: 40.7180,
      lng: -74.0010,
      photoUrl: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=600&q=80',
      reasoning: 'High-pressure main line fracture creating standing street water.',
      upvotes: 41,
      userUpvoted: true,
      timestamp: '1h ago',
      dept: 'Water Supply Authority'
    },
    {
      id: '#CIV-6204-B8',
      category: 'garbage',
      categoryName: 'Overflowing Waste Bin',
      priority: 'Medium',
      statusStep: 4,
      statusText: 'Resolved & Sanitized',
      address: '120 Market Square',
      lat: 40.7100,
      lng: -74.0120,
      photoUrl: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=600&q=80',
      reasoning: 'Commercial container overflow spilling onto public walkway.',
      upvotes: 8,
      userUpvoted: false,
      timestamp: '3h ago',
      dept: 'Sanitation Dept'
    },
    {
      id: '#CIV-5190-L2',
      category: 'streetlight',
      categoryName: 'Broken Streetlight Pole',
      priority: 'High',
      statusStep: 1,
      statusText: 'Reported & Queued for Audit',
      address: '74 Oak Street & 5th Corner',
      lat: 40.7210,
      lng: -74.0080,
      photoUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=600&q=80',
      reasoning: 'Zero lumen output in high pedestrian evening corridor.',
      upvotes: 15,
      userUpvoted: false,
      timestamp: '4h ago',
      dept: 'Electrical Grid Division'
    }
  ],

  // Sample Photos Mapping
  samplePhotos: {
    pothole: {
      url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80',
      category: 'Pothole (Road Surface Hazard)',
      catKey: 'pothole',
      priority: 'Critical',
      conf: '96.4%',
      reasoning: 'Deep asphalt displacement (~14cm) with exposed subsurface aggregate. High risk of vehicle tire blowout and cyclist injury.'
    },
    garbage: {
      url: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=600&q=80',
      category: 'Overflowing Sanitation Bin',
      catKey: 'garbage',
      priority: 'Medium',
      conf: '94.1%',
      reasoning: 'Uncollected refuse spilling onto pedestrian right-of-way. Poses sanitation and pest vector risk.'
    },
    water: {
      url: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=600&q=80',
      category: 'Pressurized Pipe Water Leak',
      catKey: 'water',
      priority: 'Critical',
      conf: '98.2%',
      reasoning: 'Sub-surface water pipe rupture discharging active flow. Potentially undermines asphalt foundation.'
    },
    streetlight: {
      url: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=600&q=80',
      category: 'Damaged Streetlight fixture',
      catKey: 'streetlight',
      priority: 'High',
      conf: '91.8%',
      reasoning: 'Physical damage to light housing resulting in zero illumination across crosswalk zone.'
    }
  }
};

// Maps Leaflet Instances
let leafletMainMap = null;
let leafletPickerMap = null;
let mapMarkersList = [];

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  initializeClock();
  initializeIcons();
  setupFrameToggle();
  renderActivityFeed();
  renderMyReports();
  setupDecisionsModal();
});

function initializeIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function initializeClock() {
  const clockEl = document.getElementById('liveClock');
  function updateTime() {
    const now = new Date();
    const hrs = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');
    if (clockEl) clockEl.textContent = `${hrs}:${mins}`;
  }
  updateTime();
  setInterval(updateTime, 10000);
}

// Phone Frame vs Desktop Full View Toggle
function setupFrameToggle() {
  const toggleBtn = document.getElementById('toggleFrameBtn');
  const viewport = document.getElementById('appViewport');
  
  if (toggleBtn && viewport) {
    toggleBtn.addEventListener('click', () => {
      if (viewport.classList.contains('frame-mode')) {
        viewport.classList.remove('frame-mode');
        viewport.classList.add('full-mode');
        toggleBtn.querySelector('.btn-label').textContent = 'Phone Frame View';
      } else {
        viewport.classList.remove('full-mode');
        viewport.classList.add('frame-mode');
        toggleBtn.querySelector('.btn-label').textContent = 'Expanded View';
      }
      setTimeout(() => {
        if (leafletMainMap) leafletMainMap.invalidateSize();
      }, 300);
    });
  }
}

// Screen Tab Navigation Router
function switchTab(tabId) {
  state.currentTab = tabId;

  // Update Bottom Nav Active States
  document.querySelectorAll('.app-bottom-nav .nav-item').forEach(item => {
    if (item.getAttribute('data-tab') === tabId) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  // Switch Active Screen Container
  document.querySelectorAll('.screen-tab').forEach(screen => {
    screen.classList.remove('active');
  });

  const activeScreen = document.getElementById(`tab-${tabId}`);
  if (activeScreen) {
    activeScreen.classList.add('active');
  }

  // Trigger Map lazy init if map tab entered
  if (tabId === 'map') {
    setTimeout(initMainCommunityMap, 150);
  }

  initializeIcons();
}

/* ==========================================================================
   LIVE ACTIVITY FEED & STATS
   ========================================================================== */

function renderActivityFeed() {
  const feedEl = document.getElementById('activityFeed');
  if (!feedEl) return;

  const activities = [
    { title: 'Water Leak on Pine Ave', desc: 'Work Order #402 assigned to Crew #4', time: '10m ago', icon: 'droplet' },
    { title: 'Streetlight on Oak St', desc: 'Inspection complete. Replacement scheduled', time: '45m ago', icon: 'sun' },
    { title: 'Deep Pothole on Elm St', desc: 'AI auto-flagged Critical priority', time: '2h ago', icon: 'alert-triangle' },
    { title: 'Market Sq Refuse Bin', desc: 'Resolved & cleaned by Sanitation', time: '3h ago', icon: 'check-circle' }
  ];

  feedEl.innerHTML = activities.map(act => `
    <div class="activity-item">
      <div class="act-icon"><i data-lucide="${act.icon}"></i></div>
      <div class="act-details">
        <div class="act-title">
          <span>${act.title}</span>
          <span class="act-time">${act.time}</span>
        </div>
        <div class="act-desc">${act.desc}</div>
      </div>
    </div>
  `).join('');

  initializeIcons();
}

/* ==========================================================================
   REPORT FLOW & THE SIGNATURE AI SCANNER
   ========================================================================== */

function selectSamplePhoto(cardEl, categoryKey) {
  document.querySelectorAll('.sample-photo-card').forEach(card => card.classList.remove('selected'));
  cardEl.classList.add('selected');

  state.selectedPhotoCategory = categoryKey;
  const photoData = state.samplePhotos[categoryKey];
  if (photoData) {
    state.selectedPhotoUrl = photoData.url;
    state.aiDetectedCategory = photoData.catKey;
    state.aiConfidence = photoData.conf;
    state.selectedPriority = photoData.priority;
  }
}

function handleCustomPhotoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    state.selectedPhotoUrl = e.target.result;
    state.aiDetectedCategory = 'pothole';
    state.aiConfidence = '92.8%';
    state.selectedPriority = 'High';
    
    // Highlight dropzone
    const dropzone = document.getElementById('uploadDropzone');
    dropzone.style.borderColor = '#0EA5E9';
    dropzone.querySelector('span').textContent = `Uploaded: ${file.name}`;
  };
  reader.readAsDataURL(file);
}

function goToReportStage(stageNum) {
  state.reportFlowStep = stageNum;

  // Update Stepper Header
  for (let i = 1; i <= 4; i++) {
    const indicator = document.getElementById(`stepIndicator${i}`);
    if (indicator) {
      if (i <= stageNum) indicator.classList.add('active');
      else indicator.classList.remove('active');
    }
  }

  for (let l = 1; l <= 3; l++) {
    const line = document.getElementById(`line${l}`);
    if (line) {
      if (l < stageNum) line.classList.add('active');
      else line.classList.remove('active');
    }
  }

  // Switch Stage View
  document.querySelectorAll('.report-stage').forEach(stage => stage.classList.remove('active'));
  const targetStage = document.getElementById(`reportStage${stageNum}`);
  if (targetStage) targetStage.classList.add('active');

  if (stageNum === 3) {
    setTimeout(initPickerMap, 150);
  }

  initializeIcons();
}

// Start Signature AI Computer Vision Scan Simulation
function startAIScanStage() {
  goToReportStage(2);

  const imagePreview = document.getElementById('scannedImagePreview');
  const scanLine = document.getElementById('scanLine');
  const hudLogText = document.getElementById('hudLogText');
  const boundingBox = document.getElementById('aiBoundingBox');
  const analysisResults = document.getElementById('aiAnalysisResults');

  imagePreview.src = state.selectedPhotoUrl;
  
  // Reset animations
  scanLine.style.display = 'block';
  boundingBox.classList.remove('revealed');
  analysisResults.classList.add('hidden');

  // Synthetic Processing Ticks
  const logs = [
    '[SYS] Initializing Vision Transformer...',
    '[SCAN] Segmenting roadway surface geometry...',
    '[MATCH] Comparing municipal hazard database...',
    '[CALC] Priority Rating: HIGH URGENCY...'
  ];

  let tick = 0;
  const interval = setInterval(() => {
    if (tick < logs.length) {
      hudLogText.textContent = logs[tick];
      tick++;
    } else {
      clearInterval(interval);
      finishAIScanAnimation();
    }
  }, 450);
}

function finishAIScanAnimation() {
  const scanLine = document.getElementById('scanLine');
  const hudLogText = document.getElementById('hudLogText');
  const boundingBox = document.getElementById('aiBoundingBox');
  const analysisResults = document.getElementById('aiAnalysisResults');
  const tagLabel = document.getElementById('aiTagLabel');
  const reasoningText = document.getElementById('aiReasoningText');

  scanLine.style.display = 'none';
  hudLogText.textContent = '[COMPLETE] Match Confirmed. Vector Tagged.';

  // Reveal Stenciled Tag
  const data = state.samplePhotos[state.selectedPhotoCategory] || state.samplePhotos.pothole;
  
  tagLabel.querySelector('.tag-title').textContent = `${state.aiDetectedCategory.toUpperCase()} DETECTED`;
  document.getElementById('aiTagConf').textContent = `${state.aiConfidence} CONFIDENCE`;
  boundingBox.classList.add('revealed');

  reasoningText.textContent = data.reasoning;

  // Select corresponding category & priority chips
  updateChipSelections();

  analysisResults.classList.remove('hidden');
  initializeIcons();
}

function updateChipSelections() {
  // Category Chips
  document.querySelectorAll('#categoryChips .chip').forEach(chip => {
    if (chip.getAttribute('data-cat') === state.aiDetectedCategory) {
      chip.classList.add('active');
    } else {
      chip.classList.remove('active');
    }
  });

  // Priority Chips
  document.querySelectorAll('#priorityChips .priority-chip').forEach(chip => {
    if (chip.getAttribute('data-prio') === state.selectedPriority) {
      chip.classList.add('active');
    } else {
      chip.classList.remove('active');
    }
  });
}

function selectCategoryChip(chipEl) {
  document.querySelectorAll('#categoryChips .chip').forEach(c => c.classList.remove('active'));
  chipEl.classList.add('active');
  state.aiDetectedCategory = chipEl.getAttribute('data-cat');
  
  // Update stenciled tag
  const tagTitle = document.querySelector('#aiTagLabel .tag-title');
  if (tagTitle) tagTitle.textContent = `${state.aiDetectedCategory.toUpperCase()} DETECTED`;
}

function selectPriorityChip(chipEl) {
  document.querySelectorAll('#priorityChips .priority-chip').forEach(c => c.classList.remove('active'));
  chipEl.classList.add('active');
  state.selectedPriority = chipEl.getAttribute('data-prio');
}

// Mini Location Picker Map (Stage 3)
function initPickerMap() {
  const container = document.getElementById('pickerMapContainer');
  if (!container) return;

  if (leafletPickerMap) {
    leafletPickerMap.invalidateSize();
    return;
  }

  leafletPickerMap = L.map('pickerMapContainer', {
    center: [40.7128, -74.0060],
    zoom: 15,
    zoomControl: false
  });

  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap &copy; CARTO'
  }).addTo(leafletPickerMap);

  const pinMarker = L.marker([40.7128, -74.0060], { draggable: true }).addTo(leafletPickerMap);
  
  pinMarker.on('dragend', function(e) {
    const latlng = e.target.getLatLng();
    document.getElementById('reportAddressInput').value = `${latlng.lat.toFixed(4)}, ${latlng.lng.toFixed(4)} (District 3)`;
  });
}

function detectGPSLocation() {
  const input = document.getElementById('reportAddressInput');
  input.value = '452 Elm Street, District 3 (GPS Signal Acquired)';
}

// Submit Report & Generate Receipt (Stage 4)
function submitReportFlow() {
  const addressInput = document.getElementById('reportAddressInput');
  const notesInput = document.getElementById('reportNotesInput');

  state.reportAddress = addressInput ? addressInput.value : '452 Elm Street, District 3';
  state.reportNotes = notesInput ? notesInput.value : '';

  // Generate Unique Ticket ID in IBM Plex Mono format
  const randNum = Math.floor(1000 + Math.random() * 9000);
  const randChar = String.fromCharCode(65 + Math.floor(Math.random() * 26));
  const newTicketId = `#CIV-${randNum}-${randChar}9`;

  // Create new report object and append to state database
  const categoryNames = {
    pothole: 'Road Pothole Hazard',
    garbage: 'Overflowing Sanitation Bin',
    water: 'Water Pipeline Fracture',
    streetlight: 'Broken Streetlight Pole',
    sidewalk: 'Damaged Sidewalk Pavement'
  };

  const newIssue = {
    id: newTicketId,
    category: state.aiDetectedCategory,
    categoryName: categoryNames[state.aiDetectedCategory] || 'Municipal Hazard',
    priority: state.selectedPriority,
    statusStep: 1, // 1: Reported
    statusText: 'Reported & Queued for City Crew',
    address: state.reportAddress,
    lat: 40.7150,
    lng: -74.0050,
    photoUrl: state.selectedPhotoUrl,
    reasoning: state.reportNotes || 'Logged via CivicFix Mobile App.',
    upvotes: 1,
    userUpvoted: true,
    timestamp: 'Just now',
    dept: 'Dept of Infrastructure'
  };

  state.issues.unshift(newIssue);

  // Update Receipt Display Fields
  document.getElementById('confirmedTicketId').textContent = newTicketId;
  document.getElementById('receiptCategory').textContent = newIssue.categoryName;
  
  const prioBadge = document.getElementById('receiptPriority');
  prioBadge.textContent = state.selectedPriority;
  prioBadge.className = `val badge-prio prio-${state.selectedPriority.toLowerCase()}`;
  
  document.getElementById('receiptLocation').textContent = state.reportAddress;

  // Refresh lists & counters
  renderMyReports();
  if (leafletMainMap) renderMapMarkers();

  const activeBadge = document.getElementById('mySubmissionsBadge');
  if (activeBadge) activeBadge.textContent = `${state.issues.length} Total`;

  const navBadge = document.getElementById('navBadgeCount');
  if (navBadge) navBadge.textContent = state.issues.length;

  goToReportStage(4);
}

function copyTicketID() {
  const ticketId = document.getElementById('confirmedTicketId').textContent;
  navigator.clipboard.writeText(ticketId);
  alert(`Ticket ID ${ticketId} copied to clipboard!`);
}

function resetReportFlow() {
  goToReportStage(1);
}


/* ==========================================================================
   TAB 3: COMMUNITY INTERACTIVE MAP
   ========================================================================== */

function initMainCommunityMap() {
  const container = document.getElementById('mainMapCanvas');
  if (!container) return;

  if (leafletMainMap) {
    leafletMainMap.invalidateSize();
    return;
  }

  leafletMainMap = L.map('mainMapCanvas', {
    center: [40.7148, -74.0060],
    zoom: 14,
    zoomControl: true
  });

  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap &copy; CARTO'
  }).addTo(leafletMainMap);

  renderMapMarkers();
  renderMapBottomSheetList();
}

function renderMapMarkers() {
  if (!leafletMainMap) return;

  // Clear existing markers
  mapMarkersList.forEach(m => leafletMainMap.removeLayer(m));
  mapMarkersList = [];

  const iconsMap = {
    pothole: 'alert-triangle',
    garbage: 'trash-2',
    water: 'droplet',
    streetlight: 'sun',
    sidewalk: 'footprints'
  };

  const filtered = state.issues.filter(issue => {
    if (state.mapFilter === 'all') return true;
    return issue.priority === state.mapFilter;
  });

  filtered.forEach(issue => {
    const iconName = iconsMap[issue.category] || 'map-pin';
    const prioClass = issue.priority.toLowerCase();

    const customIcon = L.divIcon({
      className: 'custom-leaflet-pin-wrapper',
      html: `
        <div class="custom-map-pin ${prioClass}">
          <i data-lucide="${iconName}"></i>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    const marker = L.marker([issue.lat, issue.lng], { icon: customIcon }).addTo(leafletMainMap);
    
    marker.on('click', () => {
      openIssueDetailModal(issue.id);
    });

    mapMarkersList.push(marker);
  });

  initializeIcons();
}

function setMapFilter(chipBtn, filterValue) {
  document.querySelectorAll('.map-filters-scroll .filter-chip').forEach(c => c.classList.remove('active'));
  chipBtn.classList.add('active');
  state.mapFilter = filterValue;
  renderMapMarkers();
  renderMapBottomSheetList();
}

function filterMapPins() {
  const query = document.getElementById('mapSearchInput').value.toLowerCase();
  renderMapBottomSheetList(query);
}

function renderMapBottomSheetList(searchQuery = '') {
  const listContainer = document.getElementById('mapIssuesList');
  const titleText = document.getElementById('sheetTitleText');
  if (!listContainer) return;

  const filtered = state.issues.filter(issue => {
    const matchFilter = state.mapFilter === 'all' || issue.priority === state.mapFilter;
    const matchQuery = !searchQuery || 
      issue.categoryName.toLowerCase().includes(searchQuery) ||
      issue.address.toLowerCase().includes(searchQuery) ||
      issue.id.toLowerCase().includes(searchQuery);
    return matchFilter && matchQuery;
  });

  if (titleText) titleText.textContent = `Nearby Community Reports (${filtered.length})`;

  listContainer.innerHTML = filtered.map(issue => `
    <div class="map-issue-card" onclick="openIssueDetailModal('${issue.id}')">
      <div class="issue-thumb">
        <img src="${issue.photoUrl}" alt="${issue.categoryName}">
      </div>
      <div class="issue-info">
        <div class="issue-title-row">
          <h4>${issue.categoryName}</h4>
          <span class="prio-badge ${issue.priority.toLowerCase()}">${issue.priority}</span>
        </div>
        <div class="issue-loc">${issue.address}</div>
        <div class="issue-footer">
          <span class="mono-ticket-id" style="font-size: 0.68rem;">${issue.id}</span>
          <span class="upvote-pill"><i data-lucide="thumbs-up"></i> ${issue.upvotes}</span>
        </div>
      </div>
    </div>
  `).join('');

  initializeIcons();
}

function toggleMapBottomSheet() {
  const sheet = document.getElementById('mapBottomSheet');
  if (sheet) {
    if (sheet.style.maxHeight === '60px') {
      sheet.style.maxHeight = '260px';
    } else {
      sheet.style.maxHeight = '60px';
    }
  }
}


/* ==========================================================================
   TAB 4: MY REPORTS & 4-STEP STATUS STEPPER
   ========================================================================== */

function renderMyReports() {
  const container = document.getElementById('myReportsList');
  if (!container) return;

  const filtered = state.issues.filter(issue => {
    if (state.myReportsFilter === 'all') return true;
    if (state.myReportsFilter === 'active') return issue.statusStep < 4;
    if (state.myReportsFilter === 'resolved') return issue.statusStep === 4;
    return true;
  });

  container.innerHTML = filtered.map(issue => {
    // Stepper node states
    const step1Class = issue.statusStep >= 1 ? (issue.statusStep === 1 ? 'active' : 'completed') : '';
    const step2Class = issue.statusStep >= 2 ? (issue.statusStep === 2 ? 'active' : 'completed') : '';
    const step3Class = issue.statusStep >= 3 ? (issue.statusStep === 3 ? 'active' : 'completed') : '';
    const step4Class = issue.statusStep >= 4 ? (issue.statusStep === 4 ? 'active' : 'completed') : '';

    const fillWidths = { 1: '0%', 2: '33%', 3: '66%', 4: '100%' };
    const lineFillWidth = fillWidths[issue.statusStep] || '0%';

    return `
      <div class="my-report-card">
        <div class="report-card-top" onclick="openIssueDetailModal('${issue.id}')">
          <div class="card-img-wrap">
            <img src="${issue.photoUrl}" alt="${issue.categoryName}">
          </div>
          <div class="card-main-info">
            <div class="card-id-row">
              <span class="mono-ticket-id" style="font-size: 0.72rem;">${issue.id}</span>
              <span class="prio-badge ${issue.priority.toLowerCase()}">${issue.priority}</span>
            </div>
            <h4>${issue.categoryName}</h4>
            <p>${issue.address}</p>
          </div>
        </div>

        <!-- 4-STEP STATUS STEPPER -->
        <div class="status-stepper-track">
          <div class="stepper-line">
            <div class="stepper-line-fill" style="width: ${lineFillWidth};"></div>
          </div>

          <div class="stepper-node ${step1Class}">
            <div class="node-dot"><i data-lucide="check"></i></div>
            <span class="node-lbl">Reported</span>
          </div>
          <div class="stepper-node ${step2Class}">
            <div class="node-dot"><i data-lucide="check"></i></div>
            <span class="node-lbl">Ack'd</span>
          </div>
          <div class="stepper-node ${step3Class}">
            <div class="node-dot"><i data-lucide="check"></i></div>
            <span class="node-lbl">In Progress</span>
          </div>
          <div class="stepper-node ${step4Class}">
            <div class="node-dot"><i data-lucide="check"></i></div>
            <span class="node-lbl">Resolved</span>
          </div>
        </div>

        <div class="stepper-status-note">
          <span>Status: <strong>${issue.statusText}</strong></span>
          <span style="color: var(--text-muted);">${issue.timestamp}</span>
        </div>
      </div>
    `;
  }).join('');

  initializeIcons();
}

function filterMyReports(filterType, btnEl) {
  document.querySelectorAll('.reports-filter-tabs .tab-filter-btn').forEach(b => b.classList.remove('active'));
  btnEl.classList.add('active');
  state.myReportsFilter = filterType;
  renderMyReports();
}


/* ==========================================================================
   ISSUE DETAIL MODAL & UPVOTE FREQUENCY SIGNAL
   ========================================================================== */

function openIssueDetailModal(issueId) {
  const modal = document.getElementById('issueDetailModal');
  const issue = state.issues.find(i => i.id === issueId);
  if (!modal || !issue) return;

  document.getElementById('modalCategoryBadge').textContent = issue.categoryName;
  document.getElementById('modalTicketId').textContent = issue.id;

  const modalBody = document.getElementById('modalBodyContent');
  
  modalBody.innerHTML = `
    <div style="border-radius: 14px; overflow: hidden; height: 180px; position: relative; margin-bottom: 14px;">
      <img src="${issue.photoUrl}" style="width: 100%; height: 100%; object-fit: cover;">
      <div style="position: absolute; top: 10px; right: 10px; background: rgba(0,0,0,0.75); font-family: 'IBM Plex Mono', monospace; font-size: 0.68rem; color: #0EA5E9; padding: 4px 8px; border-radius: 4px;">
        AI VERIFIED HAZARD
      </div>
    </div>

    <div style="margin-bottom: 12px;">
      <h3 style="font-size: 1.1rem; margin-bottom: 4px;">${issue.categoryName}</h3>
      <p style="font-size: 0.8rem; color: var(--text-muted);">${issue.address} • ${issue.dept}</p>
    </div>

    <div class="ai-reasoning" style="margin-bottom: 14px;">
      <div class="reasoning-header">
        <i data-lucide="brain"></i>
        <span>AI Diagnostic Readout</span>
      </div>
      <p style="font-size: 0.78rem;">${issue.reasoning}</p>
    </div>

    <!-- Frequency Signal Upvote Section -->
    <div style="background: rgba(14, 165, 233, 0.1); border: 1px solid rgba(14, 165, 233, 0.25); border-radius: 12px; padding: 12px; display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
      <div>
        <span style="font-size: 0.82rem; font-weight: 700; color: #FFF; display: block;">Affected by this issue?</span>
        <span style="font-size: 0.72rem; color: var(--text-muted);">Signal frequency to boost city priority</span>
      </div>
      <button class="btn-primary" style="padding: 8px 14px; font-size: 0.8rem;" onclick="toggleUpvote('${issue.id}')">
        <i data-lucide="thumbs-up"></i> <span id="upvoteBtnText">${issue.userUpvoted ? 'Upvoted' : 'I Have This Too'}</span> (<span id="modalUpvoteCount">${issue.upvotes}</span>)
      </button>
    </div>

    <div style="border-top: 1px solid var(--border-slate); padding-top: 12px;">
      <h4 style="font-size: 0.85rem; margin-bottom: 8px; color: var(--text-sub);">Municipal Work Log</h4>
      <div style="font-size: 0.76rem; color: var(--text-muted); display: flex; flex-direction: column; gap: 6px;">
        <div style="background: rgba(255,255,255,0.03); padding: 8px; border-radius: 6px;">
          <strong style="color: var(--text-main);">Dispatch Update:</strong> ${issue.statusText}
        </div>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
  initializeIcons();
}

function closeIssueDetailModal() {
  const modal = document.getElementById('issueDetailModal');
  if (modal) modal.classList.add('hidden');
}

function toggleUpvote(issueId) {
  const issue = state.issues.find(i => i.id === issueId);
  if (!issue) return;

  if (issue.userUpvoted) {
    issue.upvotes--;
    issue.userUpvoted = false;
  } else {
    issue.upvotes++;
    issue.userUpvoted = true;
  }

  const countEl = document.getElementById('modalUpvoteCount');
  const btnText = document.getElementById('upvoteBtnText');
  if (countEl) countEl.textContent = issue.upvotes;
  if (btnText) btnText.textContent = issue.userUpvoted ? 'Upvoted' : 'I Have This Too';

  renderMapBottomSheetList();
}


/* ==========================================================================
   DECISIONS MODAL HANDLER
   ========================================================================== */

function setupDecisionsModal() {
  const openBtn = document.getElementById('openDecisionsBtn');
  const modal = document.getElementById('decisionsModal');

  if (openBtn && modal) {
    openBtn.addEventListener('click', () => {
      modal.classList.remove('hidden');
      initializeIcons();
    });
  }
}

function closeDecisionsModal() {
  const modal = document.getElementById('decisionsModal');
  if (modal) modal.classList.add('hidden');
}

function selectDecisionOption(cardEl, optionNum) {
  document.querySelectorAll('.options-list .option-card').forEach(c => {
    c.style.borderColor = 'var(--border-slate)';
    c.style.background = 'var(--bg-card-solid)';
  });

  cardEl.style.borderColor = '#F97316';
  cardEl.style.background = 'rgba(249, 115, 22, 0.15)';

  const feedback = document.getElementById('decisionFeedback');
  const feedbackText = document.getElementById('feedbackText');
  if (feedback && feedbackText) {
    feedbackText.textContent = `Option ${optionNum} Selected! We will proceed with this feature implementation.`;
    feedback.classList.remove('hidden');
  }
}
