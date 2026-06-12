import express from "express";
import multer from "multer";
import { UploadController } from "./controller/upload.controller.js";
const Route = express.Router();
const upload = multer({ dest: "uploads/" });

Route.get("/", (req, res) => {
  res.send("Seja bem vindo");
});

Route.post("/upload", upload.single("file"), UploadController.uploadFile);

export { Route };
