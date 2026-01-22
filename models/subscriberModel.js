import mongoose from "mongoose";

const { Schema } = mongoose;

// Belediye abone veritabanı simülasyonu
const subscriberSchema = new Schema(
  {
    subscriberNumber: {
      type: String,
      required: [true, "Abone numarası gereklidir"],
      unique: true,
      trim: true,
    },
    fullName: {
      type: String,
      required: [true, "Ad soyad gereklidir"],
    },
    address: {
      type: String,
      required: [true, "Adres gereklidir"],
    },
    district: {
      type: String,
      required: [true, "İlçe gereklidir"],
    },
    city: {
      type: String,
      default: "Kütahya",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    currentBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Subscriber = mongoose.model("Subscriber", subscriberSchema);
export default Subscriber;
