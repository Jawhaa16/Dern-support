function calculateAvailable(physicalStock, reservedStock) {
  const physical = Number(physicalStock) || 0;
  const reserved = Number(reservedStock) || 0;
  return Math.max(0, physical - reserved);
}

function getPartStatus(part, reservedStock) {
  const physical = Number(part.physical_stock) || 0;
  const reserved = Number(reservedStock) || 0;
  const available = physical - reserved;

  if (physical === 0) return 'Out of Stock';
  if (available === 0 && reserved >= physical) return 'Fully Reserved';
  if (available > 0 && available <= Number(part.minimum_stock || 0)) return 'Low Stock';
  return 'In Stock';
}

module.exports = { calculateAvailable, getPartStatus };
