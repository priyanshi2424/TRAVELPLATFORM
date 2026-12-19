import Restaurant from "../../models/restaurant.model.js";

const getRestaurants = async (query) => {
  const {
    search,
    city,
    category,
    minPrice,
    maxPrice,
    page = 1,
    limit = 12,
  } = query;

  const filter = {
    status: "published",
    vegetarian: true,
  };

  if (city) {
    filter.city = { $regex: `^${city}$`, $options: "i" };
  }

  if (category) {
    filter.category = { $regex: `^${category}$`, $options: "i" };
  }

  if (search) {
    const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      { name: { $regex: safeSearch, $options: "i" } },
      { city: { $regex: safeSearch, $options: "i" } },
      { location: { $regex: safeSearch, $options: "i" } },
      { cuisine: { $regex: safeSearch, $options: "i" } },
    ];
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.priceForTwo = {};

    if (minPrice !== undefined) {
      filter.priceForTwo.$gte = Number(minPrice);
    }

    if (maxPrice !== undefined) {
      filter.priceForTwo.$lte = Number(maxPrice);
    }
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [restaurants, totalRestaurants] = await Promise.all([
    Restaurant.find(filter)
      .select("-createdBy -updatedBy -__v")
      .sort({ rating: -1, name: 1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),

    Restaurant.countDocuments(filter),
  ]);

  return {
    restaurants,
    pagination: {
      currentPage: Number(page),
      pageSize: Number(limit),
      totalRestaurants,
      totalPages: Math.ceil(totalRestaurants / Number(limit)),
    },
  };
};

export default getRestaurants;