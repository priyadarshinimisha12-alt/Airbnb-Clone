import Listing from "../models/Listing.js";

export const getListings = async (req, res) => {
  try {
    const { category, search, maxPrice, maxprice } = req.query;
    const filter = {};

    if (category && category !== "All") {
      filter.category = category;
    }

    if (search && search.trim()) {
      const trimmed = search.trim();
      filter.$or = [
        { location: { $regex: trimmed, $options: "i" } },
        { title: { $regex: trimmed, $options: "i" } },
      ];
    }

    const priceCap = maxPrice ?? maxprice;
    if (priceCap !== undefined && priceCap !== "") {
      filter.price = { $lte: Number(priceCap) };
    }

    const listings = await Listing.find(filter).sort({ createdAt: -1 });
    res.json(listings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getListingById = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }
    res.json(listing);
  } catch (error) {
    res.status(404).json({ message: "Invalid Listing ID" });
  }
};
