import mongoose from "mongoose";

const { Schema } = mongoose;

// Su yükleme işlemi modeli (eski Order modeli yerine)
const waterLoadSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    subscriber: {
      type: Schema.Types.ObjectId,
      ref: "Subscriber",
      required: true,
    },
    subscriberNumber: {
      type: String,
      required: [true, "Abone numarası gereklidir"],
    },
    amount: {
      type: Number,
      required: [true, "Yükleme miktarı gereklidir"],
      min: [50, "Minimum yükleme miktarı 50₺"],
    },
    paymentMethod: {
      type: String,
      enum: ["credit_card", "debit_card"],
      default: "credit_card",
    },
    cardLastFour: {
      type: String,
      required: true,
      maxlength: 4,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "completed", "failed", "refunded"],
      default: "pending",
    },
    transactionId: {
      type: String,
      unique: true,
    },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed", "cancelled"],
      default: "pending",
    },
    notes: {
      type: String,
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  }
);

const WaterLoad = mongoose.model("WaterLoad", waterLoadSchema);
export default WaterLoad;
