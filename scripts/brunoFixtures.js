import mongoose from "mongoose";
import Event from "../src/models/Event.js";
import Purchase from "../src/models/Purchase.js";
import Ticket from "../src/models/Ticket.js";
import User from "../src/models/User.js";
import { ROLES } from "../src/config/roles.js";

const IDS = {
  superAdmin: "64b000000000000000000001",
  verifyUser: "64b000000000000000000002",
  event: "64b0000000000000000000a1",
  eventToDelete: "64b0000000000000000000b2",
  pendingPurchase: "64b0000000000000000000c3",
};

const TEST_EMAILS = [
  "bruno.superadmin@ticketotest.com",
  "verificar.bruno@ticketotest.com",
  "bruno.registro@ticketotest.com",
];

const cleanupFixtures = async () => {
  const users = await User.find({ email: { $in: TEST_EMAILS } }).select("_id");
  const userIds = users.map((user) => user._id);

  const events = await Event.find({
    $or: [
      { _id: { $in: [IDS.event, IDS.eventToDelete] } },
      { createdBy: { $in: userIds } },
      { title: "Evento creado desde Bruno" },
    ],
  }).select("_id");
  const eventIds = events.map((event) => event._id);

  const purchases = await Purchase.find({
    $or: [{ user: { $in: userIds } }, { event: { $in: eventIds } }],
  }).select("_id");
  const purchaseIds = purchases.map((purchase) => purchase._id);

  if (purchaseIds.length) {
    await Ticket.deleteMany({
      $or: [
        { purchase: { $in: purchaseIds } },
        { user: { $in: userIds } },
        { event: { $in: eventIds } },
      ],
    });
  }

  await Purchase.deleteMany({
    $or: [{ user: { $in: userIds } }, { event: { $in: eventIds } }],
  });
  await Event.deleteMany({ _id: { $in: eventIds } });
  await User.deleteMany({ _id: { $in: userIds } });
};

const createFixtures = async () => {
  const superAdmin = await User.create({
    _id: IDS.superAdmin,
    username: "BrunoSuperAdmin",
    email: "bruno.superadmin@ticketotest.com",
    password: "Password123",
    role: ROLES.SUPERADMIN,
    emailVerified: true,
  });

  await User.create({
    _id: IDS.verifyUser,
    username: "BrunoVerificar",
    email: "verificar.bruno@ticketotest.com",
    password: "Password123",
    role: ROLES.CLIENTE,
    emailVerified: false,
    verificationCode: "123456",
    verificationCodeExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  const event = await Event.create({
    _id: IDS.event,
    title: "Evento Bruno (Edicion Inicial)",
    description: "Evento de prueba para la coleccion de Bruno.",
    date: new Date("2030-08-10T20:00:00-03:00"),
    location: "Auditorio Bruno, Rosario",
    price: 5000,
    capacity: 100,
    availableTickets: 50,
    category: "Otros",
    isActive: true,
    createdBy: superAdmin._id,
  });

  await Event.create({
    _id: IDS.eventToDelete,
    title: "Evento Bruno Para Desactivar",
    description: "Evento de prueba para el endpoint de baja logica.",
    date: new Date("2030-08-12T20:00:00-03:00"),
    location: "Auditorio Bruno, Rosario",
    price: 4000,
    capacity: 50,
    availableTickets: 20,
    category: "Otros",
    isActive: true,
    createdBy: superAdmin._id,
  });

  await Purchase.create({
    _id: IDS.pendingPurchase,
    user: superAdmin._id,
    event: event._id,
    quantity: 1,
    totalPrice: 5000,
    status: "pending",
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });
};

const run = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("Falta la variable de entorno MONGO_URI");
  }

  await mongoose.connect(process.env.MONGO_URI);
  await cleanupFixtures();
  await createFixtures();

  console.log("Fixtures de Bruno listos.");
  console.log("Superadmin: bruno.superadmin@ticketotest.com / Password123");
  console.log("Usuario a verificar: verificar.bruno@ticketotest.com / codigo 123456");
  console.log(`Evento: ${IDS.event}`);
  console.log(`Evento a desactivar: ${IDS.eventToDelete}`);
  console.log(`Compra pendiente: ${IDS.pendingPurchase}`);
};

run()
  .catch((error) => {
    console.error("Error al preparar los fixtures de Bruno:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
