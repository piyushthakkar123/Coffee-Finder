const express = require('express');
const Shop = require('../models/Shop');
const router = express.Router();

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const km = (lat1, lng1, lat2, lng2) => {
  const R = 6371, rad = (d) => (d * Math.PI) / 180;
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
};
const list = (v) => (Array.isArray(v) ? v : String(v || '').split(',')).map((x) => x.trim()).filter(Boolean);

// GET /api/shops?q=&tags=wifi,vegan&minRating=4&maxPrice=2&lat=&lng=&radius=&sort=rating|distance|reviews|name
router.get('/', async (req, res, next) => {
  try {
    const { q, tags, minRating, maxPrice, lat, lng, radius, sort } = req.query;
    const filter = {};
    if (q && q.trim()) {
      const r = new RegExp(esc(q.trim()), 'i');
      filter.$or = [{ name: r }, { city: r }, { address: r }, { brews: r }, { tags: r }];
    }
    if (tags) filter.tags = { $all: list(tags) };
    if (minRating) filter.avgRating = { $gte: Number(minRating) };
    if (maxPrice) filter.priceLevel = { $lte: Number(maxPrice) };

    let shops = await Shop.find(filter).select('-reviews').lean();

    if (lat && lng) {
      shops.forEach((s) => {
        s.distanceKm = km(+lat, +lng, s.location.coordinates[1], s.location.coordinates[0]);
      });
      if (radius) shops = shops.filter((s) => s.distanceKm <= Number(radius));
    }
    const sorters = {
      rating: (a, b) => b.avgRating - a.avgRating || b.reviewCount - a.reviewCount,
      reviews: (a, b) => b.reviewCount - a.reviewCount,
      name: (a, b) => a.name.localeCompare(b.name),
      distance: (a, b) => (a.distanceKm ?? 1e9) - (b.distanceKm ?? 1e9),
    };
    shops.sort(sorters[sort] || sorters.rating);
    res.json(shops);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) return res.status(404).json({ message: 'Coffee shop not found' });
    res.json(shop);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, address, city, lat, lng, description, tags, brews, priceLevel, hours } = req.body;
    if (!name || !address || !city) return res.status(400).json({ message: 'Name, address and city are required' });
    if (isNaN(lat) || isNaN(lng) || lat === '' || lng === '' || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      return res.status(400).json({ message: 'Enter a valid latitude (-90 to 90) and longitude (-180 to 180)' });
    }
    const shop = await Shop.create({
      name, address, city, description, hours,
      priceLevel: Number(priceLevel) || 2,
      tags: list(tags), brews: list(brews),
      location: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
    });
    res.status(201).json(shop);
  } catch (e) { next(e); }
});

router.post('/:id/reviews', async (req, res, next) => {
  try {
    const { name, rating, comment } = req.body;
    const shop = await Shop.findById(req.params.id);
    if (!shop) return res.status(404).json({ message: 'Coffee shop not found' });
    shop.reviews.unshift({ name, rating: Number(rating), comment });
    shop.recalc();
    await shop.save();
    res.status(201).json(shop);
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!process.env.ADMIN_KEY || req.get('x-admin-key') !== process.env.ADMIN_KEY) {
      return res.status(401).json({ message: 'Missing or wrong x-admin-key header' });
    }
    const shop = await Shop.findByIdAndDelete(req.params.id);
    if (!shop) return res.status(404).json({ message: 'Coffee shop not found' });
    res.json({ message: 'Deleted' });
  } catch (e) { next(e); }
});

module.exports = router;
