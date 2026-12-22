// States and the regions ("prant") inside them, used by the mentor profile. The region box still accepts any text.
export const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal", "Other",
];
export const REGIONS: Record<string, string[]> = {
  "Maharashtra": ["Vidarbha", "Marathwada", "Khandesh", "Konkan", "Western Maharashtra"],
  "Gujarat": ["Saurashtra", "Kutch", "North Gujarat", "Central Gujarat", "South Gujarat"],
  "Karnataka": ["Bengaluru", "Coastal Karnataka", "Malnad", "North Karnataka", "Old Mysore"],
  "Uttar Pradesh": ["Awadh", "Purvanchal", "Bundelkhand", "Rohilkhand", "Western UP"],
  "Madhya Pradesh": ["Malwa", "Mahakoshal", "Nimar", "Bundelkhand", "Baghelkhand", "Gwalior-Chambal"],
  "Rajasthan": ["Mewar", "Marwar", "Hadoti", "Shekhawati", "Dhundhar"],
  "Delhi": ["Central Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi"],
  "Chhattisgarh": ["Bastar", "Surguja", "Chhattisgarh Plains"],
  "Tamil Nadu": ["Chennai", "Kongu Nadu", "Madurai", "Thanjavur", "Tirunelveli"],
  "Bihar": ["Mithila", "Magadh", "Bhojpur", "Seemanchal", "Anga"],
  "West Bengal": ["Kolkata", "North Bengal", "Jangalmahal", "Presidency", "Burdwan"],
};
