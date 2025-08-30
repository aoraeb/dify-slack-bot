const { App } = require('@slack/bolt');
const axios = require('axios');
require('dotenv').config();

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET
});

const DIFY_API_KEY = process.env.DIFY_API_KEY;
const DIFY_API_ENDPOINT = process.env.DIFY_API_ENDPOINT;

// Slackでメンションされた時の処理
app.event('app_mention', async ({ event, say }) => {
  try {
    // メンションのテキストを取得
    const userMessage = event.text.replace(/<@[A-Z0-9]+>\s*/, '').trim();

    // Dify APIにリクエストを送信
    const response = await axios.post(
      DIFY_API_ENDPOINT,
      {
        inputs: {},
        query: userMessage,
        response_mode: 'blocking', // シンプルな応答を待つモード
        user: event.user, // 誰からのメッセージかをDifyに伝える
        conversation_id: `slack-${event.channel}` // チャンネルごとに会話を管理
      },
      {
        headers: {
          'Authorization': `Bearer ${DIFY_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    // Difyからの応答をSlackのスレッドに返信
    await say({
      text: response.data.answer,
      thread_ts: event.ts // 元のメッセージにスレッドで返信
    });

  } catch (error) {
    console.error("エラー発生:", error);
    await say({
      text: '申し訳ありません、エラーが発生しました。',
      thread_ts: event.ts
    });
  }
});

(async () => {
  await app.start(process.env.PORT || 3000);
  console.log('⚡️ Slack Botが起動しました！');
})();