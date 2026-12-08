import { KNOWN_CITIES } from '../data/known';
import { Destination } from '../models/Destination';
import { Origin } from '../models/Origin';

const destinationDetails: Record<string, {
  state: string; category: 'Beaches' | 'Mountains' | 'Heritage' | 'Nature';
  tagline: string; bestSeason: string; palette: [string, string];
}> = {
  goa: { state: 'Goa', category: 'Beaches', tagline: 'Beach shacks, Portuguese lanes and a very good sunset.', bestSeason: 'November to February', palette: ['#0F7C77', '#F5B335'] },
  jaipur: { state: 'Rajasthan', category: 'Heritage', tagline: 'Pink-sandstone forts, bazaars and royal rooftops.', bestSeason: 'October to March', palette: ['#E8604C', '#F5B335'] },
  manali: { state: 'Himachal Pradesh', category: 'Mountains', tagline: 'Snow passes, pine valleys and slow riverside cafes.', bestSeason: 'March to June', palette: ['#12263F', '#5BA8C7'] },
  kerala: { state: 'Kerala', category: 'Nature', tagline: 'Backwaters, spice gardens and lush coastal hills.', bestSeason: 'September to March', palette: ['#176B5B', '#9BCB3B'] },
  udaipur: { state: 'Rajasthan', category: 'Heritage', tagline: 'Lake palaces, old streets and sunset views.', bestSeason: 'October to March', palette: ['#A64B3C', '#E6B85C'] },
};

export async function seedCatalog() {
  const destinations = KNOWN_CITIES.filter((city) => city.id);
  for (const city of destinations) {
    const detail = destinationDetails[city.id!] ?? {
      state: '', category: 'Nature' as const,
      tagline: `Explore ${city.name} with a custom travel itinerary.`,
      bestSeason: 'October to March', palette: ['#2563EB', '#5BA8C7'] as [string, string],
    };
    await Destination.updateOne(
      { destinationId: city.id },
      { $setOnInsert: {
        destinationId: city.id, name: city.name, state: detail.state, category: detail.category,
        tagline: detail.tagline, bestSeason: detail.bestSeason, center: [city.lat, city.lng],
        palette: detail.palette, places: [], hotels: [], restaurants: [],
      } },
      { upsert: true },
    );
  }

  for (const city of KNOWN_CITIES.filter((city) => !city.id)) {
    await Origin.updateOne(
      { name: city.name },
      { $setOnInsert: { name: city.name, lat: city.lat, lng: city.lng } },
      { upsert: true },
    );
  }
}
