# Sens Optimizer v2.6
静的サイト。index.htmlを開けばローカルで動作します。公開するには、このフォルダをNetlify Drop等にアップロードしてください。

## 更新
- games.js: ゲーム追加、初期感度、入力精度
- engine.js: GAA式・PSA式の計算、終了条件
- turn.js: 振り向き距離、感度の逆算、eDPI
- app.js: 画面操作、CSV出力
- style.css: デザイン
- index.html: 画面構成

PSAは基準の0.5倍と1.5倍を比較し、勝者と中点を次の上下限とする一般的な実装。原典の全手順を厳密再現したものではありません。GAAは三分探索の独立実装。ゲーム別初期値は暫定値で、DPIや個人の好みに合わせて変更してください。ADS換算は行いません。

## 振り向き計算

「振り向き計算」で元のゲーム・DPI・感度と変換先のゲームを指定すると、水平の振り向き距離が一致する感度を表示します。同じ画面で180°・360°の距離と、元・変換先それぞれのeDPIを確認できます。変換先のDPIを空欄にすると元のDPIを使います。

「振り向き距離から感度を逆算」を開くと、元のゲーム・DPIと目標の角度・距離から感度を計算できます。GAA式・PSA式の結果から「振り向き距離を見る」で、元のゲーム・DPI・推奨感度を引き継げます。

PC版の通常視点における水平回転の参考値です。感度の逆算値はゲームごとの入力単位に丸める前の値です。その他のゲームは、水平回転が感度に比例する場合に係数の手入力で計算できます。[計算式とゲーム別係数](https://www.convertsens.com/methodology)

## GitHub Pages で公開（初回のみ）
1. GitHubで空の公開リポジトリ `sens-optimizer` を作成する。
2. このフォルダで以下を実行する（YOUR_NAME は自分の GitHub ID）。

```sh
git init -b main
git add .
git commit -m "Initial release v2.0"
git remote add origin https://github.com/YOUR_NAME/sens-optimizer.git
git push -u origin main
```

3. GitHub の Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save。
4. Pages に表示された公開 URL を共有する。

## アップデート
修正後、`node test.js` で確認してから以下を実行する。

```sh
git add .
git commit -m "Update optimizer"
git push
```

同じ公開 URL に更新が反映されます。GitHub Actions でも探索ロジックを自動検査します。

## 入力精度
通常のゲーム内設定を想定した表示・入力単位。VALORANT/CS2/TF2: 0.001、Apex/OW2/CoD: 0.01、Fortnite: 0.1%、R6: 1、カスタム: 0.0001。コンソールや設定ファイルの追加精度は対象外。TF2・CoDなど未実機確認の精度は暫定。参考: https://www.convertsens.com/methodology および https://betrefs.gg/sens-converter 。
