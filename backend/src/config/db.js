import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

dotenv.config({ path: process.env.NODE_ENV === 'test' ? '.env.test' : '.env' });

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '12345',
    database: process.env.DB_NAME || 'mini_course_notes',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0, // 0 = không giới hạn hàng đợi
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    multipleStatements: true, // bật để chạy nhiều câu lệnh trong 1 query
})

export default pool;


// import { Sequelize } from "sequelize";
// const sequelize = new Sequelize(
//   process.env.DB_NAME || "notesdb",
//   process.env.DB_USER || "root",
//   process.env.DB_PASSWORD || "",
//   {
//     host: process.env.DB_HOST || "localhost",
//     dialect: "mysql",
//     logging: false
//   }
// );
// export default sequelize;