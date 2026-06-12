import xlsx from "xlsx";
import { DbModule } from "../database/models/database.module.js";
export class UploadController {
  static async uploadFile(req, res) {
    try {
      if (!req.file) {
        return res.status(400).send("Nenhum arquivo enviado.");
      }

      const workbook = xlsx.readFile(req.file.path);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const rows = xlsx.utils.sheet_to_json(worksheet);

      const map = new Map();
      const duplicados = [];

      const allData = await DbModule.GetAllClientes();

      // for (const row of rows) {
      //   const contribuinte = row["Contribuinte"];
      //   if (map.has(contribuinte)) {
      //     duplicados.push(row);
      //   } else {
      //     map.set(contribuinte, row);
      //   }
      // }

      // if (allData.length === 0) {
      //   const constREgisterPRomisse = Promise.allSettled((rows.map(row => DbModule.InsertCliente(row))));
      //   await constREgisterPRomisse;

      //   res.status(200).json({
      //     message: "Arquivo processado com sucesso",
      //     data: []
      //   });

      //   return;
      // }




      res.status(200).json({
        message: "Arquivo processado com sucesso",
        data: rows,
      });

    } catch (error) {
      console.error(error);
      return res.status(500).json({
        error: "Erro ao processar planilha"
      });
    }
  }
}