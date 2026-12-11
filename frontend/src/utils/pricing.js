const DEFAULT_CLEANING_FEE = 1200;
const SERVICE_FEE_RATE = 0.12;
const MS_PER_DAY = 1000 * 60 * 60 * 24;

export const calculateStayPricing = ({ property, checkIn, checkOut, guests = 1 }) => {
  if (!property || !checkIn || !checkOut) return null;

  const start = new Date(checkIn);
  const end = new Date(checkOut);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    return null;
  }

  const nights = Math.ceil((end - start) / MS_PER_DAY);
  if (!Number.isFinite(nights) || nights < 1) return null;

  const baseNightly =
    property?.pricing?.seasonalPrice && property.pricing.seasonalPrice > 0
      ? Number(property.pricing.seasonalPrice)
      : Number(property?.price || 0);

  const weekendNightly =
    property?.pricing?.weekendPrice && property.pricing.weekendPrice > 0
      ? Number(property.pricing.weekendPrice)
      : baseNightly;

  let baseTotal = 0;
  for (let i = 0; i < nights; i += 1) {
    const d = new Date(start.getTime() + i * MS_PER_DAY);
    const day = d.getUTCDay();
    const isWeekend = day === 5 || day === 6;
    baseTotal += isWeekend ? weekendNightly : baseNightly;
  }

  const cleaningFee =
    property?.pricing?.cleaningFee !== undefined &&
    property?.pricing?.cleaningFee !== null
      ? Number(property.pricing.cleaningFee)
      : DEFAULT_CLEANING_FEE;

  const baseGuestsIncluded = Number(property?.pricing?.baseGuestsIncluded || 2);
  const extraGuestFee = Number(property?.pricing?.extraGuestFee || 0);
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
