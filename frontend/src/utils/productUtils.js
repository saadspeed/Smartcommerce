/**
 * Helper to get a coherent and beautiful web image URL for products
 * based on their category, name, or description.
 * 
 * @param {Object} product - The product object
 * @returns {string} The resolved image URL
 */
export const getProductImageUrl = (product) => {
  if (!product) return "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80";

  // Check if product.image_url is a valid web URL and not a standard placeholder
  const url = product.image_url || product.image;
  if (
    url &&
    typeof url === "string" &&
    url.startsWith("http") &&
    !url.includes("placeholder.com") &&
    !url.includes("via.placeholder")
  ) {
    return url;
  }

  // Handle local mock product "Huile de table Lesieur"
  if (product.stock_code === "OIL001") {
    return "/products/lesieur-oil.png";
  }

  const category = (product.category || "").toLowerCase();
  const desc = (product.description || "").toLowerCase();

  // Keyword and category matching for highly coherent images
  if (
    category.includes("bag") ||
    desc.includes("bag") ||
    desc.includes("handbag") ||
    desc.includes("shopper") ||
    desc.includes("tote")
  ) {
    return "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=300&q=80"; // Beautiful backpack / bag
  }

  if (
    category.includes("kitchen") ||
    desc.includes("mug") ||
    desc.includes("cup") ||
    desc.includes("glass") ||
    desc.includes("plate") ||
    desc.includes("bowl") ||
    desc.includes("spoon") ||
    desc.includes("fork") ||
    desc.includes("cutlery") ||
    desc.includes("teapot") ||
    desc.includes("dish") ||
    desc.includes("bottle")
  ) {
    return "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80"; // Clean ceramic mug
  }

  if (
    category.includes("decoration") ||
    desc.includes("christmas") ||
    desc.includes("decoration") ||
    desc.includes("ornament") ||
    desc.includes("wreath") ||
    desc.includes("star") ||
    desc.includes("garland")
  ) {
    return "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=300&q=80"; // Nice decorative item
  }

  if (
    category.includes("toy") ||
    desc.includes("toy") ||
    desc.includes("game") ||
    desc.includes("doll") ||
    desc.includes("children") ||
    desc.includes("child") ||
    desc.includes("chalkboard")
  ) {
    return "https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=300&q=80"; // Child's wooden blocks
  }

  if (
    category.includes("home") ||
    desc.includes("candle") ||
    desc.includes("lantern") ||
    desc.includes("lamp") ||
    desc.includes("light") ||
    desc.includes("holder")
  ) {
    return "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=300&q=80"; // Cozy candles
  }

  if (
    category.includes("stationery") ||
    desc.includes("card") ||
    desc.includes("paper") ||
    desc.includes("notebook") ||
    desc.includes("pencil") ||
    desc.includes("pen") ||
    desc.includes("tape") ||
    desc.includes("envelope") ||
    desc.includes("wrap")
  ) {
    return "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=300&q=80"; // Books / stationery
  }

  if (
    category.includes("accessories") ||
    desc.includes("necklace") ||
    desc.includes("bracelet") ||
    desc.includes("earring") ||
    desc.includes("jewellery") ||
    desc.includes("ring") ||
    desc.includes("trinket")
  ) {
    return "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=300&q=80"; // Jewelry / accessory
  }

  if (
    category.includes("decor") ||
    desc.includes("doormat") ||
    desc.includes("mat") ||
    desc.includes("frame") ||
    desc.includes("cushion") ||
    desc.includes("pillow") ||
    desc.includes("clock") ||
    desc.includes("sign") ||
    desc.includes("mirror")
  ) {
    return "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=300&q=80"; // Home design cushion / decor
  }

  // Fallback to a general minimalist watch/product image
  return "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80";
};
