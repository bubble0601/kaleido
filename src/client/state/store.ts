import { create } from 'zustand';

import type { RangeSpec } from '../../shared/types';

export interface RevealTarget {
  path: string;
  line: number;
  column: number;
}

export type ViewMode = 'split' | 'inline' | 'file';
/** 実際に適用される配色 */
export type Theme = 'light' | 'dark';
/** 設定として保持する配色。system は OS の設定に追従する */
export type ThemePreference = 'system' | 'light' | 'dark';
/** サイドバーの表示内容: 比較対象のファイル / ルート配下の全ファイル / 読み物 (md・html) */
export type SidebarTab = 'changes' | 'files' | 'docs';
/** プレビュー可能なファイルの見せ方 */
export type PreviewMode = 'source' | 'split' | 'preview';
/** プレビューの見せ方を覚える単位: 差分を見ているか、ファイルを読んでいるか */
export type PreviewContext = 'diff' | 'browse';
/** Docs の並び順 */
export type DocsSort = 'mtime' | 'name';
/** ファイルパスをコピーするときの形式 */
export type CopyPathMode = 'name' | 'relative' | 'absolute';

const VIEW_MODE_STORAGE_KEY = 'kaleido-view-mode';

function getInitialViewMode(): ViewMode {
  const saved = localStorage.getItem(VIEW_MODE_STORAGE_KEY);
  return saved === 'inline' || saved === 'file' ? saved : 'split';
}

const PREVIEW_MODE_STORAGE_KEYS: Record<PreviewContext, string> = {
  diff: 'kaleido-preview-mode-diff',
  browse: 'kaleido-preview-mode-browse',
};
/** 差分ではソースと並べ、読むときはプレビューだけを既定にする */
const DEFAULT_PREVIEW_MODES: Record<PreviewContext, PreviewMode> = { diff: 'split', browse: 'preview' };

function getInitialPreviewMode(context: PreviewContext): PreviewMode {
  const saved = localStorage.getItem(PREVIEW_MODE_STORAGE_KEYS[context]);
  return saved === 'source' || saved === 'split' || saved === 'preview'
    ? saved
    : DEFAULT_PREVIEW_MODES[context];
}

const DOCS_SORT_STORAGE_KEY = 'kaleido-docs-sort';

function getInitialDocsSort(): DocsSort {
  return localStorage.getItem(DOCS_SORT_STORAGE_KEY) === 'name' ? 'name' : 'mtime';
}

const COPY_PATH_MODE_STORAGE_KEY = 'kaleido-copy-path-mode';

function getInitialCopyPathMode(): CopyPathMode {
  const saved = localStorage.getItem(COPY_PATH_MODE_STORAGE_KEY);
  return saved === 'relative' || saved === 'absolute' ? saved : 'name';
}

const EDITOR_FONT_SIZE_STORAGE_KEY = 'kaleido-editor-font-size';
const PREVIEW_FONT_SIZE_STORAGE_KEY = 'kaleido-preview-font-size';

/** エディタの既定の文字サイズ (px) */
export const DEFAULT_EDITOR_FONT_SIZE = 13;
/** Markdown プレビュー本文の既定の文字サイズ (px。github-markdown-css の既定 16px は大きいので詰めている) */
export const DEFAULT_PREVIEW_FONT_SIZE = 14;
/** 設定で選べる文字サイズ。ここに無い値は保存されていても既定に戻す */
export const EDITOR_FONT_SIZES = [10, 11, 12, 13, 14, 15, 16, 18, 20];
export const PREVIEW_FONT_SIZES = [12, 13, 14, 15, 16, 17, 18, 20, 22];

function getInitialFontSize(key: string, sizes: number[], fallback: number): number {
  const stored = Number(localStorage.getItem(key));
  return sizes.includes(stored) ? stored : fallback;
}

const IGNORE_TRIM_WHITESPACE_STORAGE_KEY = 'kaleido-ignore-trim-whitespace';

function getInitialShouldIgnoreTrimWhitespace(): boolean {
  return localStorage.getItem(IGNORE_TRIM_WHITESPACE_STORAGE_KEY) !== 'false';
}

const THEME_STORAGE_KEY = 'kaleido-theme';

export const SYSTEM_DARK_QUERY = '(prefers-color-scheme: dark)';

function getInitialThemePreference(): ThemePreference {
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
  return 'system';
}

export function resolveTheme(preference: ThemePreference): Theme {
  if (preference !== 'system') return preference;
  return matchMedia(SYSTEM_DARK_QUERY).matches ? 'dark' : 'light';
}

interface UiState {
  range: RangeSpec | null;
  selectedPath: string | null;
  /** diff 外のファイルを開いているときのパス (Quick Open から) */
  browsePath: string | null;
  /** ファイルを開いた後にスクロールする位置 (Go to Definition から) */
  pendingReveal: RevealTarget | null;
  /** PR の概要 (本文・会話) をファイルの代わりに表示しているか */
  isPullOverviewOpen: boolean;
  viewMode: ViewMode;
  sidebarTab: SidebarTab;
  /** 直近でファイルを開いた経路。プレビューの既定モードを決めるのに使う (タブ以外からなら null) */
  openedFrom: SidebarTab | null;
  /** 文脈ごとに最後に選んだプレビューの見せ方 */
  previewModes: Record<PreviewContext, PreviewMode>;
  /** Docs の並び順 (既定は更新日時の新しい順) */
  docsSort: DocsSort;
  /** Docs で基点にするディレクトリ (ルート相対。空文字はルート全体) */
  docsRoot: string;
  /** ファイル名コピーで直近に選んだ形式 */
  copyPathMode: CopyPathMode;
  /** エディタ (diff / 単体表示) の文字サイズ (px) */
  editorFontSize: number;
  /** Markdown プレビュー本文の文字サイズ (px) */
  previewFontSize: number;
  /** diff で行頭・行末の空白だけの変更を無視するか */
  shouldIgnoreTrimWhitespace: boolean;
  /** 設定として保持している値 */
  themePreference: ThemePreference;
  /** 実際に適用する配色 (system のときは OS の設定から解決したもの) */
  theme: Theme;
  isSettingsOpen: boolean;
  setRange: (range: RangeSpec) => void;
  setSidebarTab: (tab: SidebarTab) => void;
  setOpenedFrom: (tab: SidebarTab | null) => void;
  setPreviewMode: (context: PreviewContext, mode: PreviewMode) => void;
  setDocsSort: (sort: DocsSort) => void;
  setDocsRoot: (root: string) => void;
  setCopyPathMode: (mode: CopyPathMode) => void;
  setSelectedPath: (path: string | null) => void;
  setBrowsePath: (path: string | null) => void;
  setPendingReveal: (target: RevealTarget | null) => void;
  /** PR 概要を開く。ファイルを選ぶと閉じる */
  openPullOverview: () => void;
  setViewMode: (mode: ViewMode) => void;
  setEditorFontSize: (size: number) => void;
  setPreviewFontSize: (size: number) => void;
  setShouldIgnoreTrimWhitespace: (shouldIgnore: boolean) => void;
  setThemePreference: (preference: ThemePreference) => void;
  /** OS 側の配色が変わったときに呼ぶ (system のときだけ効く) */
  syncSystemTheme: () => void;
  setSettingsOpen: (isOpen: boolean) => void;
}

const initialThemePreference = getInitialThemePreference();

export const useUiStore = create<UiState>((set, get) => ({
  range: null,
  selectedPath: null,
  browsePath: null,
  pendingReveal: null,
  isPullOverviewOpen: false,
  viewMode: getInitialViewMode(),
  sidebarTab: 'changes',
  openedFrom: null,
  previewModes: { diff: getInitialPreviewMode('diff'), browse: getInitialPreviewMode('browse') },
  docsSort: getInitialDocsSort(),
  docsRoot: '',
  copyPathMode: getInitialCopyPathMode(),
  editorFontSize: getInitialFontSize(
    EDITOR_FONT_SIZE_STORAGE_KEY,
    EDITOR_FONT_SIZES,
    DEFAULT_EDITOR_FONT_SIZE,
  ),
  previewFontSize: getInitialFontSize(
    PREVIEW_FONT_SIZE_STORAGE_KEY,
    PREVIEW_FONT_SIZES,
    DEFAULT_PREVIEW_FONT_SIZE,
  ),
  shouldIgnoreTrimWhitespace: getInitialShouldIgnoreTrimWhitespace(),
  themePreference: initialThemePreference,
  theme: resolveTheme(initialThemePreference),
  isSettingsOpen: false,
  setRange: (range) =>
    set({ range, selectedPath: null, browsePath: null, isPullOverviewOpen: false }),
  setSidebarTab: (sidebarTab) => set({ sidebarTab }),
  setOpenedFrom: (openedFrom) => set({ openedFrom }),
  setPreviewMode: (context, mode) => {
    localStorage.setItem(PREVIEW_MODE_STORAGE_KEYS[context], mode);
    set((state) => ({ previewModes: { ...state.previewModes, [context]: mode } }));
  },
  setDocsSort: (docsSort) => {
    localStorage.setItem(DOCS_SORT_STORAGE_KEY, docsSort);
    set({ docsSort });
  },
  // 保存はプロジェクト (repoId) ごとなので、呼ぶ側で localStorage を扱う
  setDocsRoot: (docsRoot) => set({ docsRoot }),
  setCopyPathMode: (copyPathMode) => {
    localStorage.setItem(COPY_PATH_MODE_STORAGE_KEY, copyPathMode);
    set({ copyPathMode });
  },
  setSelectedPath: (selectedPath) =>
    set({ selectedPath, browsePath: null, isPullOverviewOpen: false }),
  setBrowsePath: (browsePath) => set({ browsePath, isPullOverviewOpen: false }),
  setPendingReveal: (pendingReveal) => set({ pendingReveal }),
  // ファイル選択も外す。URL に path が残らないので、リロード後も概要に戻る
  openPullOverview: () => set({ isPullOverviewOpen: true, selectedPath: null, browsePath: null }),
  setViewMode: (viewMode) => {
    localStorage.setItem(VIEW_MODE_STORAGE_KEY, viewMode);
    set({ viewMode });
  },
  setEditorFontSize: (editorFontSize) => {
    localStorage.setItem(EDITOR_FONT_SIZE_STORAGE_KEY, String(editorFontSize));
    set({ editorFontSize });
  },
  setPreviewFontSize: (previewFontSize) => {
    localStorage.setItem(PREVIEW_FONT_SIZE_STORAGE_KEY, String(previewFontSize));
    set({ previewFontSize });
  },
  setShouldIgnoreTrimWhitespace: (shouldIgnoreTrimWhitespace) => {
    localStorage.setItem(IGNORE_TRIM_WHITESPACE_STORAGE_KEY, String(shouldIgnoreTrimWhitespace));
    set({ shouldIgnoreTrimWhitespace });
  },
  setThemePreference: (themePreference) => {
    localStorage.setItem(THEME_STORAGE_KEY, themePreference);
    set({ themePreference, theme: resolveTheme(themePreference) });
  },
  syncSystemTheme: () => {
    if (get().themePreference !== 'system') return;
    set({ theme: resolveTheme('system') });
  },
  setSettingsOpen: (isSettingsOpen) => set({ isSettingsOpen }),
}));
