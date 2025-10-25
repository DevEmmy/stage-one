import express from "express";
import dotenv from "dotenv";
import expressRateLimit from "express-rate-limit";
import morgan from "morgan";
import cors from "cors";
import { connectDB } from "./configs/db";
import StringController from "./src/controller";
dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

const limiter = expressRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: "Too many requests, please try again later.",
    statusCode: 429,
});

connectDB();

app.use(cors());
app.use(express.json());
app.use(limiter);
app.use(morgan("combined"));

app.post("/strings", (req, res) => StringController.createString(req, res));

app.get("/strings/:string_value", (req, res) => StringController.getString(req, res));

app.get("/strings", (req, res) => StringController.getAllStrings(req, res));

app.get("/strings/filter-by-natural-language", (req, res) => StringController.filterByNaturalLanguage(req, res));

app.delete("/strings/:string_value", (req, res) => StringController.deleteString(req, res));

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});