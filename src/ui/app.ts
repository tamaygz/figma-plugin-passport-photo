import { DEFAULT_SHEET, INVALID_BANNER_TEXT, type SheetDefaults } from './constants.js';
import { createSheetCard, getCardConfig, syncCardVisibility } from './sheet-card.js';

interface SelectionStatus {
  type: string;
  isValid: boolean;
  mode: string;
  name: string;
}

const state = {
  cardCounter: 0,
  isSelectionValid: false,
};

const selectionBanner  = document.getElementById('selection-banner') as HTMLElement;
const bannerText       = document.getElementById('banner-text') as HTMLElement;
const bannerIcon       = selectionBanner.querySelector('.banner-icon') as HTMLElement;
const sheetsContainer  = document.getElementById('sheets-container') as HTMLElement;
const createButton     = document.getElementById('create') as HTMLButtonElement;
const addSheetButton   = document.getElementById('add-sheet-btn') as HTMLButtonElement;
const cancelButton     = document.getElementById('cancel') as HTMLButtonElement;

function updateGenerateButton(): void {
  const cardsCount = sheetsContainer.querySelectorAll('.sheet-card').length;

  if (cardsCount === 0) {
    createButton.disabled = true;
    createButton.textContent = 'Generate Sheets';
    return;
  }

  createButton.textContent = `Generate ${cardsCount} Sheet${cardsCount === 1 ? '' : 's'}`;
  createButton.disabled = !state.isSelectionValid;
}

function updateSheetNumbers(): void {
  const cards = sheetsContainer.querySelectorAll('.sheet-card');
  cards.forEach((card, index) => {
    (card.querySelector('.sheet-number') as HTMLElement).textContent = `Sheet #${index + 1}`;
  });
  updateGenerateButton();
}

function addSheet(initial: Partial<SheetDefaults> = DEFAULT_SHEET): void {
  state.cardCounter += 1;
  const card = createSheetCard(state.cardCounter, initial);
  sheetsContainer.appendChild(card);
  syncCardVisibility(card);
  updateSheetNumbers();

  const scrollContainer = document.querySelector('.scroll-container') as HTMLElement;
  scrollContainer.scrollTop = scrollContainer.scrollHeight;
}

function removeSheet(card: HTMLElement): void {
  card.remove();
  updateSheetNumbers();
}

function applySelectionStatus({ isValid, mode, name }: SelectionStatus): void {
  state.isSelectionValid = isValid;

  if (isValid) {
    selectionBanner.className = 'banner valid';
    bannerIcon.textContent    = '✅';
    bannerText.textContent    = mode === 'template'
      ? 'Ready: Using photo inside Biometric Template.'
      : `Selected: "${name}"`;
  } else {
    selectionBanner.className = 'banner invalid';
    bannerIcon.textContent    = 'ℹ️';
    bannerText.textContent    = INVALID_BANNER_TEXT;
  }

  updateGenerateButton();
}

function buildConfigs() {
  return Array.from(sheetsContainer.querySelectorAll('.sheet-card')).map(
    (card) => getCardConfig(card as HTMLElement)
  );
}

window.onmessage = (event: MessageEvent) => {
  const message = (event.data as { pluginMessage?: SelectionStatus }).pluginMessage;
  if (!message) return;

  if (message.type === 'selection-change') {
    applySelectionStatus(message);
  }
};

sheetsContainer.addEventListener('click', (event: Event) => {
  const target = event.target as HTMLElement;
  const removeButton = target.closest('[data-action="remove-sheet"]');
  if (!removeButton) return;

  const card = removeButton.closest('.sheet-card') as HTMLElement | null;
  if (card) removeSheet(card);
});

sheetsContainer.addEventListener('change', (event: Event) => {
  const target = event.target as HTMLElement;
  const card = target.closest('.sheet-card') as HTMLElement | null;
  if (!card) return;

  if (
    target.classList.contains('preset-select') ||
    target.classList.contains('qty-type-select')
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

// Pre-populate three default sheet configurations on load.
// These cover a broad range of common international formats (EU/Schengen, large, small).
addSheet({ preset: 'spain_26', paper: 'a5', qtyType: 'max', qtyVal: 6 });
addSheet({ preset: 'turkey',   paper: 'a5', qtyType: 'max', qtyVal: 6 });
addSheet({ preset: 'germany',  paper: 'a5', qtyType: 'max', qtyVal: 6 });

// Signal code.ts that the UI is ready so it can bootstrap the workspace.
parent.postMessage({ pluginMessage: { type: 'ui-ready' } }, '*');
