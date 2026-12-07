const FIREBASE_URL = "https://game-blast-f45bb-default-rtdb.firebaseio.com";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const room = req.query.room || "arena1";
  const pid = req.query.pid;
  const rawData = req.query.data;

  const tasks = [];

  // 1. Passthrough: write whatever dictionary was sent directly to Firebase
  if (pid && rawData) {
    const payload = JSON.parse(rawData);
    payload._ts = Date.now();

    tasks.push(
      fetch(`${FIREBASE_URL}/rooms/${room}/${pid}.json`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
    );
  }

  // 2. Passthrough: read the raw Firebase room dictionary in parallel
  const readPromise = fetch(`${FIREBASE_URL}/rooms/${room}.json`).then((r) => r.text());
  tasks.push(readPromise);

  const results = await Promise.all(tasks);
  const roomJson = results[results.length - 1];

  res.setHeader("Content-Type", "application/json");
  return res.status(200).send(roomJson);
}
