# Ink Aquarium

Turn a paragraph into a tiny aquarium. Each distinct word becomes a fish, and the words you repeat most make the biggest swimmers. Tap a fish to see its word and count.

![Ink Aquarium in Obsidian, with a school of colorful fish and the Japanese word for moon selected](docs/screenshot.png)

## Open an aquarium

1. Open a Markdown note in the editor. Select a passage, or leave the selection empty to use the whole note.
2. Open the command palette and run **Ink Aquarium: Open aquarium from text**.
3. Click, tap, or tab to a fish and press Enter to see the word it represents. Use **Pause swimming** to keep the school still.

Try **Ink Aquarium: Open demo aquarium** from any workspace, even an empty vault. Motion starts paused when your system prefers reduced motion. The command and aquarium labels follow Obsidian's language in English, 简体中文, Deutsch, Русский, and 日本語.

The tank shows at most 12 distinct words, ordered by frequency and then by first appearance. Word counts are case-insensitive. Punctuation, emoji and standalone numbers do not become fish. Very long passages are capped at the first 30,000 characters. Counts come from the Markdown source of the selection or note, so words in places like a link URL or frontmatter can also appear.

## Install from GitHub

Ink Aquarium requires Obsidian 1.8.7 or later and supports desktop and mobile.

1. Download `main.js`, `manifest.json`, and `styles.css` from the [latest GitHub release](https://github.com/taigakoizumi/ink-aquarium/releases/latest).
2. Place all three files in `<vault>/.obsidian/plugins/ink-aquarium/` (or use your vault's custom configuration folder).
3. Reload Obsidian and enable **Ink Aquarium** under **Settings → Community plugins**.

## 日本語

文章の単語を小さな水槽に泳がせるプラグインです。よく出てくる単語ほど大きな魚になります。魚をタップすると、元の単語と出現回数が分かります。

エディターで文章を選び、コマンドパレットの **Ink Aquarium: 文章から水槽を開く** を実行します。選択が空なら、開いているノートを使います。ノートがなくても **Ink Aquarium: デモ水槽を開く** を試せます。

## Data and development

Text is processed in memory on your device. The plugin reads only the selected text or the current note when you run its command. It requires no account, network access, telemetry, runtime dependencies, or other plugins. It does not write notes or store aquarium data.

Use `npm ci`, `npm test`, and `npm run build` to build locally. GitHub Actions builds and attests the three release files when a version tag is pushed.

[MIT License](LICENSE)
