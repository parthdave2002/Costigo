const destinationImages: Record<string, string> = {
  goa: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=85',
  jaipur: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f628?auto=format&fit=crop&w=1200&q=85',
  manali: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=85',
  kerala: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc0?auto=format&fit=crop&w=1200&q=85',
  udaipur: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=85',
};

export function destinationImage(id: string, name: string): string | undefined {
  const key = id.trim().toLowerCase();
  const destinationName = name.trim().toLowerCase();
  return destinationImages[key] ?? destinationImages[destinationName];
}
