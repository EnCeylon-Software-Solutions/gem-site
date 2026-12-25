/**
 * The business's public contact details, used across the storefront (header, footer, contact page,
 * product enquiries, cart and checkout).
 *
 * BEFORE LAUNCH: replace these placeholders with the client's real details. Everything updates from here.
 */
export const CONTACT = {
  email: "hello@example.com",
  /** As shown to customers, including the country code. The WhatsApp link is built from its digits. */
  whatsapp: "+261 34 00 000 00",
  /** Full showroom address, shown on the contact page and at checkout. */
  showroom: "Main Street, Antananarivo, Madagascar",
  /** City and country, used for the map. */
  city: "Antananarivo, Madagascar",
};

/** WhatsApp chat link, optionally with a pre-filled message. */
export const whatsappUrl = (message?: string) =>
  `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.city)}`;
export const mapsEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(CONTACT.city)}&output=embed`;
