# bonenkai-quiz-board

忘年会クイズ企画向けの参加者回答収集・司会者一覧ボードです。

## 起動

```powershell
npm install
npm run dev
```

- 参加者画面: `http://localhost:5173/`
- 司会者画面: `http://localhost:5173/admin`

Firebaseの環境変数が未設定の場合は、ブラウザの`localStorage`を使うデモモードで動作します。

## Firebase設定

1. Firebaseプロジェクトを作成し、Firestoreを有効化します。
2. Authenticationで **メール/パスワード** と **匿名** のプロバイダを有効にします。
3. Authenticationのユーザー一覧から司会者アカウントを作成します。アプリにサインアップ機能はありません。初回ログイン後、確認メールを使ってメールアドレスを確認してください。
4. プロジェクトのWebアプリ設定から接続情報を取得します。
5. `.env.example`を`.env.local`にコピーし、各`VITE_FIREBASE_*`と`VITE_HOST_EMAILS`（司会者アカウントのメールアドレス。複数の場合はカンマ区切り）を設定します。`.env.local`はGit管理対象外です。
6. [firestore.rules](./firestore.rules) 内の司会者メールアドレス一覧を設定します。Firestoreルールはクライアント環境変数で置き換えられないため、この編集が必要です。
7. 開発サーバーを再起動します。

初回に司会者が開くと`state/current`を初期状態で作成します。進行状態は`state/current`、参加者は`players/{playerId}`、回答は`answers/q{questionNumber}_{playerId}`に保存されます。参加者は匿名認証で自分の参加者情報と回答のみを作成・更新でき、受付中以外は回答を送れません。回答本文は公開後まで参加者には読み取れません。

**注意:** `firestore.rules` の司会者メールアドレス一覧と`VITE_HOST_EMAILS`を一致させてください。司会者はメール確認済みである必要があります。Firebase Web APIキーは秘密情報ではありません。アクセス制御はFirestoreルールで行います。

## Firebase Hosting

`firebase.json`はViteの`dist`を公開し、SPAの`/admin`直アクセスを`index.html`へリライトします。Firebase CLIを準備したうえで、以下を実行します。

```powershell
npm run build
firebase login
firebase use --add
firebase deploy --only firestore:rules,hosting
```

`.env.local`はビルド時にViteへ取り込まれます。Hostingへdeployする前に、公開先のFirebaseプロジェクト、司会者メールアドレス、およびFirestoreルールを確認してください。

## データ初期化

司会者画面の「データリセット」で、進行状態・参加者・回答を初期化できます。

## 詳細設計

現行実装の画面仕様、状態モデル、Firestoreスキーマ、認証・権限、リアルタイム同期、デモモード、デプロイ手順は [docs/設計書.md](./docs/設計書.md) を参照してください。
