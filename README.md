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
2. プロジェクトのWebアプリ設定から接続情報を取得します。
3. `.env.example`を`.env.local`にコピーし、各`VITE_FIREBASE_*`を設定します。`.env.local`はGit管理対象外です。
4. 開発サーバーを再起動します。

初回アクセス時に`state/current`が存在しなければ、初期状態を自動作成します。進行状態は`state/current`、参加者は`players/{playerId}`、回答は`answers/q{questionNumber}_{playerId}`に保存されます。

**注意:** APIキーはFirebase Web設定値であり秘密情報ではありません。Firestoreのアクセス制御が必要です。このアプリはログインなしで動作するため、Firestoreのテストモードや全員書き込み可能なルールでは参加者も司会者操作・全データ削除を実行できます。イベントでそのリスクを許容する場合に限って利用し、イベント終了後はルールを`allow read, write: if false;`に変更するか、Firebaseプロジェクトを停止・削除してください。安全に本番公開するには、司会者認証と認証済みユーザーのみ状態変更・リセット可能なFirestoreルールが別途必要です。

## Firebase Hosting

`firebase.json`はViteの`dist`を公開し、SPAの`/admin`直アクセスを`index.html`へリライトします。Firebase CLIを準備したうえで、以下を実行します。

```powershell
npm run build
firebase login
firebase use --add
firebase deploy --only hosting
```

`.env.local`はビルド時にViteへ取り込まれます。Hostingへdeployする前に、公開先のFirebaseプロジェクトとFirestoreルールを確認してください。

## データ初期化

司会者画面の「データリセット」で、進行状態・参加者・回答を初期化できます。
