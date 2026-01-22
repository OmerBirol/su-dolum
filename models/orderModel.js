import mongoose from "mongoose";

const { Schema } = mongoose;

const orderSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    address: {
      type: Schema.Types.ObjectId,
      ref: "Address",
      required: true,
    },
    waterType: {
      type: String,
      enum: ["normal", "mineral", "alkali"],
      default: "normal",
      required: true,
    },
    quantity: {
      type: Number,
      required: [true, "Miktar gereklidir"],
      min: [1, "En az 1 adet olmalıdır"],
    },
    unit: {
      type: String,
      enum: ["19lt", "5lt", "1lt"],
      default: "19lt",
      required: true,
    },
    scheduledDate: {
      type: Date,
      required: [true, "Tarih gereklidir"],
    },
    scheduledTime: {
      type: String,
      required: [true, "Saat gereklidir"],
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "in_progress", "delivered", "cancelled"],
      default: "pending",
    },
    deliveryPerson: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    totalPrice: {
      type: Number,
      required: true,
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

const Order = mongoose.model("Order", orderSchema);
export default Order;
