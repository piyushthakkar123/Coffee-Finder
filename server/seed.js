require('dotenv').config();
const mongoose = require('mongoose');
const Shop = require('./models/Shop');

// All shops and reviews are fictional sample data.
const S = (name, city, address, lat, lng, priceLevel, tags, brews, hours, description, reviews) =>
  ({ name, city, address, priceLevel, tags, brews, hours, description,
     location: { type: 'Point', coordinates: [lng, lat] }, reviews });
const R = (name, rating, comment) => ({ name, rating, comment });

const shops = [
  S('Ember & Bean Roasters', 'Bengaluru', '12th Main, Indiranagar', 12.9784, 77.6408, 2,
    ['specialty', 'roastery', 'wifi'], ['Espresso', 'V60', 'Flat white'], 'Daily 8am-10pm',
    'Small-batch roastery with a glass-walled roasting room and a quiet upstairs for laptops.',
    [R('Anika', 5, 'Best flat white on this street.'), R('Dev', 4, 'Great beans, slightly crowded on weekends.')]),
  S('Filter Kaapi House', 'Bengaluru', '4th Block, Jayanagar', 12.9250, 77.5938, 1,
    ['filter coffee', 'vegetarian', 'breakfast'], ['Filter kaapi', 'Degree coffee'], 'Daily 6am-9pm',
    'Brass tumblers, frothy decoction coffee and crisp dosas since the first monsoon.',
    [R('Meera', 5, 'Authentic filter coffee, unbeatable value.'), R('Rohan', 5, 'Go before 9am.')]),
  S('The Slow Pour', 'Bengaluru', 'Koramangala 5th Block', 12.9352, 77.6245, 3,
    ['specialty', 'wifi', 'pet friendly'], ['Aeropress', 'Chemex', 'Siphon'], 'Mon-Sat 9am-11pm',
    'Pour-over bar with a rotating menu of single-origin lots from Chikmagalur and beyond.',
    [R('Sara', 5, 'Staff really know their beans.'), R('Imran', 4, 'Pricey but worth it.')]),
  S('Monsoon Cold Brew Lab', 'Bengaluru', 'HSR Layout Sector 2', 12.9116, 77.6389, 2,
    ['cold brew', 'outdoor seating', 'vegan'], ['Cold brew', 'Nitro', 'Oat latte'], 'Daily 10am-11pm',
    'Nitro taps, oat-milk everything and a shaded courtyard.',
    [R('Tara', 4, 'Nitro cold brew is dreamy.'), R('Kabir', 4, 'Lovely patio.')]),
  S('Cubbon Park Kiosk', 'Bengaluru', 'Kasturba Road', 12.9763, 77.5929, 1,
    ['outdoor seating', 'takeaway'], ['Espresso', 'Chai', 'Americano'], 'Daily 7am-7pm',
    'Walk-up kiosk by the park gate. Grab a cup and keep walking.',
    [R('Neha', 4, 'Perfect morning stop.')]),
  S('Malleshwaram Mugs', 'Bengaluru', '8th Cross, Malleshwaram', 13.0035, 77.5646, 1,
    ['filter coffee', 'breakfast', 'vegetarian'], ['Filter kaapi', 'Masala chai'], 'Daily 6am-8pm',
    'Neighbourhood classic with steel tumblers and fresh idlis.',
    [R('Lakshmi', 4, 'Feels like home.')]),
  S('Third Wave Terrace', 'Pune', 'Lane 5, Koregaon Park', 18.5362, 73.8940, 3,
    ['specialty', 'outdoor seating', 'wifi'], ['Espresso', 'Cortado', 'V60'], 'Daily 8am-11pm',
    'Rooftop terrace with a view of the tree-lined lanes and serious espresso.',
    [R('Ishaan', 5, 'Rooftop plus great coffee, rare combo.'), R('Pooja', 4, 'Book ahead on Sundays.')]),
  S('Cardamom Cup', 'Pune', 'Kalyani Nagar', 18.5463, 73.9030, 2,
    ['vegan', 'wifi', 'dessert'], ['Cardamom latte', 'Mocha', 'Cold coffee'], 'Daily 9am-10pm',
    'Spiced lattes, vegan brownies and shelves of second-hand novels.',
    [R('Zoya', 5, 'The cardamom latte is a must.'), R('Arjun', 4, 'Cosy reading nook.')]),
  S('Ghat Road Espresso', 'Pune', 'Aundh Gaon', 18.5590, 73.8077, 2,
    ['roastery', 'takeaway', 'pet friendly'], ['Espresso', 'Mocha', 'Affogato'], 'Mon-Sun 7am-9pm',
    'Dark-roast espresso bar run by two ex-bikers. Dogs get biscuits.',
    [R('Vikram', 4, 'Strong, bold, honest coffee.')]),
  S('Baner Pour Project', 'Pune', 'Baner Road', 18.5590, 73.7868, 2,
    ['specialty', 'wifi', 'breakfast'], ['V60', 'Cappuccino', 'Cold brew'], 'Daily 8am-10pm',
    'Light-roast lovers welcome. Great sourdough toasts too.',
    [R('Sneha', 4, 'Good for working mornings.'), R('Raj', 3, 'Service can be slow.')]),
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/coffee-finder');
  await Shop.deleteMany({});
  for (const s of shops) { const doc = new Shop(s); doc.recalc(); await doc.save(); }
  console.log(`Seeded ${shops.length} coffee shops`);
  await mongoose.disconnect();
})().catch((e) => { console.error(e.message); process.exit(1); });
