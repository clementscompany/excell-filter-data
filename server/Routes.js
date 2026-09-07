import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { UploadController } from "./controller/upload.controller.js";
import { ContatoController } from "./controller/contato.controller.js";

const Route = express.Router();

const uploadDir = process.env.SIPROA_UPLOAD_DIR
  ? path.resolve(process.env.SIPROA_UPLOAD_DIR)
  : path.resolve("uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const excelStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, "planilha-" + uniqueSuffix + ext);
  },
});

const excelFileFilter = (req, file, cb) => {
  const allowed = [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel",
  ];
  const ext = path.extname(file.originalname).toLowerCase();
  const extOk = [".xlsx", ".xls", ".csv"].includes(ext);
  if (allowed.includes(file.mimetype) || extOk) {
    cb(null, true);
  } else {
    cb(new Error("Tipo de arquivo inválido. Envie planilhas Excel (.xlsx, .xls, .csv)."), false);
  }
};

const uploadExcel = multer({
  storage: excelStorage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: excelFileFilter,
});

Route.get("/", (req, res) => {
  res.json({ status: "ok", message: "API Siproa - Gerenciador de Contatos" });
});

Route.post("/upload", uploadExcel.single("file"), UploadController.uploadFile);

Route.get("/contatos", ContatoController.listarTodos);
Route.get("/contatos/estatisticas", ContatoController.estatisticas);
Route.get("/contatos/download", ContatoController.downloadExcel);
Route.get("/contatos/:id", ContatoController.obterPorId);
Route.put("/contatos/:id", ContatoController.atualizar);
Route.delete("/contatos/limpar", ContatoController.deletarTodos);
Route.delete("/contatos/:id", ContatoController.deletar);

export { Route };
