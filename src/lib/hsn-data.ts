
// A simplified dataset of HSN codes and their corresponding GST rates.
// In a real-world application, this would be a much larger and more comprehensive dataset,
// potentially managed on a server and synced periodically.

const hsnGstRates: { [key: string]: number } = {
    // Chapter 1-5: Live Animals, Animal Products, Vegetable Products
    "0101": 0, // Live horses, asses, mules
    "0302": 0, // Fish, fresh or chilled
    "0401": 0, // Milk and cream, not concentrated
    "0407": 0, // Birds' eggs, in shell, fresh
    "0701": 0, // Potatoes, fresh or chilled
    "0801": 0, // Coconuts, Brazil nuts and cashew nuts
    "0901": 5, // Coffee
    "0902": 5, // Tea
    "1001": 5, // Wheat and meslin
    "1101": 5, // Wheat or meslin flour

    // Chapter 15: Animal or Vegetable Fats and Oils
    "1507": 5, // Soya-bean oil
    "1511": 5, // Palm oil

    // Chapter 17: Sugars and Sugar Confectionery
    "1701": 5, // Cane or beet sugar
    "1703": 18, // Molasses

    // Chapter 21: Miscellaneous Edible Preparations
    "2101": 18, // Extracts, essences and concentrates, of coffee, tea or maté
    "2105": 18, // Ice cream and other edible ice

    // Chapter 22: Beverages, Spirits and Vinegar
    "2201": 18, // Waters, including natural or artificial mineral waters
    "2202": 28, // Waters, including mineral waters and aerated waters, containing added sugar (Aerated Drinks)
    
    // Chapter 25: Salt; Sulphur; Earths and Stone
    "2501": 0, // Salt (including table salt and denatured salt)

    // Chapter 27: Mineral Fuels, Mineral Oils
    "2710": 18, // Petroleum oils and oils obtained from bituminous minerals
    "2711": 5, // Petroleum gases (LPG)
    "2716": 18, // Electrical energy

    // Chapter 30: Pharmaceutical Products
    "3004": 12, // Medicaments

    // Chapter 33: Essential Oils and Resinoids; Perfumery, Cosmetic
    "3304": 18, // Beauty or make-up preparations
    "3305": 18, // Preparations for use on the hair
    "3307": 28, // Shaving Creams, etc

    // Chapter 42: Leather articles
    "4202": 18, // Trunks, suit-cases, vanity-cases, etc
    "4203": 18, // Articles of apparel and clothing accessories, of leather

    // Chapter 48: Paper and Paperboard
    "4802": 12, // Uncoated paper and paperboard
    "4820": 12, // Registers, account books, note books
    
    // Chapter 49: Printed books, newspapers
    "4901": 0, // Printed books

    // Chapter 61-62: Articles of Apparel
    "6109": 5, // T-shirts, singlets and other vests, knitted or crocheted (if value < Rs 1000)
    "6203": 5, // Mens or boys suits, ensembles (if value < Rs 1000)
    "6109_H": 12, // T-shirts, singlets etc (if value > Rs 1000)
    "6203_H": 12, // Mens or boys suits (if value > Rs 1000)

    // Chapter 64: Footwear
    "6403": 5, // Footwear with outer soles of rubber, plastics, leather (if value < Rs 1000)
    "6403_H": 18, // Footwear (if value > Rs 1000)

    // Chapter 71: Natural or Cultured Pearls, Precious or Semiprecious Stones
    "7113": 3, // Articles of jewellery

    // Chapter 84-85: Machinery and Mechanical Appliances, Electrical Equipment
    "8471": 18, // Automatic data-processing machines (Computers)
    "8517": 18, // Telephone sets, including telephones for cellular networks (Mobiles)
    "8528": 28, // Monitors and projectors, television receivers
    
    // Chapter 87: Vehicles
    "8703": 28, // Motor cars and other motor vehicles
    "8711": 28, // Motorcycles

    // Chapter 90: Optical, Photographic, Cinematographic instruments
    "9006": 28, // Photographic (other than digital) cameras

    // Chapter 91: Clocks and watches
    "9102": 18, // Wrist-watches, pocket-watches

    // Chapter 99: Services
    "9954": 18, // Construction services
    "9963": 5, // Accommodation, food and beverage services (Restaurants)
    "9972": 18, // Real estate services
    "9983": 18, // Other professional, technical and business services
    "9987": 18, // Maintenance, repair and installation services
};

export function getGstRateForHsn(hsnCode: string): number | null {
    if (!hsnCode) return null;
    const code = hsnCode.toString();

    // Direct match
    if (hsnGstRates[code]) {
        return hsnGstRates[code];
    }
    
    // Check for 4-digit prefix
    if (code.length > 4) {
        const prefix = code.substring(0, 4);
        if (hsnGstRates[prefix]) {
            return hsnGstRates[prefix];
        }
    }
    
    // Check for 2-digit prefix (chapter)
    if (code.length > 2) {
         const prefix = code.substring(0, 2);
        if (hsnGstRates[prefix]) {
            return hsnGstRates[prefix];
        }
    }

    return null;
}

    