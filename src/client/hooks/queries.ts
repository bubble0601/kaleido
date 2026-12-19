import { useInfiniteQuery, useQueries, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';

import {
  isWorkingTreeRange,
  type DiffFileMeta,
  type DirEntriesResponse,
  type FileContentResponse,
  type RangeSpec,
} from '../../shared/types';
import { api } from '../services/api';

const TS_FILE_PATTERN = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/;

export function useMeta() {
  return useQuery({ queryKey: ['meta'], queryFn: api.getMeta, staleTime: Infinity });
}

export function useRanges(isEnabled = true) {
  return useQuery({
    queryKey: ['ranges'],
    queryFn: api.getRanges,
    enabled: isEnabled,
    staleTime: 30_000,
  });
}

/** 範囲セレクタの Recent commits。「Show more」で次のページを足す */
export function useRecentCommits() {
  return useInfiniteQuery({
    queryKey: ['commits'],
    queryFn: ({ pageParam }) => api.getCommits(pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) =>
      lastPage.hasMore ? pages.reduce((count, page) => count + page.commits.length, 0) : undefined,
    staleTime: 30_000,
  });
}

/** PR の本文・会話・行コメント (PR を表示しているときだけ取得) */
export function usePullDetail(number: number | null) {
  return useQuery({
    queryKey: ['pull', number],
    queryFn: () => api.getPullDetail(number!),
    enabled: number !== null,
    staleTime: 60_000,
  });
}

/** ルート配下の全ファイル (Files タブ / Quick Open で共有) */
export function useAllFiles(isEnabled = true) {
  return useQuery({
    queryKey: ['files'],
    queryFn: api.getFiles,
    enabled: isEnabled,
    staleTime: 30_000,
  });
}

function dirEntriesKey(path: string) {
  return ['files', 'dir', path];
}

// combine は参照が変わると毎回走るため、モジュールレベルに置く
function combineDirEntries(results: UseQueryResult<DirEntriesResponse>[]): DirEntriesResponse[] {
  return results.flatMap((result) => (result.data ? [result.data] : []));
}

/**
 * gitignore されたディレクトリのうち、開いているものの中身を読む。
 * 読み込んだ中にあるディレクトリも、開いていれば続けて読む
 */
export function useIgnoredDirEntries(rootDirs: string[], isOpen: (path: string) => boolean) {
  const queryClient = useQueryClient();
  const openDirs: string[] = [];
  const queue = rootDirs.filter(isOpen);
  for (let dir = queue.shift(); dir !== undefined; dir = queue.shift()) {
    openDirs.push(dir);
    const data = queryClient.getQueryData<DirEntriesResponse>(dirEntriesKey(dir));
    if (data) queue.push(...data.dirs.filter(isOpen));
  }
  return useQueries({
    queries: openDirs.map((path) => ({
      queryKey: dirEntriesKey(path),
      queryFn: () => api.getDirEntries(path),
      staleTime: 30_000,
    })),
    combine: combineDirEntries,
  });
}

/** Docs タブ用の一覧 (gitignore されたものも含み、更新日時付き) */
export function useDocFiles(isEnabled = true) {
  return useQuery({
    queryKey: ['docs'],
    queryFn: api.getDocs,
    enabled: isEnabled,
    staleTime: 30_000,
  });
}

export function useDiff(range: RangeSpec | null) {
  return useQuery({
    queryKey: ['diff', range],
    queryFn: () => api.getDiff(range!),
    enabled: range !== null,
  });
}

export function useFileContent(range: RangeSpec | null, file: DiffFileMeta | null) {
  return useQuery({
    queryKey: ['file', range, file?.path, file?.contentHash],
    queryFn: () => api.getFile(range!, file!),
    enabled: range !== null && file !== null && !file.isBinary,
    staleTime: 60_000,
  });
}

/**
 * ESLint はディスク上のファイルに対して実行されるため、
 * working tree を見ている範囲 (working / staged / '.' / browse) のときのみ有効。
 */
export function useLint(range: RangeSpec | null, files: DiffFileMeta[]) {
  const paths = files.filter((f) => TS_FILE_PATTERN.test(f.path) && f.status !== 'deleted').map((f) => f.path);
  return useQuery({
    queryKey: ['lint', paths, files.map((f) => f.contentHash).join(',')],
    queryFn: () => api.getLint(paths),
    enabled: isWorkingTreeRange(range) && paths.length > 0,
    staleTime: 30_000,
  });
}

export function useTsDiagnostics(
  file: DiffFileMeta | null,
  contents: FileContentResponse | undefined,
) {
  const modified = contents?.modified ?? null;
  const isSupported = file !== null && TS_FILE_PATTERN.test(file.path);
  return useQuery({
    queryKey: ['ts-diag', file?.path, file?.contentHash],
    queryFn: () =>
      api.getTsDiagnostics(
        file!.path,
        modified!.ref === 'working' ? undefined : modified!.content,
      ),
    enabled: isSupported && modified !== null && !contents?.isTooLarge,
    staleTime: 30_000,
  });
}
