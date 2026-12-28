import mongoose from "mongoose";
import { dbConnect } from "../src/config/database.js";
import { ROLES } from "../src/config/roles.js";
import Event from "../src/models/Event.js";
import User from "../src/models/User.js";

const SEED_EVENTS = [
  {
    title: "Noche de Rock en el Anfiteatro",
    description:
      "Una noche con las bandas más pesadas de la escena local, sonido en vivo y teloneros sorpresa.",
    category: "Musica & Recitales",
    location: "Anfiteatro Municipal, Av. Costanera 1200, Rosario",
    date: "2027-03-14T20:30:00-03:00",
    price: 18500,
    capacity: 200,
    availableTickets: 120,
    image: "/images/events/event-01.webp",
  },
  {
    title: "Festival Internacional de Música Independiente: Edición Aniversario 2027",
    description:
      "Tres escenarios, veinte bandas y una jornada completa dedicada a la música independiente.",
    category: "Musica & Recitales",
    location: "Parque de la Ciudad, Av. de los Constituyentes 4400, Buenos Aires",
    date: "2027-03-27T12:00:00-03:00",
    price: 32000,
    capacity: 1000,
    availableTickets: 800,
    image: "/images/events/event-02.webp",
  },
  {
    title: "Feria de Sabores de Otoño",
    description:
      "Más de cuarenta puestos de cocina de autor, productores locales y degustaciones guiadas.",
    category: "Gastronomia & Ferias",
    location: "Mercado de las Artes, Pasaje San Lorenzo 250, Buenos Aires",
    date: "2027-04-05T11:00:00-03:00",
    price: 7500,
    capacity: 400,
    availableTickets: 300,
    image: "/images/events/event-03.webp",
  },
  {
    title: "Ruta del Vino y la Empanada",
    description:
      "Recorrido por los viñedos de la bodega con maridaje de vinos de guarda y empanadas regionales.",
    category: "Gastronomia & Ferias",
    location: "Bodega San Ignacio, Ruta Provincial 15 km 4, Mendoza",
    date: "2027-04-18T15:00:00-03:00",
    price: 22000,
    capacity: 100,
    availableTickets: 80,
    image: "/images/events/event-04.webp",
  },
  {
    title: "Mercado de Food Trucks del Río",
    description:
      "Food trucks, música en vivo y mesas comunitarias frente al río. Entrada libre para menores.",
    category: "Gastronomia & Ferias",
    location: "Costanera Central, Av. Belgrano y el río, Rosario",
    date: "2027-05-09T12:00:00-03:00",
    price: 3500,
    capacity: 300,
    availableTickets: 200,
    image: "/images/events/event-05.webp",
  },
  {
    title: "Stand Up: Sin Filtro",
    description:
      "Un espectáculo de humor de una hora y media con material nuevo y participación del público.",
    category: "Teatro & Stand Up",
    location: "Sala Molinos, Bv. San Juan 85, Córdoba",
    date: "2027-02-20T21:00:00-03:00",
    price: 12000,
    capacity: 80,
    availableTickets: 60,
    image: "/images/events/event-06.webp",
  },
  {
    title: "Improvisación Total: Noche de Impro",
    description:
      "Formato de improvisación teatral largo: el público elige las reglas y el elenco arma la historia.",
    category: "Teatro & Stand Up",
    location: "Centro Cultural Pasaje, Calle 50 n.º 620, La Plata",
    date: "2027-01-10T20:00:00-03:00",
    price: 8000,
    capacity: 60,
    availableTickets: 45,
    image: "/images/events/event-07.webp",
  },
  {
    title: "La Casa de los Espejos",
    description:
      "Drama contemporáneo en tres actos con escenografía rotativa y música original en vivo.",
    category: "Teatro & Stand Up",
    location: "Teatro El Galpón, Av. Corrientes 3100, Buenos Aires",
    date: "2027-03-02T19:30:00-03:00",
    price: 15000,
    capacity: 50,
    availableTickets: 40,
    image: "/images/events/event-15.webp",
  },
  {
    title: "Convención de Cosplay y Gaming",
    description:
      "Torneos, stands de ilustración, charlas y concurso de cosplay con jurado internacional.",
    category: "Otros",
    location: "Predio Ferial La Plata, Av. 32 y 25, La Plata",
    date: "2027-05-16T10:00:00-03:00",
    price: 9500,
    capacity: 600,
    availableTickets: 500,
    image: "/images/events/event-13.webp",
  },
  {
    title: "Maratón Solidaria 10K",
    description:
      "Carrera recreativa de 10 km con circuito certificado. Lo recaudado se dona al comedor del barrio.",
    category: "Otros",
    location: "Parque Independencia, Bv. Oroño 1200, Rosario",
    date: "2027-06-06T08:00:00-03:00",
    price: 6000,
    capacity: 1200,
    availableTickets: 1000,
    image: "/images/events/event-14.webp",
  },
  {
    title: "Festival Electrónico del Sur",
    description:
      "Noche de techno y house con dos pistas simultáneas y visuales generativos en pantalla gigante.",
    category: "Musica & Recitales",
    location: "Galpón Sur, Av. Juan B. Justo 4500, Mar del Plata",
    date: "2027-01-24T23:00:00-03:00",
    price: 42000,
    capacity: 400,
    availableTickets: 0,
    image: "/images/events/event-11.webp",
  },
  {
    title: "Recital de Despedida: Invierno Andino",
    description:
      "La banda cierra su gira con un repaso de todo su repertorio y una sección acústica.",
    category: "Musica & Recitales",
    location: "Estadio Atenas, Av. Ramón Quevedo 1100, Córdoba",
    date: "2027-02-28T20:00:00-03:00",
    price: 25000,
    capacity: 300,
    availableTickets: 0,
    image: "/images/events/event-12.webp",
  },
];

const getSeedOrganizer = async () => {
  const existing = await User.findOne({
    role: { $in: [ROLES.ORGANIZADOR, ROLES.SUPERADMIN] },
  }).sort({ createdAt: 1 });

  if (existing) return existing;

  const password = process.env.SEED_ORGANIZER_PASSWORD;

  if (!password) {
    throw new Error(
      "Definí SEED_ORGANIZER_PASSWORD para crear el organizador de prueba",
    );
  }

  const organizer = await User.create({
    username: "OrganizadorDemo",
    email: "organizador.demo@eventhub.com",
    password,
    role: ROLES.ORGANIZADOR,
    emailVerified: true,
  });

  console.log(`Organizador de prueba creado: ${organizer.email}`);
  return organizer;
};

const seedEvents = async () => {
  try {
    await dbConnect();
    const organizer = await getSeedOrganizer();

    const operations = SEED_EVENTS.map((event) => ({
      updateOne: {
        filter: { title: event.title },
        update: {
          $setOnInsert: {
            ...event,
            date: new Date(event.date),
            createdBy: organizer._id,
            isActive: true,
          },
        },
        upsert: true,
      },
    }));

    const result = await Event.bulkWrite(operations);

    console.log(`Eventos insertados: ${result.upsertedCount}`);
    console.log(
      `Eventos ya existentes: ${SEED_EVENTS.length - result.upsertedCount}`,
    );
  } finally {
    await mongoose.disconnect();
  }
};

seedEvents().catch((error) => {
  console.error("Error al cargar los eventos de prueba:", error.message);
  process.exitCode = 1;
});
