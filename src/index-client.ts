import { ExtensionContext, workspace, window } from "vscode";
import { join } from "path";
import Utils from "./utils";

export function activate(context: ExtensionContext) {
  const utils = new Utils();
  const config = utils.getConfiguration();

  context.subscriptions.push(
    // Regenerate theme files when user configuration changes.
    workspace.onDidChangeConfiguration((event) => {
      utils.detectConfigChanges(event, () => {
        utils.generate(
          join(__dirname, "..", "themes", "everforest-dark.json"),
          join(__dirname, "..", "themes", "everforest-light.json"),
          utils.getThemeData(utils.getConfiguration()),
        );
      });
      // When the user switches the VS Code color theme, sync the icon pack flavor.
      if (
        event.affectsConfiguration("workbench.colorTheme") &&
        config.syncWithIconPack
      ) {
        utils.syncToIconPack();
      }
    }),

    // Also sync when the active color theme changes programmatically
    // (e.g. OS dark-mode toggle with autoDetectColorScheme enabled).
    window.onDidChangeActiveColorTheme(() => {
      if (config.syncWithIconPack) {
        utils.syncToIconPack();
      }
    }),
  );

  // Regenerate theme files if it's newly installed but the user settings are not the default.
  if (
    utils.isNewlyInstalled() &&
    !utils.isDefaultConfiguration(config)
  ) {
    utils.generate(
      join(__dirname, "..", "themes", "everforest-dark.json"),
      join(__dirname, "..", "themes", "everforest-light.json"),
      utils.getThemeData(config),
    );
  }

  // Sync icon pack on activation in case the user already has a Catppuccin icon
  // theme active and the Everforest theme was switched before the extension loaded.
  if (config.syncWithIconPack) {
    utils.syncToIconPack();
  }
}

export function deactivate() {}

