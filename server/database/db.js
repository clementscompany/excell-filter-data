import sqlite3 from "sqlite3";
export const DB = new sqlite3.Database("excell_sistem.db");
export const CreateTable = () => {
  console.log("Criando tabela...");
};
CreateTable();
