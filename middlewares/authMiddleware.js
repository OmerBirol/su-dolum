import User from "../models/userModel.js";
import jwt from "jsonwebtoken";

const checkUser = async (req, res, next) => {
  const token = req.cookies.jwt;

  if (token) {
    jwt.verify(token, process.env.JWT_SECRET, async (err, decodedToken) => {
      if (err) {
        console.log(err.message);
        res.locals.user = null;
        next();
      } else {
        const user = await User.findById(decodedToken.userId).populate("subscriber");
        if (
          !user ||
          !user.sessionActive ||
          (user.sessionExpiresAt && user.sessionExpiresAt <= new Date())
        ) {
          if (user && user.sessionExpiresAt && user.sessionExpiresAt <= new Date()) {
            await User.updateOne(
              { _id: user._id },
              { $set: { sessionActive: false, sessionExpiresAt: null } }
            );
          }
          res.locals.user = null;
          return next();
        }
        res.locals.user = user;
        next();
      }
    });
  } else {
    res.locals.user = null;
    next();
  }
};

const authenticateToken = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;

    if (token) {
      jwt.verify(token, process.env.JWT_SECRET, async (err, decodedToken) => {
        if (err) {
          console.log(err.message);
          return res.redirect("/login");
        }
        const user = await User.findById(decodedToken.userId);
        if (
          !user ||
          !user.sessionActive ||
          (user.sessionExpiresAt && user.sessionExpiresAt <= new Date())
        ) {
          if (user && user.sessionExpiresAt && user.sessionExpiresAt <= new Date()) {
            await User.updateOne(
              { _id: user._id },
              { $set: { sessionActive: false, sessionExpiresAt: null } }
            );
          }
          return res.redirect("/login");
        }
        next();
      });
    } else {
      res.redirect("/login");
    }
  } catch (error) {
    res.status(401).json({
      succeeded: false,
      error: "Yetkisiz erişim",
    });
  }
};

const isAdmin = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;
    if (token) {
      jwt.verify(token, process.env.JWT_SECRET, async (err, decodedToken) => {
        if (err) {
          return res.redirect("/login");
        }
        const user = await User.findById(decodedToken.userId);
        if (user && user.role === "admin") {
          next();
        } else {
          res.status(403).json({
            succeeded: false,
            error: "Admin yetkisi gereklidir",
          });
        }
      });
    } else {
      res.redirect("/login");
    }
  } catch (error) {
    res.status(401).json({
      succeeded: false,
      error: "Yetkisiz erişim",
    });
  }
};

export { authenticateToken, checkUser, isAdmin };
