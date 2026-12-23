export const CAFE = {
  name: "Brew and Bloom",
  phone: "+91 20 2555 1234",
  phoneHref: "tel:+912025551234",
  email: "hello@brewnbloom.in",
  address: "Shop 4, Tulsi Corner, FC Road, Shivajinagar, Pune 411004",
  founded: 2018,
} as const;

export const PHONE_REFERRAL =
  "I'm not able to answer that here. Please call us at " +
  `${CAFE.phone} and our team will be happy to help!`;
