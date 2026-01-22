import mongoose from "mongoose";

const { Schema } = mongoose;

const addressSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Adres başlığı gereklidir"],
      default: "Ev",
    },
    addressLine: {
      type: String,
      required: [true, "Adres satırı gereklidir"],
    },
    district: {
      type: String,
      required: [true, "İlçe gereklidir"],
    },
    city: {
      type: String,
      required: [true, "Şehir gereklidir"],
    },
    postalCode: {
      type: String,
    },
    phone: {
      type: String,
      required: [true, "Telefon numarası gereklidir"],
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    latitude: {
      type: Number,
    },
    longitude: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

const Address = mongoose.model("Address", addressSchema);
export default Address;
