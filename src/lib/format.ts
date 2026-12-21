const priceFormatter = new Intl.NumberFormat("en-US");

/** Fixed locale so server and client render the same string */
export const formatPrice = (egp: number) => `${priceFormatter.format(egp)} EGP`;

export const formatCount = (count: number) => priceFormatter.format(count);

export const pluralize = (count: number, singular: string, plural = `${singular}s`) =>
  `${count} ${count === 1 ? singular : plural}`;
