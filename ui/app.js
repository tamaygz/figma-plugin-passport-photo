import { DEFAULT_SHEET } from './constants.js';
import { createSheetCard, getCardConfig, syncCardVisibility } from './sheet-card.js';

const state = {
  cardCounter: 0,
  isSelectionValid: false,
};

const selectionBanner = document.getElementById('selection-banner');
const bannerText = document.getElementById('banner-text');
const bannerIcon = selectionBanner.querySelector('.banner-icon');
const sheetsContainer = document.getElementById('sheets-container');
const createButton = document.getElementById('create');
const addSheetButton = document.getElementById('add-sheet-btn');
const cancelButton = document.getElementById('cancel');

function updateGenerateButton() {
  const cardsCount = sheetsContainer.querySelectorAll('.sheet-card').length;

  if (cardsCount === 0) {
    createButton.disabled = true;
    createButton.textContent = 'Generate Sheets';
    return;
  }

  createButton.textContent = `Generate ${cardsCount} Sheet${cardsCount === 1 ? '' : 's'}`;
  createButton.disabled = !state.isSelectionValid;
}

function updateSheetNumbers() {
  const cards = sheetsContainer.querySelectorAll('.sheet-card');
  cards.forEach((card, index) => {
    card.querySelector('.sheet-number').textContent = `Sheet #${index + 1}`;
  });
  updateGenerateButton();
}

function addSheet(initial = DEFAULT_SHEET) {
  state.cardCounter += 1;
  const card = createSheetCard(state.cardCounter, initial);
  sheetsContainer.appendChild(card);
  syncCardVisibility(card);
  updateSheetNumbers();

  const scrollContainer = document.querySelector('.scroll-container');
  scrollContainer.scrollTop = scrollContainer.scrollHeight;
}

function removeSheet(card) {
  card.remove();
  updateSheetNumbers();
}

function applySelectionStatus({ isValid, mode, name }) {
  state.isSelectionValid = isValid;

  if (isValid) {
    selectionBanner.className = 'banner valid';
    bannerIcon.textContent = '✅';
    bannerText.textContent = mode === 'template' ? 'Ready: Using photo inside Biometric Template.' : `Selected: "${name}"`;
  } else {
    selectionBanner.className = 'banner invalid';
    bannerIcon.textContent = 'ℹ️';
    bannerText.textContent = 'Place photo inside the Biometric Photo Template on canvas.';
  }

  updateGenerateButton();
}

function buildConfigs() {
  return Array.from(sheetsContainer.querySelectorAll('.sheet-card')).map(getCardConfig);
}

window.onmessage = (event) => {
  const message = event.data.pluginMessage;
  if (!message) return;

  if (message.type === 'selection-change') {
    applySelectionStatus(message);
  }
};

sheetsContainer.addEventListener('click', (event) => {
  const removeButton = event.target.closest('[data-action="remove-sheet"]');
  if (!removeButton) return;

  const card = removeButton.closest('.sheet-card');
  if (card) {
    removeSheet(card);
  }
});

sheetsContainer.addEventListener('change', (event) => {
  const card = event.target.closest('.sheet-card');
  if (!card) return;

  if (
    event.target.classList.contains('preset-select') ||
    event.target.classList.contains('qty-type-select')
  ) {
    syncCardVisibility(card);
  }
});

addSheetButton.onclick = () => addSheet();

createButton.onclick = () => {
  const configs = buildConfigs();
  parent.postMessage({ pluginMessage: { type: 'create-sheets', configs } }, '*');
};

cancelButton.onclick = () => {
  parent.postMessage({ pluginMessage: { type: 'cancel' } }, '*');
};

addSheet({ preset: 'spain_26', paper: 'a5', qtyType: 'max', qtyVal: 6 });
addSheet({ preset: 'turkey', paper: 'a5', qtyType: 'max', qtyVal: 6 });
addSheet({ preset: 'germany', paper: 'a5', qtyType: 'max', qtyVal: 6 });

parent.postMessage({ pluginMessage: { type: 'ui-ready' } }, '*');
