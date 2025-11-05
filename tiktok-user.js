
// netlify/functions/tiktok-user.js
import fetch from 'node-fetch';

export default async function handler(req, res) {
  const { username } = req.query;
  res.setHeader('Access-Control-Allow-Origin', '*'); // ✅ allow frontend access

  if (!username) {
    return res.status(400).json({ error: 'Missing username' });
  }

  try {
    const url = `https://tiktok-api23.p.rapidapi.com/api/user/info?uniqueId=${encodeURIComponent(username.replace('@', ''))}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'x-rapidapi-host': 'tiktok-api23.p.rapidapi.com',
        'x-rapidapi-key': 'f135804871msh61ffe40455a2158p10d340jsn95c8ba297260' // 👉 ใส่คีย์ของคุณตรงนี้
      }
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).send(text);
    }

    const data = await response.json();
    if (!data || !data.user) {
      return res.status(404).json({ error: 'User not found or invalid response' });
    }

    const user = data.user;
    return res.status(200).json({
      username: user.uniqueId || username,
      nickname: user.nickname,
      avatar: user.avatarLarger || user.avatarMedium,
      followerCount: user.stats?.followerCount || 0,
      followingCount: user.stats?.followingCount || 0,
      heartCount: user.stats?.heartCount || 0
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}
