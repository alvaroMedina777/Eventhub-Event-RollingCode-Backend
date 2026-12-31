import { Schema, model } from "mongoose";

const PurchaseSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    event: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["pending", "completed", "cancelled"],
      default: "pending",
    },
    expiresAt: {
      type: Date,
    },
    mpPreferenceId: {
      type: String,
    },
    mpPaymentId: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

PurchaseSchema.index({ status: 1, expiresAt: 1 });

PurchaseSchema.set("toJSON", {
  transform: (_, ret) => {
    delete ret.mpPreferenceId;
    delete ret.mpPaymentId;
    return ret;
  },
});

export default model("Purchase", PurchaseSchema);
