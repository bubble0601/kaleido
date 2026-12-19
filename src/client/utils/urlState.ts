import { isSameRange, type RangeSpec } from '../../shared/types';

/** URL クエリに載せている表示状態 (リロード・共有・ブラウザバック用) */
export interface UrlState {
  range: RangeSpec | null;
  path: string | null;
  /** 値の妥当性は呼び出し側で判定する (store への依存を作らないため) */
  tab: string | null;
  /** `?pr=<番号>` で PR を直接開くとき。range より優先する */
  pullNumber: number | null;
}

function parseUrlState(search: string): UrlState {
  const params = new URLSearchParams(search);
  const target = params.get('target');
  const base = params.get('base');
  const pullNumber = Number(params.get('pr'));
  return {
    range:
      target && base
        ? {
            target,
            base,
            baseMode: params.get('baseMode') === 'merge-base' ? 'merge-base' : undefined,
          }
        : null,
    path: params.get('path'),
    tab: params.get('tab'),
    pullNumber: Number.isSafeInteger(pullNumber) && pullNumber > 0 ? pullNumber : null,
  };
}

// syncUrl の replaceState で書き換わる前に、ロード時点のクエリを確定させておく
export const initialUrlState = parseUrlState(location.search);

/** 戻る・進むで移った先の URL から読む */
export function readUrlState(): UrlState {
  return parseUrlState(location.search);
}

/**
 * 表示状態を URL に反映する。比較範囲が変わったときだけ履歴を積み、
 * ファイルやタブの切り替えは今の履歴を書き換える
 * (j / k のファイル移動まで積むと、戻るで前の範囲に戻れなくなるため)
 */
export function syncUrl(range: RangeSpec | null, path: string | null, tab: string): void {
  if (!range) return;
  const params = new URLSearchParams();
  params.set('target', range.target);
  params.set('base', range.base);
  if (range.baseMode === 'merge-base') params.set('baseMode', 'merge-base');
  if (path) params.set('path', path);
  params.set('tab', tab);
  const next = `${location.pathname}?${params}`;
  if (next === `${location.pathname}${location.search}`) return;
  // 範囲の無い URL (クエリなしで開いた直後) から積むと、戻った先で何も表示できない
  const currentRange = readUrlState().range;
  if (currentRange && !isSameRange(currentRange, range)) {
    history.pushState(null, '', next);
  } else {
    history.replaceState(null, '', next);
  }
}
