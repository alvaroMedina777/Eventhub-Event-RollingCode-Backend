import { Schema, model } from "mongoose";

const EventSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    date: {
      type: Date,
      required: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      default: 0,
      min: 0,
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
    },
    // entradas que quedan para vender, no pueden superar la capacidad.
    availableTickets: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: function (value) {
          return value <= this.capacity;
        },
        message: "Las entradas disponibles no pueden superar la capacidad",
      },
    },
    image: {
      type: String,
    },
    category: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // referencia al user que creó el evento.
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// indices para los filtros y el ordenamiento del listado de eventos
EventSchema.index({ isActive: 1, date: 1 });
EventSchema.index({ isActive: 1, price: 1 });
EventSchema.index({ isActive: 1, title: 1 });
EventSchema.index({ isActive: 1, createdAt: 1 });
EventSchema.index({ isActive: 1, category: 1 });
EventSchema.index({ createdBy: 1, isActive: 1 });

export default model("Event", EventSchema);
