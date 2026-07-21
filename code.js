// Show the UI with larger dimension for multi-sheet configuration
figma.showUI(__html__, { width: 440, height: 580, title: "Passport Photo Sheet Configurator" });

// Helper to find a photo inside the biometric template box
function findImageInTemplate() {
  const workspace = figma.currentPage.findOne(node => node.name === "Biometric Photo Workspace");
  if (!workspace) return null;

  const templateNode = workspace.findOne(node => node.name === "Biometric Photo Template");
  if (!templateNode) return null;

  // Check if "REPLACE ME WITH IMAGE" exists and has an image fill
  const placeholder = templateNode.findOne(node => node.name === "REPLACE ME WITH IMAGE");
  if (placeholder && placeholder.fills && Array.isArray(placeholder.fills)) {
    const hasImage = placeholder.fills.some(fill => fill.type === 'IMAGE');
    if (hasImage) return placeholder;
  }

  // Fallback: check if template itself has an image fill
  if (templateNode.fills && Array.isArray(templateNode.fills)) {
    const hasImage = templateNode.fills.some(fill => fill.type === 'IMAGE');
    if (hasImage) return templateNode;
  }

  // Fallback: Check children
  if ('children' in templateNode) {
    for (const child of templateNode.children) {
      if (child.fills && Array.isArray(child.fills) && child.fills.some(fill => fill.type === 'IMAGE')) {
        return child;
      }
    }
  }

  return null;
}

// Helper to create the biometric template frame and guideline overlays inside a Workspace Frame
async function createBiometricTemplate() {
  let workspace = figma.currentPage.findOne(node => node.name === "Biometric Photo Workspace");
  
  if (workspace) {
    figma.viewport.scrollAndZoomIntoView([workspace]);
    figma.notify("Found existing Biometric Photo Workspace!");
    return;
  }

  // Load fonts for text labels
  await figma.loadFontAsync({ family: "Inter", style: "Regular" });
  await figma.loadFontAsync({ family: "Inter", style: "Bold" });

  const DPI = 300;
  const MM_TO_INCH = 1 / 25.4;
  const mmToPx = (mm) => Math.round(mm * MM_TO_INCH * DPI);

  const w = mmToPx(35); // 413 px
  const h = mmToPx(45); // 531 px

  // Measurement constants (pre-defined so zone overlays can reuse them)
  const crownY = mmToPx(8);    //  94 px — crown / top of head
  const eyeY   = mmToPx(18.5); // 219 px — eye level
  const noseY  = mmToPx(28);   // 331 px — nose tip
  const chinY  = mmToPx(41);   // 484 px — chin level
  const headW  = mmToPx(24);   // 283 px — head width
  const headH  = mmToPx(33);   // 390 px — head height (crown → chin)

  // Zone layout constants
  const SHOULDER_ZONE_H = mmToPx(15); // 177 px — 15 mm shoulder/neck extension
  const LEGEND_PANEL_H  = 108;        // fixed height for zone legend panel

  // 1. Create workspace container frame (dark theme card background)
  workspace = figma.createFrame();
  workspace.name = "Biometric Photo Workspace";
  // Height: top-pad + template + gap + shoulder zone + gap + legend + gap + instructions + bottom-pad
  workspace.resize(w + 48, 24 + h + 2 + SHOULDER_ZONE_H + 8 + LEGEND_PANEL_H + 8 + 80 + 24);
  workspace.fills = [{ type: 'SOLID', color: { r: 0.1, g: 0.1, b: 0.12 } }];
  workspace.cornerRadius = 12;
  workspace.strokes = [{ type: 'SOLID', color: { r: 0.2, g: 0.2, b: 0.25 } }];
  workspace.strokeWeight = 2;

  // Center in user's viewport
  workspace.x = figma.viewport.center.x - workspace.width / 2;
  workspace.y = figma.viewport.center.y - workspace.height / 2;

  // 2. Create main template frame inside workspace
  const template = figma.createFrame();
  template.name = "Biometric Photo Template";
  template.resize(w, h);
  template.fills = [{ type: 'SOLID', color: { r: 0.95, g: 0.95, b: 0.96 } }];
  template.x = 24;
  template.y = 24;
  workspace.appendChild(template);

  // 3. Create "REPLACE ME WITH IMAGE" placeholder rectangle (unlocked so user can click/paste)
  const placeholder = figma.createRectangle();
  placeholder.name = "REPLACE ME WITH IMAGE";
  placeholder.resize(w, h);
  placeholder.x = 0;
  placeholder.y = 0;
  placeholder.fills = [{ type: 'SOLID', color: { r: 0.85, g: 0.85, b: 0.88 } }];
  template.appendChild(placeholder);

  // 4. Guide Lines (added after placeholder, so they draw on top of it; all locked)
  
  // Vertical center line
  const centerLine = figma.createLine();
  centerLine.name = "Center Guide (Locked)";
  centerLine.resize(h, 0);
  centerLine.rotation = 90;
  centerLine.x = w / 2;
  centerLine.y = 0;
  centerLine.strokes = [{ type: 'SOLID', color: { r: 0.6, g: 0.6, b: 0.6 } }];
  centerLine.strokeWeight = 1;
  centerLine.dashPattern = [4, 4];
  centerLine.locked = true;
  template.appendChild(centerLine);

  // Vertical Nose Left Guide (5mm left of center)
  const noseLeftLine = figma.createLine();
  noseLeftLine.name = "Nose Left Guide (Locked)";
  noseLeftLine.resize(h, 0);
  noseLeftLine.rotation = 90;
  noseLeftLine.x = w / 2 - Math.round(5 * MM_TO_INCH * DPI);
  noseLeftLine.y = 0;
  noseLeftLine.strokes = [{ type: 'SOLID', color: { r: 0.92, g: 0.7, b: 0.03 } }]; // Yellow
  noseLeftLine.strokeWeight = 1.2;
  noseLeftLine.dashPattern = [4, 6];
  noseLeftLine.locked = true;
  template.appendChild(noseLeftLine);

  // Vertical Nose Right Guide (5mm right of center)
  const noseRightLine = figma.createLine();
  noseRightLine.name = "Nose Right Guide (Locked)";
  noseRightLine.resize(h, 0);
  noseRightLine.rotation = 90;
  noseRightLine.x = w / 2 + Math.round(5 * MM_TO_INCH * DPI);
  noseRightLine.y = 0;
  noseRightLine.strokes = [{ type: 'SOLID', color: { r: 0.92, g: 0.7, b: 0.03 } }]; // Yellow
  noseRightLine.strokeWeight = 1.2;
  noseRightLine.dashPattern = [4, 6];
  noseRightLine.locked = true;
  template.appendChild(noseRightLine);

  // Head Top (Crown) line (8mm)
  const crownLine = figma.createLine();
  crownLine.name = "Crown Guide (Locked)";
  crownLine.resize(w, 0);
  crownLine.x = 0;
  crownLine.y = crownY;
  crownLine.strokes = [{ type: 'SOLID', color: { r: 0.66, g: 0.33, b: 0.97 } }]; // Purple
  crownLine.strokeWeight = 1.5;
  crownLine.dashPattern = [6, 4];
  crownLine.locked = true;
  template.appendChild(crownLine);

  // Eye level line (18.5mm)
  const eyeLine = figma.createLine();
  eyeLine.name = "Eye Level Guide (Locked)";
  eyeLine.resize(w, 0);
  eyeLine.x = 0;
  eyeLine.y = eyeY;
  eyeLine.strokes = [{ type: 'SOLID', color: { r: 0, g: 0.7, b: 0.8 } }]; // Cyan
  eyeLine.strokeWeight = 1.5;
  eyeLine.dashPattern = [6, 4];
  eyeLine.locked = true;
  template.appendChild(eyeLine);

  // Nose center/tip line (28mm)
  const noseLine = figma.createLine();
  noseLine.name = "Nose Guide (Locked)";
  noseLine.resize(w, 0);
  noseLine.x = 0;
  noseLine.y = noseY;
  noseLine.strokes = [{ type: 'SOLID', color: { r: 0.92, g: 0.7, b: 0.03 } }]; // Yellow
  noseLine.strokeWeight = 1.5;
  noseLine.dashPattern = [6, 4];
  noseLine.locked = true;
  template.appendChild(noseLine);

  // Chin level line (41mm)
  const chinLine = figma.createLine();
  chinLine.name = "Chin Level Guide (Locked)";
  chinLine.resize(w, 0);
  chinLine.x = 0;
  chinLine.y = chinY;
  chinLine.strokes = [{ type: 'SOLID', color: { r: 0.9, g: 0.2, b: 0.2 } }]; // Red
  chinLine.strokeWeight = 1.5;
  chinLine.dashPattern = [6, 4];
  chinLine.locked = true;
  template.appendChild(chinLine);

  // Head guide ellipse (fitting between Crown and Chin)
  const headGuide = figma.createEllipse();
  headGuide.name = "Head Guide (Locked)";
  headGuide.resize(headW, headH);
  headGuide.x = (w - headW) / 2;
  headGuide.y = crownY;
  headGuide.fills = [];
  headGuide.strokes = [{ type: 'SOLID', color: { r: 0.38, g: 0.4, b: 0.95 } }]; // Indigo
  headGuide.strokeWeight = 2;
  headGuide.dashPattern = [8, 4];
  headGuide.locked = true;
  template.appendChild(headGuide);

  // 5. Helper Labels (Locked)
  const crownLabel = figma.createText();
  crownLabel.name = "Crown Label";
  crownLabel.characters = "HEAD TOP (CROWN)";
  crownLabel.fontSize = 10;
  crownLabel.fills = [{ type: 'SOLID', color: { r: 0.55, g: 0.22, b: 0.85 } }];
  crownLabel.x = 10;
  crownLabel.y = crownY - 14;
  crownLabel.locked = true;
  template.appendChild(crownLabel);

  const eyeLabel = figma.createText();
  eyeLabel.name = "Eye Label";
  eyeLabel.characters = "ALIGN EYES HERE";
  eyeLabel.fontSize = 10;
  eyeLabel.fills = [{ type: 'SOLID', color: { r: 0, g: 0.5, b: 0.6 } }];
  eyeLabel.x = 10;
  eyeLabel.y = eyeY - 14;
  eyeLabel.locked = true;
  template.appendChild(eyeLabel);

  const noseLabel = figma.createText();
  noseLabel.name = "Nose Label";
  noseLabel.characters = "NOSE CENTER";
  noseLabel.fontSize = 10;
  noseLabel.fills = [{ type: 'SOLID', color: { r: 0.72, g: 0.5, b: 0.02 } }];
  noseLabel.x = 10;
  noseLabel.y = noseY - 14;
  noseLabel.locked = true;
  template.appendChild(noseLabel);

  const chinLabel = figma.createText();
  chinLabel.name = "Chin Label";
  chinLabel.characters = "ALIGN CHIN HERE";
  chinLabel.fontSize = 10;
  chinLabel.fills = [{ type: 'SOLID', color: { r: 0.7, g: 0.1, b: 0.1 } }];
  chinLabel.x = 10;
  chinLabel.y = chinY + 4;
  chinLabel.locked = true;
  template.appendChild(chinLabel);

  const instructLabel = figma.createText();
  instructLabel.name = "Placeholder Text";
  instructLabel.characters = "DRAG / PASTE PHOTO INTO THIS BOX\n(Align face to guidelines)";
  instructLabel.fontSize = 11;
  instructLabel.fontName = { family: "Inter", style: "Bold" };
  instructLabel.fills = [{ type: 'SOLID', color: { r: 0.4, g: 0.4, b: 0.45 } }];
  instructLabel.textAlignHorizontal = "CENTER";
  instructLabel.resize(w - 40, 40);
  instructLabel.x = 20;
  instructLabel.y = Math.round(h * 0.46) + 10;
  instructLabel.locked = true;
  template.appendChild(instructLabel);

  // 5b. Zone Overlays — semi-transparent boxes explaining different capture spaces.
  //     Inserted at specific indices so they sit above the placeholder but below the guide lines.
  //
  //  Zone A  ICAO Core Face Zone  (green)  — Crown → Chin, 24 mm wide centred
  //          All ICAO/EU biometric passports: DE, FR, UK, ES, IT, AU, JP, RU …
  //  Zone B  Top Margin           (purple) — Photo top → Crown (~8 mm)
  //          ICAO requires ≥5 mm above crown; EU standard is 8 mm.
  //  Zone C  Chin Margin          (amber)  — Chin → Photo bottom (~4 mm)
  //          ICAO requires ≥2 mm below chin; EU standard is ~4 mm.

  // Zone A
  const icaoZone = figma.createRectangle();
  icaoZone.name = "Zone A — ICAO Face Zone (Locked)";
  icaoZone.resize(headW, chinY - crownY);
  icaoZone.x = (w - headW) / 2;
  icaoZone.y = crownY;
  icaoZone.fills   = [{ type: 'SOLID', color: { r: 0.13, g: 0.77, b: 0.37 }, opacity: 0.14 }];
  icaoZone.strokes = [{ type: 'SOLID', color: { r: 0.06, g: 0.52, b: 0.24 } }];
  icaoZone.strokeWeight = 1.5;
  icaoZone.dashPattern = [5, 3];
  icaoZone.locked = true;
  template.insertChild(1, icaoZone);

  const icaoZoneLabel = figma.createText();
  icaoZoneLabel.name = "Zone A Label";
  icaoZoneLabel.characters = "A";
  icaoZoneLabel.fontSize = 9;
  icaoZoneLabel.fontName = { family: "Inter", style: "Bold" };
  icaoZoneLabel.fills = [{ type: 'SOLID', color: { r: 0.06, g: 0.52, b: 0.24 } }];
  icaoZoneLabel.x = w - 12;
  icaoZoneLabel.y = crownY + 4;
  icaoZoneLabel.locked = true;
  template.insertChild(2, icaoZoneLabel);

  // Zone B
  const topMarginZone = figma.createRectangle();
  topMarginZone.name = "Zone B — Top Margin (Locked)";
  topMarginZone.resize(w, crownY);
  topMarginZone.x = 0;
  topMarginZone.y = 0;
  topMarginZone.fills = [{ type: 'SOLID', color: { r: 0.66, g: 0.33, b: 0.97 }, opacity: 0.10 }];
  topMarginZone.locked = true;
  template.insertChild(3, topMarginZone);

  const topMarginZoneLabel = figma.createText();
  topMarginZoneLabel.name = "Zone B Label";
  topMarginZoneLabel.characters = "B";
  topMarginZoneLabel.fontSize = 9;
  topMarginZoneLabel.fontName = { family: "Inter", style: "Bold" };
  topMarginZoneLabel.fills = [{ type: 'SOLID', color: { r: 0.55, g: 0.22, b: 0.85 } }];
  topMarginZoneLabel.x = w - 12;
  topMarginZoneLabel.y = 4;
  topMarginZoneLabel.locked = true;
  template.insertChild(4, topMarginZoneLabel);

  // Zone C
  const chinMarginZone = figma.createRectangle();
  chinMarginZone.name = "Zone C — Chin Margin (Locked)";
  chinMarginZone.resize(w, h - chinY);
  chinMarginZone.x = 0;
  chinMarginZone.y = chinY;
  chinMarginZone.fills = [{ type: 'SOLID', color: { r: 0.97, g: 0.45, b: 0.13 }, opacity: 0.12 }];
  chinMarginZone.locked = true;
  template.insertChild(5, chinMarginZone);

  const chinMarginZoneLabel = figma.createText();
  chinMarginZoneLabel.name = "Zone C Label";
  chinMarginZoneLabel.characters = "C";
  chinMarginZoneLabel.fontSize = 9;
  chinMarginZoneLabel.fontName = { family: "Inter", style: "Bold" };
  chinMarginZoneLabel.fills = [{ type: 'SOLID', color: { r: 0.79, g: 0.27, b: 0.04 } }];
  chinMarginZoneLabel.x = w - 12;
  chinMarginZoneLabel.y = chinY + 2;
  chinMarginZoneLabel.locked = true;
  template.insertChild(6, chinMarginZoneLabel);

  // 5c. Zone D — Shoulder / Neck Extension (in workspace, directly below template)
  //     Indicates the extra visible area for formats that include neck/shoulders.
  //     Countries: Turkey (50×60 mm), Canada (50×70 mm), Brazil (50×70 mm — alt. size).
  const shoulderZoneW = mmToPx(30); // 354 px wide, centred under template
  const shoulderZoneX = 24 + Math.round((w - shoulderZoneW) / 2);
  const shoulderZoneY = 24 + h + 2;

  const shoulderZone = figma.createRectangle();
  shoulderZone.name = "Zone D — Shoulder/Neck Extension (Locked)";
  shoulderZone.resize(shoulderZoneW, SHOULDER_ZONE_H);
  shoulderZone.x = shoulderZoneX;
  shoulderZone.y = shoulderZoneY;
  shoulderZone.fills   = [{ type: 'SOLID', color: { r: 0.23, g: 0.51, b: 0.97 }, opacity: 0.15 }];
  shoulderZone.strokes = [{ type: 'SOLID', color: { r: 0.23, g: 0.51, b: 0.97 } }];
  shoulderZone.strokeWeight = 1.5;
  shoulderZone.dashPattern = [6, 4];
  shoulderZone.locked = true;
  workspace.appendChild(shoulderZone);

  const shoulderZoneText = figma.createText();
  shoulderZoneText.name = "Zone D Label";
  shoulderZoneText.characters = "D  SHOULDER / NECK ZONE";
  shoulderZoneText.fontSize = 9;
  shoulderZoneText.fontName = { family: "Inter", style: "Bold" };
  shoulderZoneText.fills = [{ type: 'SOLID', color: { r: 0.56, g: 0.72, b: 0.99 } }];
  shoulderZoneText.x = shoulderZoneX + 8;
  shoulderZoneText.y = shoulderZoneY + Math.round(SHOULDER_ZONE_H / 2) - 6;
  shoulderZoneText.locked = true;
  workspace.appendChild(shoulderZoneText);

  // 5d. Zone Legend Panel — reference guide linking zones to country standards
  const legendPanel = figma.createFrame();
  legendPanel.name = "Zone Legend (Locked)";
  legendPanel.resize(w, LEGEND_PANEL_H);
  legendPanel.x = 24;
  legendPanel.y = shoulderZoneY + SHOULDER_ZONE_H + 8;
  legendPanel.fills   = [{ type: 'SOLID', color: { r: 0.10, g: 0.10, b: 0.13 } }];
  legendPanel.cornerRadius = 6;
  legendPanel.strokes = [{ type: 'SOLID', color: { r: 0.25, g: 0.25, b: 0.30 } }];
  legendPanel.strokeWeight = 1;
  legendPanel.locked = true;
  workspace.appendChild(legendPanel);

  const legendTitle = figma.createText();
  legendTitle.name = "Legend Title";
  legendTitle.characters = "ZONE REFERENCE GUIDE";
  legendTitle.fontSize = 9;
  legendTitle.fontName = { family: "Inter", style: "Bold" };
  legendTitle.fills = [{ type: 'SOLID', color: { r: 0.65, g: 0.65, b: 0.70 } }];
  legendTitle.x = 10;
  legendTitle.y = 8;
  legendPanel.appendChild(legendTitle);

  const legendRows = [
    "A  ICAO Face Zone     — EU · DE · FR · UK · ES · IT · AU · JP · RU (35×45 mm)",
    "B  Top Margin (8 mm)  — Clearance above crown (ICAO min. 5 mm above crown)",
    "C  Chin Margin (4 mm) — Clearance below chin (ICAO min. 2 mm below chin)",
    "D  Shoulder/Neck Area — Turkey (50×60 mm) · Canada (50×70 mm) · Brazil 50×70 alt.",
  ];
  legendRows.forEach((row, i) => {
    const rowText = figma.createText();
    rowText.name = `Legend Row ${i + 1}`;
    rowText.characters = row;
    rowText.fontSize = 8;
    rowText.fontName = { family: "Inter", style: "Regular" };
    rowText.fills = [{ type: 'SOLID', color: { r: 0.75, g: 0.75, b: 0.78 } }];
    rowText.x = 10;
    rowText.y = 24 + i * 18;
    legendPanel.appendChild(rowText);
  });

  // 6. Create instructions card below template inside workspace
  const instructions = figma.createFrame();
  instructions.name = "Template Instructions";
  instructions.resize(w, 80);
  instructions.x = 24;
  instructions.y = 24 + h + 2 + SHOULDER_ZONE_H + 8 + LEGEND_PANEL_H + 8;
  instructions.fills = [{ type: 'SOLID', color: { r: 0.14, g: 0.14, b: 0.17 } }];
  instructions.cornerRadius = 8;
  instructions.strokes = [{ type: 'SOLID', color: { r: 0.3, g: 0.3, b: 0.35 } }];
  instructions.strokeWeight = 1;
  instructions.locked = true;
  workspace.appendChild(instructions);

  const instText = figma.createText();
  instText.name = "Instructions Text";
  instText.characters = "1. Click the light gray box above to select it.\n2. Paste your photo (will fill the rectangle).\n3. Align eyes/face, then click 'Generate Sheets' inside the plugin.";
  instText.fontSize = 10;
  instText.fontName = { family: "Inter", style: "Regular" };
  instText.fills = [{ type: 'SOLID', color: { r: 0.9, g: 0.9, b: 0.9 } }];
  instText.lineHeight = { value: 15, unit: "PIXELS" };
  instText.resize(w - 24, 60);
  instText.x = 12;
  instText.y = 10;
  instText.locked = true;
  instructions.appendChild(instText);

  // Add workspace to canvas
  figma.currentPage.appendChild(workspace);
  figma.viewport.scrollAndZoomIntoView([workspace]);
  figma.notify("Created Biometric Photo Workspace on canvas.");
}

// Function to check and send selection status
function checkSelection() {
  const selection = figma.currentPage.selection;
  let isValid = false;
  let name = "";
  let mode = "selection";
  
  if (selection.length === 1) {
    const selectedNode = selection[0];
    
    // Check if selection is the template itself or inside the template frame
    const workspace = figma.currentPage.findOne(node => node.name === "Biometric Photo Workspace");
    let templateNode = null;
    if (workspace) {
      templateNode = workspace.findOne(node => node.name === "Biometric Photo Template");
    }
    
    const isInsideTemplate = templateNode && (selectedNode === templateNode || selectedNode.parent === templateNode);
    
    if (isInsideTemplate) {
      const templateImageNode = findImageInTemplate();
      if (templateImageNode) {
        isValid = true;
        name = "Photo inside Biometric Template";
        mode = "template";
      }
    } else {
      const hasFills = selectedNode && selectedNode.fills && Array.isArray(selectedNode.fills);
      const isImage = hasFills && selectedNode.fills.some(fill => fill.type === 'IMAGE');
      if (isImage) {
        isValid = true;
        name = selectedNode.name;
      }
    }
  }
  
  // If no active valid selection, check if the biometric template has a photo
  if (!isValid) {
    const templateImageNode = findImageInTemplate();
    if (templateImageNode) {
      isValid = true;
      name = "Photo inside Biometric Template";
      mode = "template";
    }
  }
  
  figma.ui.postMessage({ type: 'selection-change', isValid, name, mode });
}

// Track selection changes
figma.on("selectionchange", checkSelection);

// Listen for messages from the UI
figma.ui.onmessage = async (msg) => {
  if (msg.type === 'ui-ready') {
    // Check if selection is empty
    const selection = figma.currentPage.selection;
    let hasSelection = false;
    if (selection.length === 1) {
      const node = selection[0];
      const hasFills = node && node.fills && Array.isArray(node.fills);
      hasSelection = hasFills && node.fills.some(fill => fill.type === 'IMAGE');
    }
    
    if (!hasSelection) {
      // Auto-create guideline template workspace if not found on page
      const workspace = figma.currentPage.findOne(node => node.name === "Biometric Photo Workspace");
      if (!workspace) {
        await createBiometricTemplate();
      } else {
        figma.viewport.scrollAndZoomIntoView([workspace]);
      }
    }
    checkSelection();
  }

  if (msg.type === 'create-sheets') {
    const workspace = figma.currentPage.findOne(node => node.name === "Biometric Photo Workspace");
    let templateNode = null;
    if (workspace) {
      templateNode = workspace.findOne(node => node.name === "Biometric Photo Template");
    }

    let selectedNode = null;
    let isTemplateMode = false;
    
    // 1. Try active selection
    if (figma.currentPage.selection.length === 1) {
      const node = figma.currentPage.selection[0];
      
      // Check if selected node is the template itself or inside the template frame
      const isInsideTemplate = templateNode && (node === templateNode || node.parent === templateNode);
      
      if (isInsideTemplate) {
        selectedNode = templateNode;
        isTemplateMode = true;
      } else {
        const hasFills = node && node.fills && Array.isArray(node.fills);
        const isImage = hasFills && node.fills.some(fill => fill.type === 'IMAGE');
        if (isImage) {
          selectedNode = node;
        }
      }
    }
    
    // 2. If not selected, try template photo
    if (!selectedNode) {
      const templateImageNode = findImageInTemplate();
      if (templateImageNode && templateNode) {
        selectedNode = templateNode;
        isTemplateMode = true;
      }
    }

    if (!selectedNode) {
      figma.notify('Please select an image or place a photo inside the Biometric Template.', { error: true });
      return;
    }

    figma.notify('Generating sheets... Please wait.');

    const configs = msg.configs;
    if (!configs || configs.length === 0) {
      figma.notify('No configurations provided.', { error: true });
      return;
    }

    // DPI constants
    const DPI = 300;
    const MM_TO_INCH = 1 / 25.4;
    const mmToPx = (mm) => Math.round(mm * MM_TO_INCH * DPI);

    // If template mode, hide guides, export, and restore guides
    let imageHash = null;
    if (isTemplateMode && templateNode) {
      const guidesToRestore = [];
      for (const child of templateNode.children) {
        if (child.name !== "REPLACE ME WITH IMAGE" && (child.locked || child.name.includes("Guide") || child.name.includes("Label") || child.name === "Placeholder Text")) {
          if (child.visible) {
            child.visible = false;
            guidesToRestore.push(child);
          }
        }
      }

      // Export template frame content at scale 2 (600 DPI equivalent) for high quality
      try {
        const imageBytes = await templateNode.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 2 } });
        const figmaImage = figma.createImage(imageBytes);
        imageHash = figmaImage.hash;
      } catch (err) {
        figma.notify("Failed to export template image: " + err.message, { error: true });
        // Restore guides before returning
        for (const child of guidesToRestore) {
          child.visible = true;
        }
        return;
      }

      // Restore guides visibility
      for (const child of guidesToRestore) {
        child.visible = true;
      }
    }

    // Default sheet starting coordinates
    let currentX = selectedNode.x + selectedNode.width + 100;
    let currentY = selectedNode.y;

    // Avoid overlapping the template container workspace
    if (workspace && isTemplateMode) {
      currentX = workspace.x + workspace.width + 100;
      currentY = workspace.y;
    }

    const createdFrames = [];

    for (const config of configs) {
      const paperWidthPx = mmToPx(config.paperWidthMm);
      const paperHeightPx = mmToPx(config.paperHeightMm);
      const photoWidthPx = mmToPx(config.photoWidthMm);
      const photoHeightPx = mmToPx(config.photoHeightMm);

      // Determine margin and spacing (smaller margins for small sheets)
      const marginMm = config.paperWidthMm < 120 ? 5 : 10;
      const spacingMm = config.paperWidthMm < 120 ? 3 : 5;
      const MARGIN_PX = mmToPx(marginMm);
      const SPACING_PX = mmToPx(spacingMm);

      // Grid capacity calculations
      const wAvail = paperWidthPx - 2 * MARGIN_PX;
      const hAvail = paperHeightPx - 2 * MARGIN_PX;
      const maxCols = Math.floor((wAvail + SPACING_PX) / (photoWidthPx + SPACING_PX));
      const maxRows = Math.floor((hAvail + SPACING_PX) / (photoHeightPx + SPACING_PX));

      if (maxCols <= 0 || maxRows <= 0) {
        figma.notify(`Error: Photo size is too large for the ${config.paperName} paper size.`, { error: true });
        continue;
      }

      const totalCapacity = maxCols * maxRows;
      const countToPlace = config.limitPhotos ? Math.min(config.maxPhotos, totalCapacity) : totalCapacity;

      if (countToPlace <= 0) {
        figma.notify(`Warning: Configured 0 photos for sheet "${config.label}". Skipping.`, { error: true });
        continue;
      }

      // Calculate grid size to center it
      const colsOccupied = Math.min(countToPlace, maxCols);
      const rowsOccupied = Math.ceil(countToPlace / maxCols);

      const gridWidthPx = colsOccupied * photoWidthPx + (colsOccupied - 1) * SPACING_PX;
      const gridHeightPx = rowsOccupied * photoHeightPx + (rowsOccupied - 1) * SPACING_PX;

      const startX = Math.round((paperWidthPx - gridWidthPx) / 2);
      const startY = Math.round((paperHeightPx - gridHeightPx) / 2);

      // Create sheet frame
      const frame = figma.createFrame();
      frame.name = `${config.label} Sheet (${config.paperName})`;
      frame.resize(paperWidthPx, paperHeightPx);
      frame.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
      frame.x = currentX;
      frame.y = currentY;

      // Prepare photo to clone (either export hash or direct clone)
      let masterPhoto;
      if (isTemplateMode && imageHash) {
        masterPhoto = figma.createRectangle();
        masterPhoto.resize(photoWidthPx, photoHeightPx);
        masterPhoto.fills = [{ type: 'IMAGE', imageHash: imageHash, scaleMode: 'FILL' }];
      } else {
        masterPhoto = selectedNode.clone();
        masterPhoto.resize(photoWidthPx, photoHeightPx);
      }
      // Ensure it has a thin gray border
      masterPhoto.strokes = [{ type: 'SOLID', color: { r: 0.8, g: 0.8, b: 0.8 } }];
      masterPhoto.strokeWeight = 1;

      // Place photos
      let placed = 0;
      for (let r = 0; r < rowsOccupied; r++) {
        for (let c = 0; c < maxCols; c++) {
          if (placed >= countToPlace) break;
          const newPhoto = masterPhoto.clone();
          newPhoto.x = startX + c * (photoWidthPx + SPACING_PX);
          newPhoto.y = startY + r * (photoHeightPx + SPACING_PX);
          frame.appendChild(newPhoto);
          placed++;
        }
        if (placed >= countToPlace) break;
      }

      masterPhoto.remove();
      figma.currentPage.appendChild(frame);
      createdFrames.push(frame);

      // Shift x coordinate for next sheet
      currentX += paperWidthPx + 100;
    }

    if (createdFrames.length > 0) {
      figma.viewport.scrollAndZoomIntoView(createdFrames);
      figma.notify(`✅ Created ${createdFrames.length} sheet(s) successfully!`);
    } else {
      figma.notify('No sheets could be generated.', { error: true });
    }
  }

  if (msg.type === 'cancel') {
    figma.closePlugin();
  }
};
