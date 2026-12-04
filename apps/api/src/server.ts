
import "dotenv/config";
import app from "./app.js";

const PORT = Number(process.env.API_PORT) || 5000;

app.listen(PORT, () => {
  console.log(`ClientSphere API running at http://localhost:${PORT}`);
});
