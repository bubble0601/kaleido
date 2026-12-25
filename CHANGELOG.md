# Changelog

## 0.6.0 (2026-12-20)

### Added

- 設定ダイアログの Diff に「Ignore whitespace」を追加した。既定で ON にし、行頭・行末の空白だけの変更 (インデントの付け直しなど) を差分として扱わない

### Changed

- 範囲セレクタの各一覧の末尾に `Show more` を置き、Recent commits は 20 件ずつ、Pull requests・Branches は 10 件ずつ見せるようにした。あわせて件数の設定 (`maxRecentCommits` / `KALEIDO_MAX_RECENT_COMMITS`) をなくした
- 範囲セレクタから Merged pull requests の一覧をなくした。merge 済みの PR は `kaleido pr <番号>` か、URL に `?pr=<番号>` を付けて開く
- diff の表示モード (side-by-side / inline / File) を記憶し、次に開いたときも同じモードで表示するようにした
- Markdown などのプレビューの見せ方 (ソース / 分割 / プレビュー) を、差分を見るときと読むときで分けて記憶するようにした。これまではファイルを切り替えるたびに既定に戻っていた

### Fixed

- 比較範囲を切り替えた後、ブラウザバックで前の範囲に戻れなかったのを直した
- kaleido を更新した後も、ブラウザが古い画面をキャッシュから読み続けることがあったのを直した

## 0.5.0 (2026-12-17)

### Added

- 範囲セレクタの Recent commits から、そのコミットと working tree の差分を開けるようにした
- rename されたファイルの差分で、変更前のパスも表示するようにした

### Changed

- 範囲セレクタの Recent commits を 20 件から 50 件に増やし、`.kaleido.json` の `maxRecentCommits` か環境変数 `KALEIDO_MAX_RECENT_COMMITS` で変えられるようにした
- ファイル一覧の件数上限 (`maxFiles`) の既定値を 20000 から 100000 に上げ、ファイルが多いときの一覧の生成を速くした
- Files タブの「すべて展開」をなくし、「すべて畳む」だけにした
- 範囲セレクタで Recent commits を Pull requests より上に表示するようにした

### Fixed

- 大きな monorepo で TypeScript の診断がタイムアウトするのを直した
- 操作が止まった後も、使っていない TypeScript のプロジェクトがメモリを抱え続けるのを直した
- `kaleido --version` が常に 0.1.0 を返すのを直した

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
