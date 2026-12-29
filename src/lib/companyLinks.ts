export const GOOGLE_BUSINESS_URL =
  "https://www.google.com/maps/place?q=place_id:ChIJQSOKwbrtORARHKhcvmbdWAI";

export const PHONE_DISPLAY = "+234 816 548 5698";
export const PHONE_TEL = "tel:+2348165485698";
export const WHATSAPP_NUMBER = "2348165485698";
export const EMAIL = "afoluxhomes@gmail.com";
export const OFFICE_ADDRESS =
  "7 Aare Ave, opposite Stanbic IBTC, Old Bodija, Ibadan 234110, Oyo State, Nigeria";

export function whatsappLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
