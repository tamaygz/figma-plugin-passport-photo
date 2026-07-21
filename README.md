# figma-plugin-passport-size-photo
Passport Size Photo Maker Figma Plugin

![Icon](Frame%201.png)

![Thumbnail](Thumbnail.png)

## Development and Build Workflow

This plugin is written in TypeScript and leverages a modern asset pipeline using **Vite** (for the UI) and **esbuild** (for the plugin core logic).

### Prerequisites

You need [Node.js](https://nodejs.org/) installed on your machine.

### Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Build the Plugin**:
   Generate production-ready files in the `dist/` directory.
   ```bash
   npm run build
   ```
   This builds both the core code (`dist/code.js`) and the single-file inline UI (`dist/ui.html`).

3. **Development Mode (Watch)**:
   Run the development servers in watch mode to automatically rebuild when source files change.
   ```bash
   npm run dev
   ```

4. **Type Checking**:
   Validate TypeScript source files without outputting any code:
   ```bash
   npm run type-check
   ```

### Project Structure

- `src/code.ts`: Core Figma plugin backend code.
- `src/ui/`: Frontend UI written in TypeScript (`app.ts`, `constants.ts`, `sheet-card.ts`).
- `ui.html`: Entry point processed by Vite at build time.
- `manifest.json`: Configuration manifest file used by Figma to load the plugin.
- `dist/`: Output directory containing built files ready to be imported into Figma.

### Importing to Figma

1. Open the Figma Desktop App.
2. Go to **Plugins** -> **Development** -> **Import plugin from manifest...**.
3. Select the `manifest.json` file in this repository root.
