import express from "express";
import productsRouter from "./routes/productsRouter.js";
import usersRouter from "./routes/usersRouter.js";

import requestInfo from "./middlewares/requestInfo.js";
import dotenv from "dotenv";
dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.use(requestInfo);

app.get("/", (req, res) => {
  res.json({ message: "Welcome to the PostgresSQL API" });
});

app.use("/api/products", productsRouter);
app.use("/api/users", usersRouter);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send("Something broke!");
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
