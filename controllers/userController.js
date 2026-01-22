import User from "../models/userModel.js";
import Subscriber from "../models/subscriberModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const SESSION_DAYS = 7;

const createToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: `${SESSION_DAYS}d`,
  });
};

// Kayıt
export const register = async (req, res) => {
  try {
    const { username, email, password, phone, subscriberNumber } = req.body;

    // Abone numarası kontrolü
    if (!subscriberNumber || subscriberNumber.trim() === "") {
      return res.status(400).render("register", {
        error: "Abone numarası gereklidir",
        user: res.locals.user,
        username,
        email,
        phone,
      });
    }

    // Abone numarasının belediye veritabanında olup olmadığını kontrol et
    const subscriber = await Subscriber.findOne({
      subscriberNumber: subscriberNumber.trim(),
      isActive: true,
    });

    if (!subscriber) {
      return res.status(400).render("register", {
        error: "Abone numarası bulunamadı veya aktif değil. Lütfen geçerli bir abone numarası giriniz.",
        user: res.locals.user,
        username,
        email,
        phone,
        subscriberNumber,
      });
    }

    // Abone numarası ile ad soyad eşleşmesi kontrolü
    const normalizeName = (value) =>
      value
        .trim()
        .toLocaleLowerCase("tr-TR")
        .replace(/\s+/g, " ");
    if (normalizeName(username) !== normalizeName(subscriber.fullName)) {
      return res.status(400).render("register", {
        error: "Ad Soyad, abone numarasındaki isim ile eşleşmelidir",
        user: res.locals.user,
        email,
        phone,
        subscriberNumber,
      });
    }

    // Bu abone numarası ile daha önce kayıt olunmuş mu kontrol et
    const existingSubscriberUser = await User.findOne({
      subscriberNumber: subscriberNumber.trim(),
    });

    if (existingSubscriberUser) {
      return res.status(400).render("register", {
        error: "Bu abone numarası ile zaten bir hesap oluşturulmuş. Lütfen giriş yapın.",
        user: res.locals.user,
        username,
        email,
        phone,
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).render("register", {
        error: "Bu email adresi zaten kullanılıyor",
        user: res.locals.user,
        username,
        phone,
        subscriberNumber,
      });
    }

    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      return res.status(400).render("register", {
        error: "Bu kullanıcı adı zaten alınmış",
        user: res.locals.user,
        email,
        phone,
        subscriberNumber,
      });
    }

    const user = await User.create({
      username,
      email,
      password,
      phone,
      subscriberNumber: subscriberNumber.trim(),
      subscriber: subscriber._id,
      sessionActive: true,
      sessionExpiresAt: new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000),
    });

    const token = createToken(user._id);
    res.cookie("jwt", token, {
      httpOnly: true,
      maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000, // 7 gün
    });

    res.redirect("/dashboard");
  } catch (error) {
    res.status(400).render("register", {
      error: error.message,
      user: res.locals.user,
    });
  }
};

// Giriş
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).render("login", {
        error: "Email veya şifre hatalı",
        user: res.locals.user,
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).render("login", {
        error: "Email veya şifre hatalı",
        user: res.locals.user,
      });
    }

    // Tek aktif oturum kontrolü
    if (user.sessionActive && user.sessionExpiresAt && user.sessionExpiresAt > new Date()) {
      return res.status(403).render("login", {
        error: "Bu abone numarası ile aktif bir oturum bulunuyor. Lütfen önce çıkış yapın.",
        user: res.locals.user,
      });
    }

    user.sessionActive = true;
    user.sessionExpiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
    await user.save();

    const token = createToken(user._id);
    res.cookie("jwt", token, {
      httpOnly: true,
      maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000, // 7 gün
    });

    res.redirect("/dashboard");
  } catch (error) {
    res.status(400).render("login", {
      error: error.message,
      user: res.locals.user,
    });
  }
};

// Çıkış
export const logout = async (req, res) => {
  try {
    const token = req.cookies.jwt;
    if (token) {
      jwt.verify(token, process.env.JWT_SECRET, async (err, decodedToken) => {
        if (!err && decodedToken?.userId) {
          await User.updateOne(
            { _id: decodedToken.userId },
            { $set: { sessionActive: false, sessionExpiresAt: null } }
          );
        }
      });
    }
  } finally {
    res.cookie("jwt", "", { maxAge: 1 });
    res.redirect("/");
  }
};
