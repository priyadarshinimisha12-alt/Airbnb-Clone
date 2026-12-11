import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Listing from "../models/Listing.js";

dotenv.config();

const INITIAL_LISTINGS = [
  {
    title: "Cliffside Infinity Pool Villa",
    location: "North Goa, India",
    category: "Amazing Pools",
    distance: "150 meters to beach",
    dates: "15–20 Nov",
    price: 12500,
    rating: 4.94,
    isGuestFavourite: true,
    image:
      "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Cedar Glass A-Frame Cabin",
    location: "Manali, Himachal Pradesh",
    category: "Cabins",
    distance: "Mountain & valley views",
    dates: "22–27 Nov",
    price: 6800,
    rating: 4.89,
    isGuestFavourite: true,
    image:
      "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Heritage Haveli Suite with Lake View",
    location: "Udaipur, Rajasthan",
    category: "Historical",
    distance: "Overlooking Lake Pichola",
    dates: "1–6 Dec",
    price: 9200,
    rating: 4.97,
    isGuestFavourite: true,
    image:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Private Beachfront Eco Cottage",
    location: "Varkala, Kerala",
    category: "Beachfront",
    distance: "Direct cliff beach access",
    dates: "18–23 Nov",
    price: 5400,
    rating: 4.82,
    isGuestFavourite: false,
    image:
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Luxury Sky Penthouse Studio",
    location: "Bandra West, Mumbai",
    category: "Trending",
    distance: "Sea link view",
    dates: "5–10 Dec",
    price: 11000,
    rating: 4.91,
    isGuestFavourite: false,
    image:
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Misty Tea Estate Glass Bungalow",
    location: "Munnar, Kerala",
    category: "Mountains",
    distance: "Surrounded by tea gardens",
    dates: "10–15 Dec",
    price: 7500,
    rating: 4.95,
    isGuestFavourite: true,
    image:
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Himalayan Pine Treehouse",
    location: "Jibhi, Himachal Pradesh",
    category: "Cabins",
    distance: "Forest trail access",
    dates: "25–30 Nov",
    price: 4900,
    rating: 4.88,
    isGuestFavourite: false,
    image:
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Minimalist Courtyard Pool Villa",
    location: "Alibaug, Maharashtra",
    category: "Amazing Pools",
    distance: "10 mins from Mandwa Jetty",
    dates: "12–17 Dec",
    price: 14500,
    rating: 4.92,
    isGuestFavourite: true,
    image:
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80",
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    let insertedCount = 0;
    let skippedCount = 0;

    for (const item of INITIAL_LISTINGS) {
      const existing = await Listing.findOne({
        title: item.title,
        location: item.location,
      }).select("_id");

      if (existing) {
        skippedCount += 1;
        continue;
      }

      await Listing.create(item);
      insertedCount += 1;
    }

    console.log(
      `Safe seed complete: ${insertedCount} inserted, ${skippedCount} already existed (existing records preserved).`
    );
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
};

seedDatabase();
