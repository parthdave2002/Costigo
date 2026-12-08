/** Built-in coordinates so common Indian cities work without a Google key. Any other city is geocoded with Places. */
export interface KnownCity { id?: string; name: string; lat: number; lng: number }

export const KNOWN_CITIES: KnownCity[] = [
  { id: 'goa', name: 'Goa', lat: 15.4909, lng: 73.8278 },
  { id: 'jaipur', name: 'Jaipur', lat: 26.9124, lng: 75.7873 },
  { id: 'manali', name: 'Manali', lat: 32.2396, lng: 77.1887 },
  { id: 'kerala', name: 'Kerala', lat: 9.9312, lng: 76.2673 },
  { id: 'udaipur', name: 'Udaipur', lat: 24.5854, lng: 73.7125 },
  { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
  { name: 'Mumbai', lat: 19.076, lng: 72.8777 },
  { name: 'Pune', lat: 18.5204, lng: 73.8567 },
  { name: 'Delhi', lat: 28.6139, lng: 77.209 },
  { name: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
  { name: 'Hyderabad', lat: 17.385, lng: 78.4867 },
  { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
  { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
];

export const findKnown = (q: string) => {
  const s = q.trim().toLowerCase();
  return KNOWN_CITIES.find((c) => c.id === s || c.name.toLowerCase() === s);
};
