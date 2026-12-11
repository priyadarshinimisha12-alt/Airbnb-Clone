const DEFAULT_CLEANING_FEE = 1200;
const SERVICE_FEE_RATE = 0.12;
const MS_PER_DAY = 1000 * 60 * 60 * 24;

export const calculateStayPricing = ({ listing, checkIn, checkOut, guests = 1 }) => {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const nights = Math.ceil((end - start) / MS_PER_DAY);

  if (!Number.isFinite(nights) || nights < 1) {
    return null;
  }

  const baseNightly =
    listing?.pricing?.seasonalPrice && listing.pricing.seasonalPrice > 0
      ? Number(listing.pricing.seasonalPrice)
      : Number(listing?.price || 0);

  const weekendNightly =
    listing?.pricing?.weekendPrice && listing.pricing.weekendPrice > 0
      ? Number(listing.pricing.weekendPrice)
      : baseNightly;

  let baseTotal = 0;
  for (let i = 0; i < nights; i += 1) {
    const d = new Date(start.getTime() + i * MS_PER_DAY);
    const day = d.getUTCDay(); // 5 = Fri, 6 = Sat
    const isWeekend = day === 5 || day === 6;
    baseTotal += isWeekend ? weekendNightly : baseNightly;
  }

  const cleaningFee =
    listing?.pricing?.cleaningFee !== undefined && listing?.pricing?.cleaningFee !== null
      ? Number(listing.pricing.cleaningFee)
      : DEFAULT_CLEANING_FEE;

  const baseGuestsIncluded = Number(listing?.pricing?.baseGuestsIncluded || 2);
  const extraGuestFee = Number(listing?.pricing?.extraGuestFee || 0);
  const guestCount = Math.max(1, Number(guests) || 1);
  const extraGuests = Math.max(0, guestCount - baseGuestsIncluded);
  const extraGuestTotal = extraGuests * extraGuestFee * nights;

  const serviceFee = Math.round((baseTotal + extraGuestTotal) * SERVICE_FEE_RATE);
  const grandTotal = baseTotal + extraGuestTotal + cleaningFee + serviceFee;

  return {
    nights,
    baseNightly,
    weekendNightly,
    baseTotal,
    cleaningFee,
    extraGuests,
    extraGuestTotal,
    serviceFee,
    grandTotal,
  };
};
