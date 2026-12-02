# Tech Output Trainer 公開手順書（Supabase + Vercel 無料プラン）

PCとスマホの両方からアクセスし、学習進捗・SRSスケジュール・AI生成教材を完全同期するためのセットアップ手順です（初期費用・月額ともに 0円）。

---

## Step 1: Supabase で無料プロジェクトを作成（約3分）

1. [Supabase](https://supabase.com/) にアクセスし、GitHubアカウント等でログイン
2. **「New project」** をクリック
   - Name: `arch-drill`（任意）
   - Database Password: ランダム生成でOK（アプリ側では使いません）
   - Region: **Northeast Asia (Tokyo)** を選択
3. プロジェクト作成完了まで1〜2分待つ

---

## Step 2: テーブルとセキュリティ（RLS）を作成（約1分）

1. Supabase 左メニューの **「SQL Editor」** を開く
2. **「New query」** をクリック
3. このリポジトリ内の `supabase/schema.sql` の中身をすべてコピーして貼り付け、**「Run」** をクリック
4. `Success. No rows returned` と出れば完了！

> *(任意・おすすめ)* メール確認を省いてすぐログインしたい場合：
> 左メニュー **Authentication > Providers > Email** の **「Confirm email」** を OFF にして Save しておくと、新規登録直後から即ログインできます（自分専用で使う場合は登録後に **Allow new users to sign up** を OFF にするとさらに安全です）。

---

## Step 3: Supabase の API キーをメモする

1. Supabase 左メニューの **「Project Settings」**（歯車アイコン）→ **「API」** を開く
2. 以下の2つを控える：
   - **Project URL**（`https://xxxx.supabase.co`）
   - **anon / public key**（`eyJhbG...`）

---

## Step 4: GitHub にプッシュして Vercel で公開（約3分）

1. GitHub で新しいリポジトリ（PrivateでOK）を作成し、このプロジェクトをプッシュする：
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Tech Output Trainer with Supabase sync"
   git branch -M main
   git remote add origin https://github.com/<あなたのID>/tech-output-trainer.git
   git push -u origin main
   ```
2. [Vercel](https://vercel.com/) に GitHub アカウントでログインし、**「Add New... > Project」** からリポジトリを選択
3. **「Environment Variables」** を開き、Step 3 で控えた2つを追加：
   - `NEXT_PUBLIC_SUPABASE_URL` = Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon public key
4. **「Deploy」** をクリック！

数分で `https://arch-drill-xxxx.vercel.app` のようなURLが発行されます。

---

## Step 5: スマホのホーム画面に追加して使う

1. 発行されたURLをスマホのブラウザ（Safari / Chrome）で開く
2. 右上の **「ログインして同期」** からアカウントを作成してログイン
3. PC側でも同じアカウントでログインすると、**AI教材・進捗率・レーダーチャート・SRS復習スケジュールが自動同期**されます
4. スマホの共有メニューから **「ホーム画面に追加」** をすると、アプリ感覚で隙間時間にすぐ開けます！
