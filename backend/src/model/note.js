// import { DataTypes } from "sequelize";
// import sequelize from "../config/db.js";
// import User from "./User.js";

// const Note = sequelize.define("Note", {
//     title: { type: DataTypes.STRING, allowNull: false },
//     content: { type: DataTypes.TEXT },
//     image_url: { type: DataTypes.STRING },
//     is_public: { type: DataTypes.BOOLEAN, defaultValue: false },
// });

// // liên kết
// User.hasMany(Note, { foreignKey: "user_id" });
// Note.belongsTo(User, { foreignKey: "user_id" });

// export default Note;