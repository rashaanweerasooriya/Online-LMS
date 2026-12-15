import "dotenv/config";
import { PrismaClient } from "./generated/prisma/client.js";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const adapter = new PrismaMariaDb({
  host: "localhost",
  port: 3306,
  user: "root",
  password: "20021120",
  database: "student_db",
  connectionLimit: 5,
});

const prisma = new PrismaClient({ adapter });
export default prisma;