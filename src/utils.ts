import * as fs from "fs";
import { join } from "path";
import {
  ColorThemeKind,
  ConfigurationChangeEvent,
  workspace,
  window,
  commands,
  extensions,
  ConfigurationTarget,
} from "vscode";
import { Configuration } from "./interface";
import { getWorkbench } from "./workbench";
import { getSyntax } from "./syntax";
import { getSemantic } from "./semantic";

export default class Utils {
  detectConfigChanges(
    event: ConfigurationChangeEvent,
    onConfigChange: () => void,
  ): void {
    if (event.affectsConfiguration("everforest")) {
      onConfigChange();
    }
  }
  getConfiguration(): Configuration {
    const workspaceConfiguration = workspace.getConfiguration("everforest");
    return {
      darkContrast: workspaceConfiguration.get<string>("darkContrast"),
      lightContrast: workspaceConfiguration.get<string>("lightContrast"),
      darkWorkbench: workspaceConfiguration.get<string>("darkWorkbench"),
      lightWorkbench: workspaceConfiguration.get<string>("lightWorkbench"),
      darkSelection: workspaceConfiguration.get<string>("darkSelection"),
      lightSelection: workspaceConfiguration.get<string>("lightSelection"),
      darkCursor: workspaceConfiguration.get<string>("darkCursor"),
      lightCursor: workspaceConfiguration.get<string>("lightCursor"),
      italicKeywords: workspaceConfiguration.get<boolean>("italicKeywords"),
      italicComments: workspaceConfiguration.get<boolean>("italicComments"),
      diagnosticTextBackgroundOpacity: workspaceConfiguration.get<string>(
        "diagnosticTextBackgroundOpacity",
      ),
      highContrast: workspaceConfiguration.get<boolean>("highContrast"),
      syncWithIconPack: workspaceConfiguration.get<boolean>("syncWithIconPack"),
    };
  }
  isDefaultConfiguration(configuration: Configuration): boolean {
    return (
      configuration.italicKeywords === false &&
      configuration.italicComments === true &&
      configuration.lightWorkbench === "material" &&
      configuration.darkWorkbench === "material" &&
      configuration.lightContrast === "medium" &&
      configuration.darkContrast === "medium" &&
      configuration.darkCursor === "white" &&
      configuration.lightCursor === "black" &&
      configuration.darkSelection === "grey" &&
      configuration.lightSelection === "grey" &&
      configuration.diagnosticTextBackgroundOpacity === "0%" &&
      configuration.highContrast === false &&
      configuration.syncWithIconPack === true
    );
  }
  getThemeData(configuration: Configuration) {
    return {
      dark: {
        name: "Everforest Dark",
        type: "dark",
        semanticHighlighting: true,
        semanticTokenColors: getSemantic(configuration, "dark"),
        colors: getWorkbench(configuration, "dark"),
        tokenColors: getSyntax(configuration, "dark"),
      },
      light: {
        name: "Everforest Light",
        type: "light",
        semanticHighlighting: true,
        semanticTokenColors: getSemantic(configuration, "light"),
        colors: getWorkbench(configuration, "light"),
        tokenColors: getSyntax(configuration, "light"),
      },
    };
  }
  isNewlyInstalled(): boolean {
    const flagPath = join(__dirname, "..", ".flag");
    if (!fs.existsSync(flagPath)) {
      this.writeFile(flagPath, "");
      return true;
    } else {
      return false;
    }
  }
  private async writeFile(path: string, data: unknown) {
    return new Promise((resolve, reject) => {
      fs.writeFile(path, JSON.stringify(data, null, 2), (err) =>
        err ? reject(err) : resolve("Success"),
      );
    });
  }
  private promptToReload() {
    const action = "Reload";
    window
      .showInformationMessage("Reload required.", action)
      .then((selectedAction) => {
        if (selectedAction === action) {
          commands.executeCommand("workbench.action.reloadWindow");
        }
      });
  }
  async generate(darkPath: string, lightPath: string, data: any) {
    this.writeFile(darkPath, data.dark).then(this.promptToReload);
    this.writeFile(lightPath, data.light);
  }
  private getActiveTheme(): string {
    // When window.autoDetectColorScheme is enabled, workbench.colorTheme is unreliable —
    // VS Code applies the preferred theme for the OS-mode but may not have written
    // workbench.colorTheme yet when onDidChangeActiveColorTheme fires. Read the correct
    // preferred theme directly from the workbench namespace by active theme kind instead.
    // (Approach validated against catppuccin/vscode utilities.ts)
    const workbench = workspace.getConfiguration("workbench");
    const autoDetect = workspace
      .getConfiguration("window")
      .get<boolean>("autoDetectColorScheme");
    if (autoDetect) {
      const preferredByKind: Record<number, string> = {
        [ColorThemeKind.Light]: "preferredLightColorTheme",
        [ColorThemeKind.Dark]: "preferredDarkColorTheme",
        [ColorThemeKind.HighContrastLight]: "preferredHighContrastLightColorTheme",
        [ColorThemeKind.HighContrast]: "preferredHighContrastColorTheme",
      };
      return workbench.get<string>(preferredByKind[window.activeColorTheme.kind]) ?? "";
    }
    return workbench.get<string>("colorTheme") ?? "";
  }
  syncToIconPack(): void {
    // Only syncs when Catppuccin Icons extension is installed, the user is already
    // using a Catppuccin icon theme, and an Everforest color theme is active.
    const iconExtId = "catppuccin.catppuccin-vsc-icons";
    if (!extensions.getExtension(iconExtId)) {
      return;
    }
    const themeToIconFlavor: Record<string, string> = {
      "Everforest Dark": "catppuccin-mocha",
      "Everforest Light": "catppuccin-latte",
    };
    const catppuccinIconThemes = new Set([
      "catppuccin-latte",
      "catppuccin-frappe",
      "catppuccin-macchiato",
      "catppuccin-mocha",
    ]);
    const activeTheme = this.getActiveTheme();
    const targetIconFlavor = themeToIconFlavor[activeTheme];
    if (!targetIconFlavor) {
      // Active color theme is not an Everforest theme — do nothing.
      return;
    }
    const currentIconTheme =
      workspace.getConfiguration("workbench").get<string>("iconTheme") ?? "";
    if (!catppuccinIconThemes.has(currentIconTheme)) {
      // User is not using a Catppuccin icon theme — do not override their choice.
      return;
    }
    if (currentIconTheme === targetIconFlavor) {
      // Already correct — avoid a redundant write.
      return;
    }
    workspace
      .getConfiguration("workbench")
      .update("iconTheme", targetIconFlavor, ConfigurationTarget.Global);
  }
}

