# Changelog

## Unreleased

### Added

- 範囲セレクタの Recent commits から、そのコミットと working tree の差分を開けるようにした

## 0.4.0 (2026-11-24)

### Added

- 画像 (png / jpg / gif / webp / avif / bmp / ico / svg) をそのまま表示できるようにした。SVG はテキストなので差分とソースも従来どおり見られる
- 過去のコミットや PR の差分でも画像・PDF をプレビューできるようにした
- Files タブに gitignore されたファイル・ディレクトリも薄く表示するようにした。ignore されたディレクトリは開いたときに中身を読み込む

### Fixed

- 設定に表示されるバージョンが 0.1.0 のまま固定されていたのを直した (package.json から取るようにした)
- 編集のたびに eslint プロセスが積み上がるのを直した
- TS worker が OOM で落ちた後、hover が常にタイムアウトするのを直した。あわせて TypeScript のメモリ使用量に上限を設け、monorepo で複数の tsconfig を行き来しても落ちにくくした

## 0.3.0 (2026-09-14)

### Added

- PDF をブラウザ内蔵のビューアで表示できるようにした (Docs タブにも並ぶ)
- ファイルのコピーで、ファイル名 / 相対パス / 絶対パスを選べるようにした

### Changed

- ドロップダウンの ▾ を chevron アイコンに置き換えた

### Fixed

- refresh ボタンの回転が止まらないことがあるのを直した。合わせてボタンをツールバーの左側へ移した

## 0.2.0 (2026-09-09)

### Added

- GitHub の pull request を開けるようにした (`kaleido pr 123` / PR の URL)。`gh` 経由で `refs/pull/<N>/head` を fetch するので、fork からの PR も checkout なしで読める
- PR の本文・会話・レビューコメントを閲覧できるようにした。行に紐づくレビューコメントはエディタ上にも表示する
- PR 表示中に GitHub の PR ページと github.dev を開くリンクを追加した
- ツールバーに refresh ボタンを追加し、タブが再表示されたときにも自動で取り直すようにした
- diff のファイルツリーで、ディレクトリ単位に viewed をトグルできるようにした
- Orca のターミナルから起動したときは Orca の内蔵ブラウザで開くようにした

### Changed

- 行コメント追加ボタンを outlined なモノトーンにした
- Markdown プレビューの最大幅 (1280px) を外し、ペイン幅いっぱいに表示するようにした

### Fixed

- merge 済み PR の diff が空になるのを直した。範囲セレクタに merged PR も並ぶようにした

## 0.1.0 (2026-08-22)

初回リリース。
