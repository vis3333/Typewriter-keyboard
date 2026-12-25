import { AndroidProjectFile, BUILD_AND_CONFIG_FILES } from './buildAndConfig';
import { CORE_ENGINE_FILES } from './coreEngine';
import { UI_AND_APP_FILES } from './uiAndApp';
import { EXTRA_ANDROID_ENGINE_FILES, buildGeneratedSkinsKotlin } from './extraEngines';

export type { AndroidProjectFile };

const upgradedUiFiles = UI_AND_APP_FILES.map((file) => {
  if (file.path === 'app/src/main/java/com/typecraft/ime/theme/KeyboardThemes.kt') {
    return {
      ...file,
      description: 'Contains all 54 curated skins across Vintage, iOS Liquid Glass, Android Material You, Samsung Keys Cafe, and Studio categories.',
      content: buildGeneratedSkinsKotlin(),
    };
  }
  return file;
});

export const ALL_ANDROID_FILES: AndroidProjectFile[] = [
  ...BUILD_AND_CONFIG_FILES,
  ...CORE_ENGINE_FILES,
  ...EXTRA_ANDROID_ENGINE_FILES,
  ...upgradedUiFiles,
];

export const FILE_CATEGORIES: AndroidProjectFile['category'][] = [
  'Build & CI',
  'Manifest & Res',
  'IME Engine',
  'Audio & Haptics',
  'UI & Themes',
  'Companion App',
];
