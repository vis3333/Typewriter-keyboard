import { AndroidProjectFile, BUILD_AND_CONFIG_FILES } from './buildAndConfig';
import { CORE_ENGINE_FILES } from './coreEngine';
import { UI_AND_APP_FILES } from './uiAndApp';

export type { AndroidProjectFile };

export const ALL_ANDROID_FILES: AndroidProjectFile[] = [
  ...BUILD_AND_CONFIG_FILES,
  ...CORE_ENGINE_FILES,
  ...UI_AND_APP_FILES,
];

export const FILE_CATEGORIES: AndroidProjectFile['category'][] = [
  'Build & CI',
  'Manifest & Res',
  'IME Engine',
  'Audio & Haptics',
  'UI & Themes',
  'Companion App',
];
