const cors = require("cors");
const express = require("express");
const PushController = require("./controllers/push_controller");
const MenuController = require("./controllers/menu_controller");

const app = express();
const allowedOrigin = process.env.PUSH_ALLOWED_ORIGIN || "http://localhost:5173";

app.use(cors({ origin: allowedOrigin, methods: ["GET", "POST", "DELETE"], allowedHeaders: ["Content-Type", "Authorization"] }));
app.use(express.json({ limit: "5mb" }));
app.use("/api/push", new PushController().router);
app.use("/api/menu", new MenuController().router);
app.get("/health", (_request, response) => response.json({ status: "online" }));

if (require.main === module) {
  const port = Number(process.env.PORT) || 8001;
  app.listen(port, () => console.log(`Bix Rio site API listening on port ${port}`));
}

module.exports = app;
