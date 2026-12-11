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
3. `.env.example`を`.env`にコピーし、各`VITE_FIREBASE_*`を設定します。
4. 開発サーバーを再起動します。

本番運用では、適切なFirestoreセキュリティルールを設定してください。

## データ初期化

司会者画面の「データリセット」で、進行状態・参加者・回答を初期化できます。
