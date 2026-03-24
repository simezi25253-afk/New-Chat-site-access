const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const Room = require("./models/Room");
require("dotenv").config();

const app = express();
app.use(express.urlencoded({ extended: true }));

// MongoDB 接続
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected (entrance)"))
  .catch(err => console.log(err));


// 入口フォーム（JWT を保持したまま表示）
app.get("/enter", (req, res) => {
  const token = req.query.token;

  if (!token) return res.send("トークンがありません。ログインしてください。");

  res.send(`
    <form action="/enter?token=${token}" method="POST">
      <input name="roomId" placeholder="ルームID (UUID)" required />
      <input name="password" placeholder="パスワード（任意）" />
      <button type="submit">入室</button>
    </form>
  `);
});


// 入室処理
app.post("/enter", async (req, res) => {
  const token = req.query.token;

  if (!token) return res.send("トークンがありません。ログインしてください。");

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res.send("トークンが無効です。ログインし直してください。");
  }

  const { roomId, password } = req.body;

  // ルーム検索
  const room = await Room.findOne({ roomId });

  if (!room) return res.send("このルームは存在しません。");

  // パスワードチェック（任意）
  if (room.password && room.password !== password) {
    return res.send("パスワードが違います。");
  }

  // 正常ならチャットルームへ JWT を付けて移動
  res.redirect(`/room/${roomId}?token=${token}`);
});


// チャットルーム本体（確認用）
app.get("/room/:roomId", async (req, res) => {
  const token = req.query.token;

  if (!token) return res.send("トークンがありません。ログインしてください。");

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res.send("トークンが無効です。ログインし直してください。");
  }

  const username = decoded.username;

  const room = await Room.findOne({ roomId: req.params.roomId });

  if (!room) return res.send("このルームは存在しません");

  res.send(`
    <h1>${room.roomName}</h1>
    <p>ルームID: ${room.roomId}</p>
    <p>ユーザー名: ${username}</p>
    <p>ここにチャットUIを入れる</p>
  `);
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Entrance running"));
