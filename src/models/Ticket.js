import { Schema, model } from "mongoose";
import { randomUUID } from "crypto"; // importo la función randomUUID para los códigos únicos.

const TicketSchema = new Schema(
  {
    purchase: {
      type: Schema.Types.ObjectId,
      ref: "Purchase",
      required: true,
    },
    event: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    number: {
      type: Number,
      required: true,
      min: 1,
    },
    // código único para validar la entrada (por ejemplo, en un QR).
    code: {
      type: String,
      unique: true,
      default: () => randomUUID(),
    },
    status: {
      type: String,
      enum: ["valid", "used", "cancelled"],
      default: "valid",
    },
  },
  {
    timestamps: true,
  },
);

TicketSchema.index({ purchase: 1, number: 1 }, { unique: true });

export default model("Ticket", TicketSchema);
