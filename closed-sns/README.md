# Closed SNS（最小構成）

招待制のシンプルなSNSです。Vite + React + Supabase で作られており、
**GitHub Pages と Vercel のどちらにも同じコードで公開できます。**

## できること

- メールアドレスとパスワードでのアカウント作成・ログイン
- 招待コードを入力してメンバーになる（メンバー以外は何も見られません）
- 投稿（500文字まで）と自分の投稿の削除
- タイムライン（他の人の投稿がリアルタイムで反映）
- メンバーによる招待コードの発行（7日間有効・1回限り）

## セットアップ

### 1. Supabase

1. https://supabase.com でプロジェクトを作成します（リージョンは Tokyo 推奨）。
2. SQL Editor に `supabase/schema.sql` の全文を貼り付けて Run します。
   - 最後の行の最初の招待コード `WELCOME-2026` は、好きな文字列に変えてもかまいません。
3. Project Settings → API で `Project URL` と `anon public key` を控えます。

### 2. ローカルで動かす

```bash
npm install
cp .env.example .env.local   # 中身を 1-3 の値に書き換える
npm run dev
```

http://localhost:5173 を開き、アカウントを作成 → 確認メールのリンクを開く → ログイン →
招待コード `WELCOME-2026` で参加します。

### 3a. GitHub Pages で公開

1. このフォルダを GitHub のリポジトリに push します（無料プランでは public リポジトリが必要です）。
2. リポジトリの Settings → Pages → Source を **GitHub Actions** にします。
3. Settings → Secrets and variables → Actions に次の2つを登録します。
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. main に push するか、Actions タブから「Deploy to GitHub Pages」を手動実行します。
5. `https://<ユーザー名>.github.io/<リポジトリ名>/` で公開されます。

### 3b. Vercel で公開

1. https://vercel.com で GitHub のリポジトリをインポートします（Vite は自動認識されます）。
2. Environment Variables に `VITE_SUPABASE_URL` と `VITE_SUPABASE_ANON_KEY` を入れて Deploy します。

### 4. Supabase に公開URLを登録（重要）

Supabase の Authentication → URL Configuration で設定します。

- **Site URL**：メインで使う公開URL
- **Redirect URLs**：使うURLをすべて追加
  - `http://localhost:5173/**`
  - `https://<ユーザー名>.github.io/<リポジトリ名>/**`
  - `https://<プロジェクト名>.vercel.app/**`

これを忘れると、確認メールのリンクが正しいページに戻りません。

## セキュリティについて

- 守りの本体はデータベースの RLS（`schema.sql` 内）です。アカウント自体は誰でも作れますが、
  招待コードで参加しない限り投稿もメンバーも一切読めません。
- `anon key` はブラウザに渡る前提の鍵なので、公開されても問題ありません。
- **`service_role key` は絶対にコードや GitHub に置かないでください。**
- 独自機能でテーブルを追加したときは、必ず `enable row level security` とポリシーを付けてください。

## ファイル構成

```
supabase/schema.sql          DB・アクセス制御・招待の仕組み
src/supabase.js              Supabase への接続
src/App.jsx                  画面の切り替え（未ログイン / 未参加 / メンバー）
src/components/Auth.jsx      ログイン・アカウント作成
src/components/Join.jsx      招待コードで参加
src/components/Timeline.jsx  投稿・タイムライン・招待コード発行
.github/workflows/deploy.yml GitHub Pages への自動公開
```
