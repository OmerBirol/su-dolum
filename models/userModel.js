import mongoose from "mongoose";
import bcrypt from "bcrypt";
import validator from "validator";

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    username: {
      type: String,
      required: [true, "Kullanıcı adı gereklidir"],
      trim: true,
      lowercase: true,
      validate: [
        (value) => {
          const cleaned = value.replace(/[\s'-]/g, "");
          return validator.isAlpha(cleaned, "tr-TR");
        },
        "Sadece harf, boşluk, tire ve kesme işareti kullanılabilir",
      ],
    },
    email: {
      type: String,
      required: [true, "Email gereklidir"],
      unique: true,
      validate: [validator.isEmail, "Geçerli bir email adresi giriniz"],
    },
    password: {
      type: String,
      required: [true, "Şifre gereklidir"],
      minlength: [4, "En az 4 karakter olmalıdır"],
    },
    phone: {
      type: String,
      required: [true, "Telefon numarası gereklidir"],
    },
    role: {
      type: String,
      enum: ["user", "admin", "delivery"],
      default: "user",
    },
    avatar: {
      type: String,
      default: "",
    },
    subscriberNumber: {
      type: String,
      required: [true, "Abone numarası gereklidir"],
      unique: true,
      trim: true,
    },
    subscriber: {
      type: Schema.Types.ObjectId,
      ref: "Subscriber",
    },
    sessionActive: {
      type: Boolean,
      default: false,
    },
    sessionExpiresAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

const User = mongoose.model("User", userSchema);
export default User;
