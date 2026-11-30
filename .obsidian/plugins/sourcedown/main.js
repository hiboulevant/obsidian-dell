"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => SourceDownPlugin
});
module.exports = __toCommonJS(main_exports);
var import_node_child_process2 = require("node:child_process");
var import_node_fs2 = require("node:fs");
var import_node_os = require("node:os");
var import_node_path2 = require("node:path");
var import_node_util2 = require("node:util");
var import_electron2 = require("electron");
var import_obsidian2 = require("obsidian");

// src/formats.ts
var ADDONS_BY_EXTENSION = {
  pdf: "pdf",
  docx: "docx",
  pptx: "pptx",
  xls: "xls",
  xlsx: "xlsx",
  msg: "outlook",
  mp3: "audio-transcription",
  wav: "audio-transcription",
  m4a: "audio-transcription",
  flac: "audio-transcription"
};
var addonForFile = (name) => ADDONS_BY_EXTENSION[name.split(".").pop()?.toLowerCase() ?? ""] ?? null;
function parseImportUrl(value) {
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    throw new Error("Enter a valid web address, including http:// or https://.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Enter an HTTP or HTTPS web address.");
  const host = url.hostname.toLowerCase();
  const youtube = host === "youtu.be" || ["youtube.com", "youtube-nocookie.com"].some(
    (domain) => host === domain || host.endsWith(`.${domain}`)
  );
  return { href: url.href, youtube };
}

// src/engines.ts
var ENGINES = {
  markitdown: {
    name: "MarkItDown",
    description: "Default general converter.",
    helper: "Best default for general file conversion.",
    package: "markitdown==0.1.6",
    executable: "markitdown"
  },
  docling: {
    name: "Docling",
    description: "Optional multi-format converter with strong PDF layout, OCR, tables, images, Office, email, EPUB, audio, and structured export support.",
    helper: "Try for complex PDFs, scanned documents, tables, images, Office files, emails, EPUB, audio, or when structured output may help.",
    package: "docling==2.108.0",
    executable: "docling"
  },
  marker: {
    name: "Marker",
    description: "Optional advanced converter for PDFs, images, Office files, HTML, EPUB, tables, forms, equations, and technical documents.",
    helper: "Try for PDFs, images, Office files, HTML, EPUB, equations, forms, tables, extracted images, or technical documents.",
    package: "marker-pdf==1.10.2",
    executable: "marker_single"
  }
};
function packageFor(engine, addons = []) {
  const spec = ENGINES[engine].package;
  if (engine !== "markitdown" || !addons.length) return spec;
  const version = spec.indexOf("==");
  return `${spec.slice(0, version)}[${addons.join(",")}]${spec.slice(version)}`;
}
function readEngines(value) {
  if (!Array.isArray(value)) return null;
  const engines = value.filter((engine) => typeof engine === "string" && engine in ENGINES);
  return engines.length === value.length ? engines : null;
}
function markdownOutputFor(paths, sourceStem) {
  const markdown = paths.filter((path) => path.toLowerCase().endsWith(".md")).sort();
  const expected = `${sourceStem}.md`.toLowerCase();
  const match = markdown.find((path) => path.split(/[\\/]/).pop()?.toLowerCase() === expected);
  if (match || markdown.length < 2) return match ?? markdown[0] ?? null;
  throw new Error(`Multiple Markdown outputs produced: ${markdown.join(", ")}`);
}
function recommendationForFile(name) {
  const extension = name.split(".").pop()?.toLowerCase();
  if (extension === "pdf") return "PDF: MarkItDown is a good default; try Docling for layout, tables, columns, scans, OCR, or images; try Marker for equations, forms, tables, images, or technical documents.";
  if (["docx", "pptx", "xlsx", "html", "epub"].includes(extension ?? "")) return "MarkItDown is the default; Docling or Marker may preserve complex document structure better.";
  if (["png", "jpg", "jpeg", "tiff", "bmp", "webp"].includes(extension ?? "")) return "Try Docling or Marker when this image needs OCR or layout-aware conversion.";
  return "MarkItDown is recommended for this file type.";
}

// src/output.ts
var IMAGE_TYPES = {
  png: "png",
  jpeg: "jpg",
  jpg: "jpg",
  gif: "gif",
  bmp: "bmp",
  tiff: "tiff",
  webp: "webp"
};
function processMarkdown(markdown, source, noteName2, engine = "markitdown") {
  const images = [];
  const body = markdown.replace(
    /!\[([^\]]*)\]\(data:image\/([^;,]+);base64,([A-Za-z0-9+/=\s]+)\)/g,
    (original, alt, type, data) => {
      const extension = IMAGE_TYPES[type.toLowerCase()];
      if (!extension) return original;
      const bytes = Buffer.from(data.replace(/\s/g, ""), "base64");
      if (!bytes.length) return original;
      const path = `${noteName2}-assets/image-${String(images.length + 1).padStart(3, "0")}.${extension}`;
      images.push({ path, bytes });
      return `![${alt}](${path})`;
    }
  );
  const frontmatter = `---
source: ${JSON.stringify(source)}
converted: ${JSON.stringify((/* @__PURE__ */ new Date()).toISOString())}
converter: sourcedown
conversion_engine: ${engine}
---

`;
  return { markdown: `${frontmatter}${body.trim()}
`, images };
}
function numberedPath(folder, name, number) {
  return `${folder ? `${folder}/` : ""}${name}${number === 1 ? "" : `-${number}`}.md`;
}
function noteName(value) {
  const name = value.trim().replace(/\.md$/i, "");
  const error = noteNameError(name);
  if (error) throw new Error(error);
  return name;
}
function noteNameError(value) {
  const name = value.trim().replace(/\.md$/i, "");
  if (!name || name === "." || name === "..") return "Enter a note name.";
  if (/[\u0000-\u001f<>:"/\\|?*]/.test(name)) return 'Note names cannot contain < > : " / \\ | ? * or control characters.';
  if (/[. ]$/.test(name)) return "Note names cannot end with a period or space.";
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name)) return `"${name}" is reserved by Windows. Choose another name.`;
  return null;
}

// src/installer.ts
var import_node_child_process = require("node:child_process");
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");
var import_node_util = require("node:util");

// src/python.ts
function pythonCandidates(configured, platform) {
  const common = platform === "win32" ? ["py", "python", "python3"] : [
    "python3",
    "python",
    "/opt/homebrew/bin/python3",
    "/usr/local/bin/python3",
    ...["3.14", "3.13", "3.12", "3.11", "3.10"].map(
      (version) => `/Library/Frameworks/Python.framework/Versions/${version}/bin/python3`
    )
  ];
  return [...new Set([configured.trim(), ...common].filter(Boolean))];
}

// src/settings.ts
var ADDONS = {
  "audio-transcription": "Audio transcription",
  docx: "Word (DOCX)",
  outlook: "Outlook messages",
  pdf: "PDF",
  pptx: "PowerPoint (PPTX)",
  xls: "Excel (XLS)",
  xlsx: "Excel (XLSX)",
  "youtube-transcription": "YouTube transcription"
};
var DEFAULT_ADDONS = ["docx", "pdf", "pptx", "xlsx"];
var DEFAULT_SETTINGS = {
  pythonCommand: "python3",
  outputFolder: "SourceDown",
  addons: Object.fromEntries(Object.keys(ADDONS).map((addon) => [addon, DEFAULT_ADDONS.includes(addon)])),
  installedAddons: null,
  engines: { markitdown: true, docling: false, marker: false },
  installedEngines: null
};
var isRecord = (value) => typeof value === "object" && value !== null;
var isAddon = (value) => typeof value === "string" && value in ADDONS;
function readAddons(value) {
  if (!Array.isArray(value) || !value.every(isAddon)) return null;
  return value;
}
function settingsFromData(loaded) {
  const saved = isRecord(loaded) ? loaded : {};
  const addons = { ...DEFAULT_SETTINGS.addons };
  if (isRecord(saved.addons)) {
    for (const addon of Object.keys(ADDONS)) {
      if (typeof saved.addons[addon] === "boolean") addons[addon] = saved.addons[addon];
    }
  }
  return {
    pythonCommand: typeof saved.pythonCommand === "string" ? saved.pythonCommand : DEFAULT_SETTINGS.pythonCommand,
    outputFolder: typeof saved.outputFolder === "string" ? saved.outputFolder : DEFAULT_SETTINGS.outputFolder,
    addons,
    installedAddons: readAddons(saved.installedAddons),
    engines: {
      markitdown: isRecord(saved.engines) && typeof saved.engines.markitdown === "boolean" ? saved.engines.markitdown : true,
      docling: isRecord(saved.engines) && typeof saved.engines.docling === "boolean" ? saved.engines.docling : false,
      marker: isRecord(saved.engines) && typeof saved.engines.marker === "boolean" ? saved.engines.marker : false
    },
    installedEngines: readEngines(saved.installedEngines)
  };
}
async function loadSettings(plugin) {
  return settingsFromData(await plugin.loadData());
}

// src/install-state.ts
var SUPPORTED_PYTHON_CHECK = ["-c", "import sys; assert sys.version_info >= (3, 10)"];
function selectionsChanged(settings, addons, engines) {
  return settings.installedAddons === null || addons.some((addon) => !settings.installedAddons?.includes(addon)) || settings.installedEngines === null || engines.some((engine) => !settings.installedEngines?.includes(engine));
}

// src/installer.ts
var exec = (0, import_node_util.promisify)(import_node_child_process.execFile);
var SetupError = class extends Error {
  constructor(message, pythonMissing = false) {
    super(message);
    this.pythonMissing = pythonMissing;
  }
  pythonMissing;
};
var appDataRoot = () => {
  if (process.platform === "win32") {
    if (process.env.LOCALAPPDATA) return process.env.LOCALAPPDATA;
    if (process.env.USERPROFILE) return (0, import_node_path.join)(process.env.USERPROFILE, "AppData", "Local");
    throw new Error("Could not find a local app data folder. Set LOCALAPPDATA or USERPROFILE and try again.");
  }
  if (process.platform === "darwin") {
    if (process.env.HOME) return (0, import_node_path.join)(process.env.HOME, "Library", "Application Support");
    throw new Error("Could not find a local app data folder. Set HOME and try again.");
  }
  if (process.env.XDG_DATA_HOME) return process.env.XDG_DATA_HOME;
  if (process.env.HOME) return (0, import_node_path.join)(process.env.HOME, ".local", "share");
  throw new Error("Could not find a local app data folder. Set XDG_DATA_HOME or HOME and try again.");
};
var Installer = class {
  constructor(plugin) {
    this.plugin = plugin;
  }
  plugin;
  get appDirectory() {
    return (0, import_node_path.join)(appDataRoot(), "SourceDown");
  }
  get stateFile() {
    return (0, import_node_path.join)(this.appDirectory, "state.json");
  }
  get venvDirectory() {
    return (0, import_node_path.join)(this.appDirectory, ".venv");
  }
  get venvPython() {
    return (0, import_node_path.join)(this.venvDirectory, process.platform === "win32" ? "Scripts" : "bin", process.platform === "win32" ? "python.exe" : "python");
  }
  executable(engine) {
    return (0, import_node_path.join)(
      this.venvDirectory,
      process.platform === "win32" ? "Scripts" : "bin",
      process.platform === "win32" ? `${ENGINES[engine].executable}.exe` : ENGINES[engine].executable
    );
  }
  loadSharedSelections() {
    try {
      const state = JSON.parse((0, import_node_fs.readFileSync)(this.stateFile, "utf8"));
      if (!isRecord(state)) return;
      this.plugin.settings.installedAddons = readAddons(state.installedAddons) ?? this.plugin.settings.installedAddons;
      this.plugin.settings.installedEngines = readEngines(state.installedEngines) ?? this.plugin.settings.installedEngines;
    } catch {
    }
  }
  async installOrUpdate(progress) {
    const release = this.acquireLock();
    try {
      const engines = Object.keys(ENGINES).filter((engine) => this.plugin.settings.engines[engine]);
      if (!engines.length) throw new Error("Enable at least one conversion engine.");
      progress("Looking for Python 3.10 or newer\u2026");
      const python = await this.findPython();
      progress("Creating or checking the private environment\u2026");
      await this.ensureVenv(python, progress);
      const addons = Object.keys(ADDONS).filter((addon) => this.plugin.settings.addons[addon]);
      const packages = engines.map((engine) => packageFor(engine, engine === "markitdown" ? addons : []));
      progress(`Installing ${engines.map((engine) => ENGINES[engine].name).join(", ")}\u2026`);
      await exec(this.venvPython, ["-m", "pip", "install", "--upgrade", ...packages], {
        maxBuffer: 20 * 1024 * 1024,
        timeout: 20 * 6e4
      });
      await this.setInstalledSelections(
        [.../* @__PURE__ */ new Set([...this.plugin.settings.installedAddons ?? [], ...addons])],
        [.../* @__PURE__ */ new Set([...this.plugin.settings.installedEngines ?? [], ...engines])]
      );
    } finally {
      release();
    }
  }
  async detectPython() {
    for (const candidate of pythonCandidates(this.plugin.settings.pythonCommand, process.platform)) {
      try {
        const { stdout } = await exec(
          candidate,
          ["-c", "import sys; assert sys.version_info >= (3, 10); print('.'.join(map(str, sys.version_info[:3])))"],
          { timeout: 1e4 }
        );
        return { command: candidate, version: stdout.trim() };
      } catch {
        continue;
      }
    }
    return null;
  }
  selectionsChanged() {
    const addons = Object.keys(ADDONS).filter((addon) => this.plugin.settings.addons[addon]);
    const engines = Object.keys(ENGINES).filter((engine) => this.plugin.settings.engines[engine]);
    return selectionsChanged(this.plugin.settings, addons, engines);
  }
  async status() {
    const python = await this.detectPython();
    const selected = Object.keys(ENGINES).filter((engine) => this.plugin.settings.engines[engine]);
    if (!selected.length) return { ready: false, text: "Setup required: enable at least one conversion engine." };
    const versions = /* @__PURE__ */ new Map();
    for (const engine of selected) {
      try {
        const distribution = ENGINES[engine].package.split(/[=[\]]/)[0];
        const { stdout } = await exec(this.venvPython, ["-c", `import importlib.metadata; print(importlib.metadata.version("${distribution}"))`], { timeout: 1e4 });
        versions.set(engine, stdout.trim());
      } catch {
      }
    }
    const missing = selected.filter((engine) => !versions.has(engine));
    if (!python && !versions.size) return { ready: false, text: "Setup required: Python 3.10+ and the selected conversion engines were not found." };
    if (missing.length) return { ready: false, text: `Setup required: ${missing.map((engine) => ENGINES[engine].name).join(", ")} ${missing.length === 1 ? "is" : "are"} not installed.` };
    const names = selected.map((engine) => `${ENGINES[engine].name} ${versions.get(engine)}`).join(", ");
    if (!python) return { ready: false, text: `${names} installed. Python 3.10+ is needed for installs and updates.` };
    const outdated = selected.filter((engine) => versions.get(engine) !== ENGINES[engine].package.split("==")[1]);
    if (outdated.length) {
      return { ready: false, text: `${names} installed. Apply changes to update ${outdated.map((engine) => ENGINES[engine].name).join(", ")}.` };
    }
    const selectedAddons = Object.keys(ADDONS).filter((addon) => this.plugin.settings.addons[addon]);
    const unappliedAddons = selectedAddons.filter((addon) => !this.plugin.settings.installedAddons?.includes(addon));
    if (this.plugin.settings.engines.markitdown && unappliedAddons.length) {
      return { ready: false, text: `${names} installed. Apply changes to add ${unappliedAddons.map((addon) => ADDONS[addon]).join(", ")}.` };
    }
    return { ready: true, text: `Ready: Python ${python.version} \xB7 ${names}` };
  }
  acquireLock() {
    const path = (0, import_node_path.join)(this.appDirectory, "install.lock");
    (0, import_node_fs.mkdirSync)(this.appDirectory, { recursive: true });
    try {
      (0, import_node_fs.mkdirSync)(path);
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      if (Date.now() - (0, import_node_fs.statSync)(path).mtimeMs < 25 * 6e4) {
        throw new Error("Another SourceDown vault is applying converter changes. Wait for it to finish, then try again.", { cause: error });
      }
      (0, import_node_fs.rmSync)(path, { recursive: true, force: true });
      (0, import_node_fs.mkdirSync)(path);
    }
    return () => (0, import_node_fs.rmSync)(path, { recursive: true, force: true });
  }
  async findPython() {
    const found = await this.detectPython();
    if (!found) throw new SetupError("Python 3.10 or newer was not found. Install Python, then click Apply changes again.", true);
    this.plugin.settings.pythonCommand = found.command;
    await this.plugin.saveData(this.plugin.settings);
    return found.command;
  }
  async ensureVenv(python, progress) {
    if (!(0, import_node_fs.existsSync)(this.venvDirectory)) {
      await exec(python, ["-m", "venv", this.venvDirectory], { timeout: 12e4 });
      return;
    }
    try {
      await exec(this.venvPython, [...SUPPORTED_PYTHON_CHECK], { timeout: 1e4 });
    } catch {
      progress("Existing environment is unsupported or incomplete. Rebuilding it\u2026");
      (0, import_node_fs.rmSync)(this.venvDirectory, { recursive: true, force: true });
      await exec(python, ["-m", "venv", this.venvDirectory], { timeout: 12e4 });
    }
  }
  async setInstalledSelections(addons, engines) {
    this.plugin.settings.installedAddons = addons;
    this.plugin.settings.installedEngines = engines;
    (0, import_node_fs.mkdirSync)(this.appDirectory, { recursive: true });
    const temporary = `${this.stateFile}.tmp`;
    (0, import_node_fs.writeFileSync)(temporary, `${JSON.stringify({ installedAddons: addons, installedEngines: engines }, null, 2)}
`);
    (0, import_node_fs.renameSync)(temporary, this.stateFile);
    await this.plugin.saveData(this.plugin.settings);
  }
};

// src/settings-tab.ts
var import_electron = require("electron");
var import_obsidian = require("obsidian");
var SourceDownSettingTab = class extends import_obsidian.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  plugin;
  display() {
    this.containerEl.empty();
    new import_obsidian.Setting(this.containerEl).setName("Output folder").setDesc("Converted notes from the SourceDown panel are saved here.").addText(
      (text) => text.setPlaceholder("Vault root").setValue(this.plugin.settings.outputFolder).onChange(async (value) => {
        this.plugin.settings.outputFolder = (0, import_obsidian.normalizePath)(value).split("/").filter((part) => part && part !== "." && part !== "..").join("/");
        await this.plugin.saveData(this.plugin.settings);
      })
    );
    new import_obsidian.Setting(this.containerEl).setName("Conversion engines").setHeading();
    this.containerEl.createEl("p", {
      text: "Choose the converters you want available, then apply the selection. MarkItDown is the simplest default.",
      cls: "setting-item-description"
    });
    const status = new import_obsidian.Setting(this.containerEl).setName("Installed converters").setDesc("Checking locally\u2026");
    status.settingEl.addClass("sourcedown-status");
    status.addButton((button) => button.setButtonText("Refresh").onClick(() => void this.refreshStatus(status)));
    const installer = new import_obsidian.Setting(this.containerEl).setName("Apply converter selection");
    status.settingEl.remove();
    installer.settingEl.remove();
    for (const [engine, details] of Object.entries(ENGINES)) {
      new import_obsidian.Setting(this.containerEl).setName(engine === "markitdown" ? "MarkItDown (recommended)" : details.name).setDesc(details.description).addToggle(
        (toggle) => toggle.setValue(this.plugin.settings.engines[engine]).onChange((value) => {
          void (async () => {
            this.plugin.settings.engines[engine] = value;
            await this.plugin.saveData(this.plugin.settings);
            this.updateInstallState(installer);
          })();
        })
      );
    }
    installer.settingEl.addClass("sourcedown-install");
    installer.addButton(
      (button) => button.setButtonText("Apply changes").setCta().onClick(() => {
        button.setDisabled(true).setButtonText("Installing\u2026");
        void this.plugin.installOrUpdate((message) => {
          installer.setDesc(message);
        }).then(() => {
          new import_obsidian.Notice("Converter selection applied.");
          return this.refreshStatus(status);
        }).then(() => {
          this.updateInstallState(installer);
        }).catch((error) => {
          installer.setDesc(error instanceof Error ? error.message : String(error));
          new import_obsidian.Notice("Conversion engine installation failed. See settings for details.", 8e3);
        }).finally(() => {
          button.setDisabled(false).setButtonText("Apply changes");
        });
      })
    );
    this.containerEl.append(installer.settingEl, status.settingEl);
    this.updateInstallState(installer);
    void this.refreshStatus(status);
    const advanced = this.containerEl.createEl("details", { cls: "sourcedown-advanced" });
    advanced.createEl("summary", { text: "Advanced settings" });
    const advancedContent = advanced.createDiv();
    new import_obsidian.Setting(advancedContent).setName("Python command").setDesc("Usually no change is needed. SourceDown automatically finds Python 3.10 or newer.").addText(
      (text) => text.setValue(this.plugin.settings.pythonCommand).onChange((value) => {
        void (async () => {
          this.plugin.settings.pythonCommand = value.trim();
          await this.plugin.saveData(this.plugin.settings);
        })();
      })
    ).addButton(
      (button) => button.setButtonText("Get Python").onClick(() => {
        void import_electron.shell.openExternal("https://www.python.org/downloads/");
      })
    );
    new import_obsidian.Setting(advancedContent).setName("MarkItDown format support").setDesc("PDF, DOCX, PPTX, and XLSX are enabled by default. Other formats are opt-in. Apply changes after editing.");
    for (const [addon, label] of Object.entries(ADDONS)) {
      new import_obsidian.Setting(advancedContent).setName(label).addToggle(
        (toggle) => toggle.setValue(this.plugin.settings.addons[addon]).onChange((value) => {
          void (async () => {
            this.plugin.settings.addons[addon] = value;
            await this.plugin.saveData(this.plugin.settings);
            this.updateInstallState(installer);
          })();
        })
      );
    }
  }
  async refreshStatus(setting) {
    setting.setDesc("Checking locally\u2026");
    const status = await this.plugin.status();
    setting.setDesc(status.text);
    setting.settingEl.toggleClass("is-ready", status.ready);
    setting.settingEl.toggleClass("needs-setup", !status.ready);
  }
  updateInstallState(setting) {
    const selected = Object.keys(ENGINES).filter((engine) => this.plugin.settings.engines[engine]).map((engine) => ENGINES[engine].name);
    setting.setDesc(
      !selected.length ? "Choose at least one converter." : this.plugin.selectionsChanged() ? `Not applied: ${selected.join(", ")}.` : `Ready: ${selected.join(", ")}.`
    );
    setting.settingEl.toggleClass("has-changes", this.plugin.selectionsChanged());
  }
};

// src/main.ts
var exec2 = (0, import_node_util2.promisify)(import_node_child_process2.execFile);
var CONVERSION_TIMEOUT = 10 * 6e4;
var MAX_OUTPUT_BYTES = 100 * 1024 * 1024;
var processError = (message, code) => Object.assign(new Error(message), { code });
function runToFile(command, args, path) {
  return new Promise((resolve, reject) => {
    const output = (0, import_node_fs2.openSync)(path, "w");
    const child = (0, import_node_child_process2.spawn)(command, args);
    let bytes = 0;
    let stderr = "";
    let failure = null;
    let outputClosed = false;
    const timer = setTimeout(() => {
      failure = processError("Conversion timed out.", "ETIMEDOUT");
      child.kill();
    }, CONVERSION_TIMEOUT);
    child.stdout.on("data", (chunk) => {
      bytes += chunk.length;
      if (bytes > MAX_OUTPUT_BYTES) {
        failure = processError("Conversion output was too large.", "ERR_CHILD_PROCESS_STDIO_MAXBUFFER");
        child.kill();
      } else {
        try {
          (0, import_node_fs2.writeSync)(output, chunk);
        } catch (error) {
          failure = error instanceof Error ? error : new Error(String(error));
          child.kill();
        }
      }
    });
    child.stderr.on("data", (chunk) => {
      if (stderr.length < 1024 * 1024) stderr += chunk.toString();
    });
    child.on("error", (error) => {
      failure = error;
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      let closeFailure = null;
      if (!outputClosed) {
        outputClosed = true;
        try {
          (0, import_node_fs2.closeSync)(output);
        } catch (error) {
          closeFailure = error instanceof Error ? error : new Error(String(error));
        }
      }
      if (failure || closeFailure) reject(failure ?? closeFailure ?? new Error("Conversion failed."));
      else if (code) reject(new Error(stderr.trim() || `Converter exited with code ${code}.`));
      else resolve();
    });
  });
}
function destinationPreview(folder, name) {
  const baseName = name.trim().replace(/\.md$/i, "") || "\u2026";
  return `Creates: ${numberedPath(folder, baseName, 1)} (duplicates may become ${numberedPath(folder, baseName, 2)})`;
}
var SourceDownPlugin = class extends import_obsidian2.Plugin {
  settings = DEFAULT_SETTINGS;
  installer = new Installer(this);
  async onload() {
    this.settings = await loadSettings(this);
    this.installer.loadSharedSelections();
    this.addRibbonIcon("file-down", "Open SourceDown", () => this.openConverter());
    this.addCommand({ id: "open-converter", name: "Open converter", callback: () => this.openConverter() });
    this.registerEvent(
      this.app.workspace.on("file-menu", (menu, file) => {
        if (!(file instanceof import_obsidian2.TFile) || file.extension === "md") return;
        menu.addItem(
          (item) => item.setTitle("Convert to Markdown").setIcon("file-down").onClick(
            () => new NameModal(
              this.app,
              file.basename,
              `The note will be created beside ${file.name}. Duplicate names may be numbered.`,
              (name) => this.run(() => this.convertVaultFile(file, name))
            ).open()
          )
        );
      })
    );
    this.addSettingTab(new SourceDownSettingTab(this.app, this));
  }
  async installOrUpdate(progress) {
    await this.installer.installOrUpdate(progress);
  }
  openConverter() {
    new ConvertModal(this.app, this).open();
  }
  selectionsChanged() {
    return this.installer.selectionsChanged();
  }
  conversionEngines() {
    return (this.settings.installedEngines ?? ["markitdown"]).filter((engine) => this.settings.engines[engine]);
  }
  async status() {
    return this.installer.status();
  }
  async convertVaultFile(file, name = file.basename, engine = "markitdown") {
    await this.ensureReady(engine, addonForFile(file.name));
    const adapter = this.app.vault.adapter;
    if (!(adapter instanceof import_obsidian2.FileSystemAdapter)) throw new Error("SourceDown requires a local vault.");
    await this.convert(adapter.getFullPath(file.path), noteName(name), file.parent?.path ?? "", file.path, engine);
  }
  async convertExternalFile(file, name, engine) {
    await this.ensureReady(engine, addonForFile(file.name));
    const source = import_electron2.webUtils.getPathForFile(file);
    if (!source) throw new Error("Obsidian did not provide a local path for this file.");
    await this.convert(source, noteName(name), this.settings.outputFolder, file.name, engine);
  }
  async convertUrl(value, name) {
    const url = parseImportUrl(value);
    await this.ensureReady("markitdown", url.youtube ? "youtube-transcription" : null);
    await this.convert(url.href, noteName(name), this.settings.outputFolder);
  }
  async run(action) {
    try {
      await action();
      return true;
    } catch (error) {
      if (error instanceof SetupError) new SetupModal(this.app, error.message, error.pythonMissing).open();
      else if (error instanceof Error) new ConversionErrorModal(this.app, error.message, error.stack ?? error.message).open();
      else new import_obsidian2.Notice(String(error), 8e3);
      return false;
    }
  }
  async ensureReady(engine, addonName = null) {
    try {
      await exec2(this.installer.executable(engine), ["--help"], { timeout: 1e4 });
    } catch {
      const python = await this.installer.detectPython();
      throw new SetupError(
        python ? `${ENGINES[engine].name} is not installed. Enable it in SourceDown settings and choose Apply changes.` : `Python 3.10 or newer was not found. Install Python, then open SourceDown settings and install ${ENGINES[engine].name}.`,
        !python
      );
    }
    if (engine === "markitdown" && addonName && isAddon(addonName) && !this.settings.installedAddons?.includes(addonName)) {
      throw new SetupError(`${ADDONS[addonName]} is not installed. Enable it in SourceDown settings, then choose Apply changes.`);
    }
  }
  async convert(source, name, folder, sourceLabel = source, engine = "markitdown") {
    const notice = new import_obsidian2.Notice(`Converting ${source.startsWith("http") ? source : (0, import_node_path2.parse)(source).base}\u2026`, 0);
    let target = null;
    try {
      const stdout = await this.convertToMarkdown(source, engine);
      await this.ensureFolder(folder);
      let number = 1;
      let processed = processMarkdown(stdout, sourceLabel, (0, import_node_path2.parse)(numberedPath(folder, name, number)).name, engine);
      while (!target) {
        const candidate = (0, import_obsidian2.normalizePath)(numberedPath(folder, name, number));
        if (await this.app.vault.adapter.exists(candidate) || await this.app.vault.adapter.exists(candidate.replace(/\.md$/i, "-assets"))) {
          number++;
          processed = processMarkdown(stdout, sourceLabel, (0, import_node_path2.parse)(numberedPath(folder, name, number)).name, engine);
          continue;
        }
        try {
          await this.app.vault.create(candidate, processed.markdown);
          target = candidate;
        } catch (error) {
          if (!await this.app.vault.adapter.exists(candidate)) throw error;
          number++;
          processed = processMarkdown(stdout, sourceLabel, (0, import_node_path2.parse)(numberedPath(folder, name, number)).name, engine);
        }
      }
      for (const image of processed.images) {
        await this.ensureFolder((0, import_obsidian2.normalizePath)(`${folder ? `${folder}/` : ""}${(0, import_node_path2.parse)(image.path).dir}`));
        const path = (0, import_obsidian2.normalizePath)(`${folder ? `${folder}/` : ""}${image.path}`);
        await this.app.vault.createBinary(path, Uint8Array.from(image.bytes).buffer);
      }
      const file = this.app.vault.getAbstractFileByPath(target);
      if (!(file instanceof import_obsidian2.TFile)) throw new Error(`Could not open created note: ${target}`);
      await this.app.workspace.getLeaf(false).openFile(file);
      notice.setMessage(`Created ${target}`);
      window.setTimeout(() => notice.hide(), 4e3);
    } catch (error) {
      notice.hide();
      if (target) {
        const assets = this.app.vault.getAbstractFileByPath(target.replace(/\.md$/i, "-assets"));
        if (assets) await this.app.vault.delete(assets, true);
        const file = this.app.vault.getAbstractFileByPath(target);
        if (file instanceof import_obsidian2.TFile) await this.app.vault.delete(file);
      }
      if (error.code === "ENOENT") {
        throw new Error(`${ENGINES[engine].name} is not installed. Install it from plugin settings.`, { cause: error });
      }
      if (error instanceof Error && "killed" in error && error.killed || error.code === "ETIMEDOUT") {
        throw new Error(`${ENGINES[engine].name} timed out after 10 minutes. Try a smaller file or another converter.`, { cause: error });
      }
      if (error.code === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER") {
        throw new Error(`${ENGINES[engine].name} produced more than 100 MB of output. Try a smaller file or another converter.`, { cause: error });
      }
      throw error;
    }
  }
  async convertToMarkdown(source, engine) {
    if (engine === "markitdown") {
      const output2 = (0, import_node_fs2.mkdtempSync)((0, import_node_path2.join)((0, import_node_os.tmpdir)(), "sourcedown-"));
      const path = (0, import_node_path2.join)(output2, "output.md");
      try {
        await runToFile(this.installer.executable(engine), ["--keep-data-uris", source], path);
        return (0, import_node_fs2.readFileSync)(path, "utf8");
      } finally {
        (0, import_node_fs2.rmSync)(output2, { recursive: true, force: true });
      }
    }
    const output = (0, import_node_fs2.mkdtempSync)((0, import_node_path2.join)((0, import_node_os.tmpdir)(), "sourcedown-"));
    try {
      const args = engine === "docling" ? [source, "--to", "markdown", "--image-export-mode", "embedded", "--output", output] : [source, "--output_dir", output, "--output_format", "markdown"];
      await exec2(this.installer.executable(engine), args, { maxBuffer: MAX_OUTPUT_BYTES, timeout: CONVERSION_TIMEOUT });
      const markdown = markdownOutputFor((0, import_node_fs2.readdirSync)(output, { recursive: true }).map(String), (0, import_node_path2.parse)(source).name);
      if (!markdown) throw new Error(`${ENGINES[engine].name} did not produce Markdown output.`);
      const path = (0, import_node_path2.join)(output, markdown);
      if ((0, import_node_fs2.statSync)(path).size > MAX_OUTPUT_BYTES) {
        throw new Error(`${ENGINES[engine].name} produced more than 100 MB of Markdown. Try a smaller file or another converter.`);
      }
      return (0, import_node_fs2.readFileSync)(path, "utf8");
    } finally {
      (0, import_node_fs2.rmSync)(output, { recursive: true, force: true });
    }
  }
  async ensureFolder(path) {
    let current = "";
    for (const part of (0, import_obsidian2.normalizePath)(path).split("/").filter(Boolean)) {
      current = current ? `${current}/${part}` : part;
      const existing = this.app.vault.getAbstractFileByPath(current);
      if (existing instanceof import_obsidian2.TFile) throw new Error(`Cannot create output folder "${path}": "${current}" is already a file.`);
      if (!existing) await this.app.vault.createFolder(current);
    }
  }
};
var ConvertModal = class extends import_obsidian2.Modal {
  constructor(app, plugin) {
    super(app);
    this.plugin = plugin;
  }
  plugin;
  onOpen() {
    this.contentEl.createEl("h2", { text: "SourceDown" });
    this.contentEl.createEl("p", {
      text: `Import into ${this.plugin.settings.outputFolder || "the vault root"} as a Markdown note.`
    });
    const filePanel = this.contentEl.createDiv("sourcedown-panel");
    const fileField = filePanel.createDiv("sourcedown-field");
    fileField.createEl("label", { text: "Choose a file", attr: { for: "sourcedown-file" } });
    const input = fileField.createEl("input", { type: "file", attr: { id: "sourcedown-file" } });
    const nameField = filePanel.createDiv("sourcedown-field");
    nameField.createEl("label", { text: "Note name", attr: { for: "sourcedown-name" } });
    const name = nameField.createEl("input", { type: "text", attr: { id: "sourcedown-name" } });
    const engineField = filePanel.createDiv("sourcedown-field");
    engineField.createEl("label", { text: "Converter", attr: { for: "sourcedown-engine" } });
    const engine = engineField.createEl("select", { attr: { id: "sourcedown-engine" } });
    const availableEngines = this.plugin.conversionEngines();
    for (const value of availableEngines) {
      engine.createEl("option", { value, text: ENGINES[value].name });
    }
    if (!availableEngines.length) {
      engine.createEl("option", { text: "Set up a converter in settings" });
      engine.disabled = true;
    }
    const helper = engineField.createEl("small");
    const recommendation = engineField.createEl("small");
    const destination = filePanel.createEl("small", { cls: "sourcedown-destination" });
    const nameError = filePanel.createEl("small", { cls: "sourcedown-error" });
    const convert = filePanel.createEl("button", { text: "Convert file", cls: "mod-cta" });
    convert.disabled = true;
    let convertingFile = false;
    const updateDestination = () => {
      const error = noteNameError(name.value);
      convert.disabled = convertingFile || !availableEngines.length || !input.files?.[0] || Boolean(error);
      nameError.setText(error ?? "");
      destination.setText(destinationPreview(this.plugin.settings.outputFolder, name.value));
    };
    const updateEngineHelp = () => {
      const selected = ENGINES[engine.value];
      helper.setText(selected?.helper ?? "Open SourceDown settings, choose a converter, and apply the selection.");
      recommendation.setText(input.files?.[0] ? recommendationForFile(input.files[0].name) : "MarkItDown is recommended for most files.");
    };
    input.addEventListener("change", () => {
      const file = input.files?.[0];
      if (file) name.value = (0, import_node_path2.parse)(file.name).name;
      updateDestination();
      updateEngineHelp();
    });
    name.addEventListener("input", updateDestination);
    convert.addEventListener("click", () => {
      void (async () => {
        const file = input.files?.[0];
        if (!file || convertingFile) return;
        convertingFile = true;
        updateDestination();
        try {
          await this.plugin.run(() => this.plugin.convertExternalFile(file, name.value, engine.value));
        } finally {
          convertingFile = false;
          updateDestination();
        }
      })();
    });
    engine.addEventListener("change", updateEngineHelp);
    updateDestination();
    updateEngineHelp();
    const selector = this.contentEl.createDiv("sourcedown-selector");
    this.contentEl.insertBefore(selector, filePanel);
    const fileButton = selector.createEl("button", { text: "File", attr: { "aria-pressed": "true" } });
    const linkButton = selector.createEl("button", { text: "Web link", attr: { "aria-pressed": "false" } });
    const linkPanel = this.contentEl.createDiv("sourcedown-panel");
    linkPanel.hidden = true;
    const row = linkPanel.createDiv("sourcedown-url");
    const url = row.createEl("input", { type: "url", placeholder: "https://example.com", attr: { "aria-label": "Web address" } });
    const urlName = row.createEl("input", { type: "text", placeholder: "Note name", attr: { "aria-label": "Note name" } });
    urlName.value = `web-${Date.now()}`;
    const convertUrl = row.createEl("button", { text: "Convert", cls: "mod-cta" });
    const urlError = linkPanel.createEl("small", { cls: "sourcedown-error" });
    const urlDestination = linkPanel.createEl("small", { cls: "sourcedown-destination" });
    let convertingUrl = false;
    let urlTouched = false;
    const updateUrlDestination = () => {
      let error = noteNameError(urlName.value);
      if (!error) {
        try {
          parseImportUrl(url.value);
        } catch (reason) {
          error = reason instanceof Error ? reason.message : String(reason);
        }
      }
      convertUrl.disabled = convertingUrl || Boolean(error);
      urlError.setText(urlTouched ? error ?? "" : "");
      urlDestination.setText(destinationPreview(this.plugin.settings.outputFolder, urlName.value));
    };
    convertUrl.addEventListener("click", () => {
      void (async () => {
        if (convertingUrl) return;
        convertingUrl = true;
        updateUrlDestination();
        try {
          await this.plugin.run(() => this.plugin.convertUrl(url.value, urlName.value));
        } finally {
          convertingUrl = false;
          updateUrlDestination();
        }
      })();
    });
    url.addEventListener("input", () => {
      urlTouched = true;
      updateUrlDestination();
    });
    url.addEventListener("blur", () => {
      urlTouched = true;
      updateUrlDestination();
    });
    urlName.addEventListener("input", updateUrlDestination);
    updateUrlDestination();
    const show = (link) => {
      filePanel.hidden = link;
      linkPanel.hidden = !link;
      fileButton.setAttribute("aria-pressed", String(!link));
      linkButton.setAttribute("aria-pressed", String(link));
    };
    fileButton.addEventListener("click", () => show(false));
    linkButton.addEventListener("click", () => show(true));
  }
};
var NameModal = class extends import_obsidian2.Modal {
  constructor(app, initialName, description, submit) {
    super(app);
    this.initialName = initialName;
    this.description = description;
    this.submit = submit;
  }
  initialName;
  description;
  submit;
  onOpen() {
    this.contentEl.createEl("h2", { text: "Choose note name" });
    this.contentEl.createEl("p", { text: this.description });
    const input = this.contentEl.createEl("input", { type: "text", value: this.initialName, cls: "sourcedown-name" });
    const error = this.contentEl.createEl("small", { cls: "sourcedown-error" });
    const convert = this.contentEl.createEl("button", { text: "Convert", cls: "mod-cta" });
    const validate = () => {
      const message = noteNameError(input.value);
      error.setText(message ?? "");
      convert.disabled = Boolean(message);
      return message;
    };
    convert.addEventListener("click", () => {
      void (async () => {
        if (validate()) return;
        convert.disabled = true;
        if (await this.submit(input.value)) this.close();
        else validate();
      })();
    });
    input.addEventListener("input", validate);
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") convert.click();
    });
    input.focus();
    input.select();
    validate();
  }
};
var SetupModal = class extends import_obsidian2.Modal {
  constructor(app, message, pythonMissing) {
    super(app);
    this.message = message;
    this.pythonMissing = pythonMissing;
  }
  message;
  pythonMissing;
  onOpen() {
    this.contentEl.createEl("h2", { text: "SourceDown needs setup" });
    this.contentEl.createEl("p", { text: this.message });
    this.contentEl.createEl("button", { text: "Copy details" }).addEventListener("click", () => {
      import_electron2.clipboard.writeText(this.message);
    });
    if (this.pythonMissing) {
      this.contentEl.createEl("button", { text: "Get Python", cls: "mod-cta" }).addEventListener("click", () => {
        void import_electron2.shell.openExternal("https://www.python.org/downloads/");
      });
    }
    this.contentEl.createEl("p", { text: "Then open Settings \u2192 Community plugins \u2192 SourceDown." });
  }
};
var ConversionErrorModal = class extends import_obsidian2.Modal {
  constructor(app, message, details) {
    super(app);
    this.message = message;
    this.details = details;
  }
  message;
  details;
  onOpen() {
    this.contentEl.createEl("h2", { text: "Conversion failed" });
    this.contentEl.createEl("p", { text: this.message });
    this.contentEl.createEl("button", { text: "Copy details", cls: "mod-cta" }).addEventListener("click", () => {
      import_electron2.clipboard.writeText(this.details);
    });
  }
};

/* nosourcemap */