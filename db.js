import mongoose from "mongoose";

const conn = () => {
  mongoose
    .connect(process.env.DB_URI, {
      dbName: "water_filling_service",
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    .then(() => {
      console.log("Veritabanına başarıyla bağlandı");
    })
    .catch((err) => {
      console.log(`Veritabanı bağlantı hatası: ${err}`);
    });
};

export default conn;
