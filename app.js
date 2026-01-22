import express from "express";
import dotenv from "dotenv";
import conn from "./db.js";
import cookieParser from "cookie-parser";
import methodOverride from "method-override";
import { checkUser } from "./middlewares/authMiddleware.js";

import pageRoute from "./routes/pageRoutes.js";
import userRoute from "./routes/userRoutes.js";
import waterLoadRoutes from "./routes/waterLoadRoutes.js";
import subscriberRoutes from "./routes/subscriberRoutes.js";
import addressRoutes from "./routes/addressRoutes.js";

dotenv.config();

// DB bağlantısı
conn();

const app = express();
const port = process.env.PORT || 3000;

// Express ayarları
app.set("view engine", "ejs");

app.use(express.static("public"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
  methodOverride("_method", {
    methods: ["POST", "GET"],
  })
);

// Routes
app.use(checkUser);
app.use("/", pageRoute);
app.use("/users", userRoute);
app.use("/water-load", waterLoadRoutes);
app.use("/subscriber", subscriberRoutes);
app.use("/addresses", addressRoutes);

// 404 sayfası
app.use((req, res) => {
  res.status(404).render("error", {
    error: "Sayfa bulunamadı",
    user: res.locals.user,
  });
});

app.listen(port, () => {
  console.log(`Uygulama ${port} portunda çalışıyor`);
});
