"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __async = (__this, __arguments, generator) => {
    return new Promise((resolve, reject) => {
      var fulfilled = (value) => {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      };
      var rejected = (value) => {
        try {
          step(generator.throw(value));
        } catch (e) {
          reject(e);
        }
      };
      var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
      step((generator = generator.apply(__this, __arguments)).next());
    });
  };

  // src/code.ts
  var require_code = __commonJS({
    "src/code.ts"(exports) {
      var UI_DIMENSIONS = { width: 440, height: 580 };
      var WORKSPACE_NAME = "Biometric Photo Workspace";
      var TEMPLATE_NAME = "Biometric Photo Template";
      var PLACEHOLDER_NAME = "REPLACE ME WITH IMAGE";
      var DPI = 300;
      var MM_TO_INCH = 1 / 25.4;
      var mmToPx = (mm) => Math.round(mm * MM_TO_INCH * DPI);
      figma.showUI(__html__, __spreadProps(__spreadValues({}, UI_DIMENSIONS), { title: "Passport Photo Sheet Configurator" }));
      function hasImageFill(node) {
        if (!node || !("fills" in node)) return false;
        const fills = node.fills;
        return Array.isArray(fills) && fills.some((fill) => fill.type === "IMAGE");
      }
      function getWorkspace() {
        return figma.currentPage.findOne((node) => node.name === WORKSPACE_NAME);
      }
      function getTemplateNode(workspace = getWorkspace()) {
        return workspace ? workspace.findOne((node) => node.name === TEMPLATE_NAME) : null;
      }
      function findImageInTemplate(templateNode = getTemplateNode()) {
        if (!templateNode) return null;
        const placeholder = templateNode.findOne((node) => node.name === PLACEHOLDER_NAME);
        if (hasImageFill(placeholder)) return placeholder;
        if (hasImageFill(templateNode)) return templateNode;
        for (const child of templateNode.children) {
          if (hasImageFill(child)) return child;
        }
        return null;
      }
      function createBiometricTemplate() {
        return __async(this, null, function* () {
          let workspace = getWorkspace();
          if (workspace) {
            figma.viewport.scrollAndZoomIntoView([workspace]);
            figma.notify("Found existing Biometric Photo Workspace!");
            return;
          }
          yield figma.loadFontAsync({ family: "Inter", style: "Regular" });
          yield figma.loadFontAsync({ family: "Inter", style: "Bold" });
          const w = mmToPx(35);
          const h = mmToPx(45);
          const crownY = mmToPx(8);
          const eyeY = mmToPx(18.5);
          const noseY = mmToPx(28);
          const chinY = mmToPx(41);
          const headW = mmToPx(24);
          const headH = mmToPx(33);
          const SHOULDER_ZONE_H = mmToPx(15);
          const LEGEND_PANEL_H = 108;
          workspace = figma.createFrame();
          workspace.name = WORKSPACE_NAME;
          workspace.resize(w + 48, 24 + h + 2 + SHOULDER_ZONE_H + 8 + LEGEND_PANEL_H + 8 + 80 + 24);
          workspace.fills = [{ type: "SOLID", color: { r: 0.1, g: 0.1, b: 0.12 } }];
          workspace.cornerRadius = 12;
          workspace.strokes = [{ type: "SOLID", color: { r: 0.2, g: 0.2, b: 0.25 } }];
          workspace.strokeWeight = 2;
          workspace.x = figma.viewport.center.x - workspace.width / 2;
          workspace.y = figma.viewport.center.y - workspace.height / 2;
          const template = figma.createFrame();
          template.name = TEMPLATE_NAME;
          template.resize(w, h);
          template.fills = [{ type: "SOLID", color: { r: 0.95, g: 0.95, b: 0.96 } }];
          template.x = 24;
          template.y = 24;
          workspace.appendChild(template);
          const placeholder = figma.createRectangle();
          placeholder.name = PLACEHOLDER_NAME;
          placeholder.resize(w, h);
          placeholder.x = 0;
          placeholder.y = 0;
          placeholder.fills = [{ type: "SOLID", color: { r: 0.85, g: 0.85, b: 0.88 } }];
          template.appendChild(placeholder);
          const centerLine = figma.createLine();
          centerLine.name = "Center Guide (Locked)";
          centerLine.resize(h, 0);
          centerLine.rotation = 90;
          centerLine.x = w / 2;
          centerLine.y = 0;
          centerLine.strokes = [{ type: "SOLID", color: { r: 0.6, g: 0.6, b: 0.6 } }];
          centerLine.strokeWeight = 1;
          centerLine.dashPattern = [4, 4];
          centerLine.locked = true;
          template.appendChild(centerLine);
          const noseLeftLine = figma.createLine();
          noseLeftLine.name = "Nose Left Guide (Locked)";
          noseLeftLine.resize(h, 0);
          noseLeftLine.rotation = 90;
          noseLeftLine.x = w / 2 - mmToPx(5);
          noseLeftLine.y = 0;
          noseLeftLine.strokes = [{ type: "SOLID", color: { r: 0.92, g: 0.7, b: 0.03 } }];
          noseLeftLine.strokeWeight = 1.2;
          noseLeftLine.dashPattern = [4, 6];
          noseLeftLine.locked = true;
          template.appendChild(noseLeftLine);
          const noseRightLine = figma.createLine();
          noseRightLine.name = "Nose Right Guide (Locked)";
          noseRightLine.resize(h, 0);
          noseRightLine.rotation = 90;
          noseRightLine.x = w / 2 + mmToPx(5);
          noseRightLine.y = 0;
          noseRightLine.strokes = [{ type: "SOLID", color: { r: 0.92, g: 0.7, b: 0.03 } }];
          noseRightLine.strokeWeight = 1.2;
          noseRightLine.dashPattern = [4, 6];
          noseRightLine.locked = true;
          template.appendChild(noseRightLine);
          const crownLine = figma.createLine();
          crownLine.name = "Crown Guide (Locked)";
          crownLine.resize(w, 0);
          crownLine.x = 0;
          crownLine.y = crownY;
          crownLine.strokes = [{ type: "SOLID", color: { r: 0.66, g: 0.33, b: 0.97 } }];
          crownLine.strokeWeight = 1.5;
          crownLine.dashPattern = [6, 4];
          crownLine.locked = true;
          template.appendChild(crownLine);
          const eyeLine = figma.createLine();
          eyeLine.name = "Eye Level Guide (Locked)";
          eyeLine.resize(w, 0);
          eyeLine.x = 0;
          eyeLine.y = eyeY;
          eyeLine.strokes = [{ type: "SOLID", color: { r: 0, g: 0.7, b: 0.8 } }];
          eyeLine.strokeWeight = 1.5;
          eyeLine.dashPattern = [6, 4];
          eyeLine.locked = true;
          template.appendChild(eyeLine);
          const noseLine = figma.createLine();
          noseLine.name = "Nose Guide (Locked)";
          noseLine.resize(w, 0);
          noseLine.x = 0;
          noseLine.y = noseY;
          noseLine.strokes = [{ type: "SOLID", color: { r: 0.92, g: 0.7, b: 0.03 } }];
          noseLine.strokeWeight = 1.5;
          noseLine.dashPattern = [6, 4];
          noseLine.locked = true;
          template.appendChild(noseLine);
          const chinLine = figma.createLine();
          chinLine.name = "Chin Level Guide (Locked)";
          chinLine.resize(w, 0);
          chinLine.x = 0;
          chinLine.y = chinY;
          chinLine.strokes = [{ type: "SOLID", color: { r: 0.9, g: 0.2, b: 0.2 } }];
          chinLine.strokeWeight = 1.5;
          chinLine.dashPattern = [6, 4];
          chinLine.locked = true;
          template.appendChild(chinLine);
          const headGuide = figma.createEllipse();
          headGuide.name = "Head Guide (Locked)";
          headGuide.resize(headW, headH);
          headGuide.x = (w - headW) / 2;
          headGuide.y = crownY;
          headGuide.fills = [];
          headGuide.strokes = [{ type: "SOLID", color: { r: 0.38, g: 0.4, b: 0.95 } }];
          headGuide.strokeWeight = 2;
          headGuide.dashPattern = [8, 4];
          headGuide.locked = true;
          template.appendChild(headGuide);
          const crownLabel = figma.createText();
          crownLabel.name = "Crown Label";
          crownLabel.characters = "HEAD TOP (CROWN)";
          crownLabel.fontSize = 10;
          crownLabel.fills = [{ type: "SOLID", color: { r: 0.55, g: 0.22, b: 0.85 } }];
          crownLabel.x = 10;
          crownLabel.y = crownY - 14;
          crownLabel.locked = true;
          template.appendChild(crownLabel);
          const eyeLabel = figma.createText();
          eyeLabel.name = "Eye Label";
          eyeLabel.characters = "ALIGN EYES HERE";
          eyeLabel.fontSize = 10;
          eyeLabel.fills = [{ type: "SOLID", color: { r: 0, g: 0.5, b: 0.6 } }];
          eyeLabel.x = 10;
          eyeLabel.y = eyeY - 14;
          eyeLabel.locked = true;
          template.appendChild(eyeLabel);
          const noseLabel = figma.createText();
          noseLabel.name = "Nose Label";
          noseLabel.characters = "NOSE CENTER";
          noseLabel.fontSize = 10;
          noseLabel.fills = [{ type: "SOLID", color: { r: 0.72, g: 0.5, b: 0.02 } }];
          noseLabel.x = 10;
          noseLabel.y = noseY - 14;
          noseLabel.locked = true;
          template.appendChild(noseLabel);
          const chinLabel = figma.createText();
          chinLabel.name = "Chin Label";
          chinLabel.characters = "ALIGN CHIN HERE";
          chinLabel.fontSize = 10;
          chinLabel.fills = [{ type: "SOLID", color: { r: 0.7, g: 0.1, b: 0.1 } }];
          chinLabel.x = 10;
          chinLabel.y = chinY + 4;
          chinLabel.locked = true;
          template.appendChild(chinLabel);
          const instructLabel = figma.createText();
          instructLabel.name = "Placeholder Text";
          instructLabel.characters = "DRAG / PASTE PHOTO INTO THIS BOX\n(Align face to guidelines)";
          instructLabel.fontSize = 11;
          instructLabel.fontName = { family: "Inter", style: "Bold" };
          instructLabel.fills = [{ type: "SOLID", color: { r: 0.4, g: 0.4, b: 0.45 } }];
          instructLabel.textAlignHorizontal = "CENTER";
          instructLabel.resize(w - 40, 40);
          instructLabel.x = 20;
          instructLabel.y = Math.round(h * 0.46) + 10;
          instructLabel.locked = true;
          template.appendChild(instructLabel);
          const icaoZone = figma.createRectangle();
          icaoZone.name = "Zone A \u2014 ICAO Face Zone (Locked)";
          icaoZone.resize(headW, chinY - crownY);
          icaoZone.x = (w - headW) / 2;
          icaoZone.y = crownY;
          icaoZone.fills = [{ type: "SOLID", color: { r: 0.13, g: 0.77, b: 0.37 }, opacity: 0.14 }];
          icaoZone.strokes = [{ type: "SOLID", color: { r: 0.06, g: 0.52, b: 0.24 } }];
          icaoZone.strokeWeight = 1.5;
          icaoZone.dashPattern = [5, 3];
          icaoZone.locked = true;
          template.insertChild(1, icaoZone);
          const icaoZoneLabel = figma.createText();
          icaoZoneLabel.name = "Zone A Label";
          icaoZoneLabel.characters = "A";
          icaoZoneLabel.fontSize = 9;
          icaoZoneLabel.fontName = { family: "Inter", style: "Bold" };
          icaoZoneLabel.fills = [{ type: "SOLID", color: { r: 0.06, g: 0.52, b: 0.24 } }];
          icaoZoneLabel.x = w - 12;
          icaoZoneLabel.y = crownY + 4;
          icaoZoneLabel.locked = true;
          template.insertChild(2, icaoZoneLabel);
          const topMarginZone = figma.createRectangle();
          topMarginZone.name = "Zone B \u2014 Top Margin (Locked)";
          topMarginZone.resize(w, crownY);
          topMarginZone.x = 0;
          topMarginZone.y = 0;
          topMarginZone.fills = [{ type: "SOLID", color: { r: 0.66, g: 0.33, b: 0.97 }, opacity: 0.1 }];
          topMarginZone.locked = true;
          template.insertChild(3, topMarginZone);
          const topMarginZoneLabel = figma.createText();
          topMarginZoneLabel.name = "Zone B Label";
          topMarginZoneLabel.characters = "B";
          topMarginZoneLabel.fontSize = 9;
          topMarginZoneLabel.fontName = { family: "Inter", style: "Bold" };
          topMarginZoneLabel.fills = [{ type: "SOLID", color: { r: 0.55, g: 0.22, b: 0.85 } }];
          topMarginZoneLabel.x = w - 12;
          topMarginZoneLabel.y = 4;
          topMarginZoneLabel.locked = true;
          template.insertChild(4, topMarginZoneLabel);
          const chinMarginZone = figma.createRectangle();
          chinMarginZone.name = "Zone C \u2014 Chin Margin (Locked)";
          chinMarginZone.resize(w, h - chinY);
          chinMarginZone.x = 0;
          chinMarginZone.y = chinY;
          chinMarginZone.fills = [{ type: "SOLID", color: { r: 0.97, g: 0.45, b: 0.13 }, opacity: 0.12 }];
          chinMarginZone.locked = true;
          template.insertChild(5, chinMarginZone);
          const chinMarginZoneLabel = figma.createText();
          chinMarginZoneLabel.name = "Zone C Label";
          chinMarginZoneLabel.characters = "C";
          chinMarginZoneLabel.fontSize = 9;
          chinMarginZoneLabel.fontName = { family: "Inter", style: "Bold" };
          chinMarginZoneLabel.fills = [{ type: "SOLID", color: { r: 0.79, g: 0.27, b: 0.04 } }];
          chinMarginZoneLabel.x = w - 12;
          chinMarginZoneLabel.y = chinY + 2;
          chinMarginZoneLabel.locked = true;
          template.insertChild(6, chinMarginZoneLabel);
          const shoulderZoneW = mmToPx(30);
          const shoulderZoneX = 24 + Math.round((w - shoulderZoneW) / 2);
          const shoulderZoneY = 24 + h + 2;
          const shoulderZone = figma.createRectangle();
          shoulderZone.name = "Zone D \u2014 Shoulder/Neck Extension (Locked)";
          shoulderZone.resize(shoulderZoneW, SHOULDER_ZONE_H);
          shoulderZone.x = shoulderZoneX;
          shoulderZone.y = shoulderZoneY;
          shoulderZone.fills = [{ type: "SOLID", color: { r: 0.23, g: 0.51, b: 0.97 }, opacity: 0.15 }];
          shoulderZone.strokes = [{ type: "SOLID", color: { r: 0.23, g: 0.51, b: 0.97 } }];
          shoulderZone.strokeWeight = 1.5;
          shoulderZone.dashPattern = [6, 4];
          shoulderZone.locked = true;
          workspace.appendChild(shoulderZone);
          const shoulderZoneText = figma.createText();
          shoulderZoneText.name = "Zone D Label";
          shoulderZoneText.characters = "D  SHOULDER / NECK ZONE";
          shoulderZoneText.fontSize = 9;
          shoulderZoneText.fontName = { family: "Inter", style: "Bold" };
          shoulderZoneText.fills = [{ type: "SOLID", color: { r: 0.56, g: 0.72, b: 0.99 } }];
          shoulderZoneText.x = shoulderZoneX + 8;
          shoulderZoneText.y = shoulderZoneY + Math.round(SHOULDER_ZONE_H / 2) - 6;
          shoulderZoneText.locked = true;
          workspace.appendChild(shoulderZoneText);
          const legendPanel = figma.createFrame();
          legendPanel.name = "Zone Legend (Locked)";
          legendPanel.resize(w, LEGEND_PANEL_H);
          legendPanel.x = 24;
          legendPanel.y = shoulderZoneY + SHOULDER_ZONE_H + 8;
          legendPanel.fills = [{ type: "SOLID", color: { r: 0.1, g: 0.1, b: 0.13 } }];
          legendPanel.cornerRadius = 6;
          legendPanel.strokes = [{ type: "SOLID", color: { r: 0.25, g: 0.25, b: 0.3 } }];
          legendPanel.strokeWeight = 1;
          legendPanel.locked = true;
          workspace.appendChild(legendPanel);
          const legendTitle = figma.createText();
          legendTitle.name = "Legend Title";
          legendTitle.characters = "ZONE REFERENCE GUIDE";
          legendTitle.fontSize = 9;
          legendTitle.fontName = { family: "Inter", style: "Bold" };
          legendTitle.fills = [{ type: "SOLID", color: { r: 0.65, g: 0.65, b: 0.7 } }];
          legendTitle.x = 10;
          legendTitle.y = 8;
          legendPanel.appendChild(legendTitle);
          const legendRows = [
            "A  ICAO Face Zone     \u2014 EU \xB7 DE \xB7 FR \xB7 UK \xB7 ES \xB7 IT \xB7 AU \xB7 JP \xB7 RU (35\xD745 mm)",
            "B  Top Margin (8 mm)  \u2014 Clearance above crown (ICAO min. 5 mm above crown)",
            "C  Chin Margin (4 mm) \u2014 Clearance below chin (ICAO min. 2 mm below chin)",
            "D  Shoulder/Neck Area \u2014 Turkey (50\xD760 mm) \xB7 Canada (50\xD770 mm) \xB7 Brazil 50\xD770 alt."
          ];
          legendRows.forEach((row, index) => {
            const rowText = figma.createText();
            rowText.name = `Legend Row ${index + 1}`;
            rowText.characters = row;
            rowText.fontSize = 8;
            rowText.fontName = { family: "Inter", style: "Regular" };
            rowText.fills = [{ type: "SOLID", color: { r: 0.75, g: 0.75, b: 0.78 } }];
            rowText.x = 10;
            rowText.y = 24 + index * 18;
            legendPanel.appendChild(rowText);
          });
          const instructions = figma.createFrame();
          instructions.name = "Template Instructions";
          instructions.resize(w, 80);
          instructions.x = 24;
          instructions.y = 24 + h + 2 + SHOULDER_ZONE_H + 8 + LEGEND_PANEL_H + 8;
          instructions.fills = [{ type: "SOLID", color: { r: 0.14, g: 0.14, b: 0.17 } }];
          instructions.cornerRadius = 8;
          instructions.strokes = [{ type: "SOLID", color: { r: 0.3, g: 0.3, b: 0.35 } }];
          instructions.strokeWeight = 1;
          instructions.locked = true;
          workspace.appendChild(instructions);
          const instText = figma.createText();
          instText.name = "Instructions Text";
          instText.characters = "1. Click the light gray box above to select it.\n2. Paste your photo (will fill the rectangle).\n3. Align eyes/face, then click 'Generate Sheets' inside the plugin.";
          instText.fontSize = 10;
          instText.fontName = { family: "Inter", style: "Regular" };
          instText.fills = [{ type: "SOLID", color: { r: 0.9, g: 0.9, b: 0.9 } }];
          instText.lineHeight = { value: 15, unit: "PIXELS" };
          instText.resize(w - 24, 60);
          instText.x = 12;
          instText.y = 10;
          instText.locked = true;
          instructions.appendChild(instText);
          figma.currentPage.appendChild(workspace);
          figma.viewport.scrollAndZoomIntoView([workspace]);
          figma.notify("Created Biometric Photo Workspace on canvas.");
        });
      }
      function isNodeInsideTemplate(node, templateNode) {
        return Boolean(templateNode && node && (node === templateNode || node.parent === templateNode));
      }
      function resolvePhotoSource() {
        const workspace = getWorkspace();
        const templateNode = getTemplateNode(workspace);
        let selectedNode = null;
        let isTemplateMode = false;
        if (figma.currentPage.selection.length === 1) {
          const node = figma.currentPage.selection[0];
          if (isNodeInsideTemplate(node, templateNode)) {
            if (findImageInTemplate(templateNode)) {
              selectedNode = templateNode;
              isTemplateMode = true;
            }
          } else if (hasImageFill(node)) {
            selectedNode = node;
          }
        }
        if (!selectedNode) {
          const templateImageNode = findImageInTemplate(templateNode);
          if (templateImageNode && templateNode) {
            selectedNode = templateNode;
            isTemplateMode = true;
          }
        }
        return { selectedNode, isTemplateMode, templateNode, workspace };
      }
      function checkSelection() {
        var _a;
        const { selectedNode, isTemplateMode } = resolvePhotoSource();
        const isValid = Boolean(selectedNode);
        const name = isTemplateMode ? "Photo inside Biometric Template" : (_a = selectedNode == null ? void 0 : selectedNode.name) != null ? _a : "";
        const mode = isTemplateMode ? "template" : "selection";
        figma.ui.postMessage({ type: "selection-change", isValid, name, mode });
      }
      function getHiddenTemplateGuides(templateNode) {
        const hiddenNodes = [];
        for (const child of templateNode.children) {
          const shouldHide = child.name !== PLACEHOLDER_NAME && (child.locked || child.name.includes("Guide") || child.name.includes("Label"));
          if (shouldHide && child.visible) {
            child.visible = false;
            hiddenNodes.push(child);
          }
        }
        return hiddenNodes;
      }
      function restoreVisibility(nodes) {
        for (const node of nodes) {
          node.visible = true;
        }
      }
      function createTemplateImageHash(templateNode) {
        return __async(this, null, function* () {
          const hiddenNodes = getHiddenTemplateGuides(templateNode);
          try {
            const imageBytes = yield templateNode.exportAsync({
              format: "PNG",
              constraint: { type: "SCALE", value: 2 }
            });
            const figmaImage = figma.createImage(imageBytes);
            return figmaImage.hash;
          } finally {
            restoreVisibility(hiddenNodes);
          }
        });
      }
      function calculateLayout(config) {
        const paperWidthPx = mmToPx(config.paperWidthMm);
        const paperHeightPx = mmToPx(config.paperHeightMm);
        const photoWidthPx = mmToPx(config.photoWidthMm);
        const photoHeightPx = mmToPx(config.photoHeightMm);
        const marginMm = config.paperWidthMm < 120 ? 5 : 10;
        const spacingMm = config.paperWidthMm < 120 ? 3 : 5;
        const marginPx = mmToPx(marginMm);
        const spacingPx = mmToPx(spacingMm);
        const widthAvailable = paperWidthPx - 2 * marginPx;
        const heightAvailable = paperHeightPx - 2 * marginPx;
        const maxCols = Math.floor((widthAvailable + spacingPx) / (photoWidthPx + spacingPx));
        const maxRows = Math.floor((heightAvailable + spacingPx) / (photoHeightPx + spacingPx));
        return { paperWidthPx, paperHeightPx, photoWidthPx, photoHeightPx, spacingPx, maxCols, maxRows };
      }
      function getInitialSheetPosition(sourceNode, workspace, isTemplateMode) {
        if (workspace && isTemplateMode) {
          return { currentX: workspace.x + workspace.width + 100, currentY: workspace.y };
        }
        return { currentX: sourceNode.x + sourceNode.width + 100, currentY: sourceNode.y };
      }
      function createMasterPhotoNode(sourceNode, isTemplateMode, imageHash, photoWidthPx, photoHeightPx) {
        let masterPhoto;
        if (isTemplateMode && imageHash) {
          const rect = figma.createRectangle();
          rect.resize(photoWidthPx, photoHeightPx);
          rect.fills = [{ type: "IMAGE", imageHash, scaleMode: "FILL" }];
          masterPhoto = rect;
        } else {
          masterPhoto = sourceNode.clone();
          masterPhoto.resize(photoWidthPx, photoHeightPx);
        }
        masterPhoto.strokes = [{ type: "SOLID", color: { r: 0.8, g: 0.8, b: 0.8 } }];
        masterPhoto.strokeWeight = 1;
        return masterPhoto;
      }
      function createSheetFrame(config, position, layout) {
        const frame = figma.createFrame();
        frame.name = `${config.label} Sheet (${config.paperName})`;
        frame.resize(layout.paperWidthPx, layout.paperHeightPx);
        frame.fills = [{ type: "SOLID", color: { r: 1, g: 1, b: 1 } }];
        frame.x = position.currentX;
        frame.y = position.currentY;
        return frame;
      }
      function placePhotosOnFrame(frame, masterPhoto, countToPlace, maxCols, photoWidthPx, photoHeightPx, spacingPx, startX, startY) {
        let placed = 0;
        const rowsOccupied = Math.ceil(countToPlace / maxCols);
        for (let row = 0; row < rowsOccupied; row++) {
          for (let col = 0; col < maxCols; col++) {
            if (placed >= countToPlace) return;
            const newPhoto = masterPhoto.clone();
            newPhoto.x = startX + col * (photoWidthPx + spacingPx);
            newPhoto.y = startY + row * (photoHeightPx + spacingPx);
            frame.appendChild(newPhoto);
            placed += 1;
          }
        }
      }
      figma.on("selectionchange", checkSelection);
      figma.ui.onmessage = (msg) => __async(null, null, function* () {
        if (msg.type === "ui-ready") {
          const { selectedNode } = resolvePhotoSource();
          const workspace = getWorkspace();
          if (!selectedNode && !workspace) {
            yield createBiometricTemplate();
          } else if (!selectedNode && workspace) {
            figma.viewport.scrollAndZoomIntoView([workspace]);
          }
          checkSelection();
          return;
        }
        if (msg.type === "create-sheets") {
          const { selectedNode, isTemplateMode, templateNode, workspace } = resolvePhotoSource();
          if (!selectedNode) {
            figma.notify("Please select an image or place a photo inside the Biometric Template.", { error: true });
            return;
          }
          const configs = msg.configs;
          if (!configs || configs.length === 0) {
            figma.notify("No configurations provided.", { error: true });
            return;
          }
          figma.notify("Generating sheets... Please wait.");
          let imageHash = null;
          if (isTemplateMode && templateNode) {
            try {
              imageHash = yield createTemplateImageHash(templateNode);
            } catch (error) {
              const message = error instanceof Error ? error.message : String(error);
              figma.notify(`Failed to export template image: ${message}`, { error: true });
              return;
            }
          }
          const position = getInitialSheetPosition(selectedNode, workspace, isTemplateMode);
          const createdFrames = [];
          for (const config of configs) {
            const layout = calculateLayout(config);
            if (layout.maxCols <= 0 || layout.maxRows <= 0) {
              figma.notify(`Error: Photo size is too large for the ${config.paperName} paper size.`, { error: true });
              continue;
            }
            const totalCapacity = layout.maxCols * layout.maxRows;
            const countToPlace = config.limitPhotos ? Math.min(config.maxPhotos, totalCapacity) : totalCapacity;
            if (countToPlace <= 0) {
              figma.notify(`Warning: Configured 0 photos for sheet "${config.label}". Skipping.`, { error: true });
              continue;
            }
            const colsOccupied = Math.min(countToPlace, layout.maxCols);
            const rowsOccupied = Math.ceil(countToPlace / layout.maxCols);
            const gridWidthPx = colsOccupied * layout.photoWidthPx + (colsOccupied - 1) * layout.spacingPx;
            const gridHeightPx = rowsOccupied * layout.photoHeightPx + (rowsOccupied - 1) * layout.spacingPx;
            const startX = Math.round((layout.paperWidthPx - gridWidthPx) / 2);
            const startY = Math.round((layout.paperHeightPx - gridHeightPx) / 2);
            const frame = createSheetFrame(config, position, layout);
            const masterPhoto = createMasterPhotoNode(
              selectedNode,
              isTemplateMode,
              imageHash,
              layout.photoWidthPx,
              layout.photoHeightPx
            );
            placePhotosOnFrame(
              frame,
              masterPhoto,
              countToPlace,
              layout.maxCols,
              layout.photoWidthPx,
              layout.photoHeightPx,
              layout.spacingPx,
              startX,
              startY
            );
            masterPhoto.remove();
            figma.currentPage.appendChild(frame);
            createdFrames.push(frame);
            position.currentX += layout.paperWidthPx + 100;
          }
          if (createdFrames.length > 0) {
            figma.viewport.scrollAndZoomIntoView(createdFrames);
            figma.notify(`\u2705 Created ${createdFrames.length} sheet(s) successfully!`);
          } else {
            figma.notify("No sheets could be generated.", { error: true });
          }
          return;
        }
        if (msg.type === "cancel") {
          figma.closePlugin();
        }
      });
    }
  });
  require_code();
})();
