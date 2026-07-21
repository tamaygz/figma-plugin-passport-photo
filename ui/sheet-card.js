import { PAPERS, PRESETS, DEFAULT_SHEET } from './constants.js';

function optionsFromMap(map, selectedValue) {
  return Object.entries(map)
    .map(([key, value]) => `<option value="${key}" ${selectedValue === key ? 'selected' : ''}>${value.label}</option>`)
    .join('');
}

export function createSheetCard(id, initial = {}) {
  const config = { ...DEFAULT_SHEET, ...initial };
  const customWidth = config.customWidthMm ?? config.photoWidthMm ?? 35;
  const customHeight = config.customHeightMm ?? config.photoHeightMm ?? 45;
  const card = document.createElement('div');
  card.className = 'sheet-card';
  card.dataset.sheetId = String(id);

  card.innerHTML = `
    <div class="card-header">
      <span class="sheet-number">Sheet #${id}</span>
      <button class="remove-btn" type="button" data-action="remove-sheet" aria-label="Remove sheet">&times;</button>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>Preset Format</label>
        <select class="preset-select" data-field="preset">
          ${optionsFromMap(PRESETS, config.preset)}
          <option value="custom" ${config.preset === 'custom' ? 'selected' : ''}>Custom Dimensions...</option>
        </select>
      </div>
    </div>

    <div class="form-row custom-dims-row" style="display: ${config.preset === 'custom' ? 'flex' : 'none'};">
      <div class="form-group half">
        <label>Width (mm)</label>
        <input type="number" class="custom-width" value="${customWidth}" min="10" max="200">
      </div>
      <div class="form-group half">
        <label>Height (mm)</label>
        <input type="number" class="custom-height" value="${customHeight}" min="10" max="200">
      </div>
    </div>

    <div class="form-row">
      <div class="form-group half">
        <label>Paper Size</label>
        <select class="paper-select" data-field="paper">
          ${Object.entries(PAPERS)
            .map(
              ([key, value]) =>
                `<option value="${key}" ${config.paper === key ? 'selected' : ''}>${value.label} (${value.width}x${value.height} mm)</option>`
            )
            .join('')}
        </select>
      </div>
      <div class="form-group half">
        <label>Quantity</label>
        <div class="qty-container">
          <select class="qty-type-select" data-field="qty-type">
            <option value="max" ${config.qtyType === 'max' ? 'selected' : ''}>Max Fill</option>
            <option value="limit" ${config.qtyType === 'limit' ? 'selected' : ''}>Limit to...</option>
          </select>
          <input type="number" class="qty-limit-input" value="${config.qtyVal}" min="1" max="100" style="display: ${config.qtyType === 'limit' ? 'block' : 'none'};">
        </div>
      </div>
    </div>
  `;

  return card;
}

export function syncCardVisibility(card) {
  const preset = card.querySelector('.preset-select').value;
  const qtyType = card.querySelector('.qty-type-select').value;

  card.querySelector('.custom-dims-row').style.display = preset === 'custom' ? 'flex' : 'none';
  card.querySelector('.qty-limit-input').style.display = qtyType === 'limit' ? 'block' : 'none';
}

export function getCardConfig(card) {
  const preset = card.querySelector('.preset-select').value;
  const paperKey = card.querySelector('.paper-select').value;
  const paperData = PAPERS[paperKey];

  let photoWidthMm = 35;
  let photoHeightMm = 45;
  let label = 'Passport Photo';

  if (preset === 'custom') {
    photoWidthMm = parseFloat(card.querySelector('.custom-width').value) || 35;
    photoHeightMm = parseFloat(card.querySelector('.custom-height').value) || 45;
    label = `Custom (${photoWidthMm}x${photoHeightMm}mm)`;
  } else {
    const presetData = PRESETS[preset];
    photoWidthMm = presetData.width;
    photoHeightMm = presetData.height;
    label = presetData.label;
  }

  const qtyType = card.querySelector('.qty-type-select').value;
  const maxPhotos = parseInt(card.querySelector('.qty-limit-input').value, 10) || 6;

  return {
    label,
    paperWidthMm: paperData.width,
    paperHeightMm: paperData.height,
    paperName: paperData.label,
    photoWidthMm,
    photoHeightMm,
    limitPhotos: qtyType === 'limit',
    maxPhotos,
  };
}
