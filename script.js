/* =========================================================
   AL MUSTUFA SHOP — script.js
   Vanilla JS SPA: hash-based router renders each "page" into
   #app. Cart & wishlist persist to localStorage. No frameworks.
   ========================================================= */
(() => {
  "use strict";

  /* ---------------------------------------------------------
     1. PRODUCT DATA  (50+ realistic stationery products)
  --------------------------------------------------------- */
  const CATEGORIES = [
    { id: "school", name: "School Supplies", color: "red", icon: "🎒" },
    { id: "writing", name: "Writing Supplies", color: "blue", icon: "✏️" },
    { id: "office", name: "Office Supplies", color: "green", icon: "📁" },
    { id: "art", name: "Art & Craft", color: "red", icon: "🎨" },
    { id: "electronics", name: "Electronics", color: "blue", icon: "🖩" },
    { id: "books", name: "Books", color: "green", icon: "📚" },
    { id: "gifts", name: "Gift Items", color: "red", icon: "🎁" },
    { id: "party", name: "Party Items", color: "red", icon: "🎈" },
    { id: "sports", name: "Sports Items", color: "blue", icon: "⚽" },
    { id: "toys", name: "Toys", color: "green", icon: "🧸" },
    { id: "games", name: "Games", color: "red", icon: "🎲" },
    { id: "household", name: "Household & Utility", color: "blue", icon: "🏠" },
    { id: "mobile", name: "Mobile Accessories", color: "green", icon: "📱" },
  ];

  const catName = (id) =>
    (CATEGORIES.find((c) => c.id === id) || {}).name || id;
  const categoryQuery = {
    school: "stationery,school,notebook,pencil",
    writing: "stationery,pen,pencil,writing",
    office: "stationery,office,folder,stapler",
    art: "stationery,art,paint,brush",
    electronics: "stationery,calculator,keyboard,mouse",
    books: "stationery,books,reading",
    gifts: "stationery,gift,card,diary",
    party: "party,balloons,confetti,decor",
    sports: "sports,ball,racket,shoes",
    toys: "toys,building blocks,soft toys,play",
    games: "board games,chess,carrom,playing cards",
    household: "home,utility,fan,torch,bulb",
    mobile: "mobile accessories,charger,earphones,phone case",
  };
  /* ---------------------------------------------------------
     IMAGE ENGINE — dynamic images from Pexels + Unsplash.
     - searches both providers automatically
     - prefers Pexels, then Unsplash if needed
     - uses optimized search queries for greater relevance
     - caches the final selected image in localStorage
  --------------------------------------------------------- */
  // Lazy cache: read from localStorage only when first used (after readLS is defined).
  let IMG_CACHE = null;
  let IMAGE_REQUESTS = null;
  const getImgCache = () =>
    IMG_CACHE || (IMG_CACHE = readLS(IMG_CONFIG.cacheKey, {}));
  const saveImgCache = () => writeLS(IMG_CONFIG.cacheKey, IMG_CACHE);
  const getImageRequests = () => IMAGE_REQUESTS || (IMAGE_REQUESTS = new Map());

  // The categories already have comma-separated fallback queries.
  const catFallbackQuery = (id) =>
    (categoryQuery[id] || "stationery").split(",")[0];

  // Local fallback used while loading / if the API is unavailable.
  const fallbackImg = () => IMG_CONFIG.fallbackImg;

  function normalizeText(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[_/\\-]+/g, " ")
      .replace(/[^\w\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function stripUnnecessaryWords(value) {
    const normalized = normalizeText(value);
    if (!normalized) return "";

    let cleaned = normalized;
    const removePatterns = [
      /\bpack of\b/g,
      /\bbox of\b/g,
      /\bedition\b/g,
      /\bpremium\b/g,
      /\bofficial\b/g,
      /\bclassic\b/g,
      /\bjunior\b/g,
      /\bexplorer\b/g,
      /\bcolors\b/g,
      /\bcolours\b/g,
      /\bassorted\b/g,
      /\btwin pack\b/g,
      /\bcomplete set\b/g,
      /\bset\b/g,
      /\bdouble\b/g,
      /\bsingle\b/g,
      /\bsoft\b/g,
      /\bhard\b/g,
      /\bheavy\b/g,
      /\bcompact\b/g,
      /\bwireless\b/g,
      /\bselected\b/g,
      /\bsafety\b/g,
      /\bwooden\b/g,
      /\bplastic\b/g,
      /\bmetal\b/g,
      /\bkraft\b/g,
      /\bartificial\b/g,
      /\bhandmade\b/g,
      /\bliquid\b/g,
      /\bposter\b/g,
      /\bsynthetic\b/g,
      /\bwatercolor\b/g,
      /\boil\b/g,
      /\bpastel\b/g,
      /\bpack\b/g,
      /\bbox\b/g,
      /\bpc\b/g,
      /\bpcs\b/g,
      /\bpg\b/g,
      /\bcm\b/g,
      /\binch\b/g,
      /\binches\b/g,
      /\bml\b/g,
      /\bmm\b/g,
      /\bkg\b/g,
      /\bg\b/g,
      /\bmb\b/g,
      /\bgb\b/g,
      /\btb\b/g,
      /fx-?\d+/g,
      /\b\d+\b/g,
    ];

    removePatterns.forEach((pattern) => {
      cleaned = cleaned.replace(pattern, " ");
    });

    return normalizeText(cleaned);
  }

  function normalizeImageUrl(url) {
    if (!url || typeof url !== "string") {
      return IMG_CONFIG.fallbackImg;
    }
    return url;
  }

  const CATEGORY_KEYWORDS = {
    school: "school supplies",
    writing: "school stationery",
    office: "office supplies",
    art: "art supplies",
    electronics: "electronics",
    books: "books",
    gifts: "gift items",
    party: "party decorations",
    sports: "sports equipment",
    toys: "toys",
    games: "board games",
    household: "home utility",
    mobile: "mobile accessories",
  };

  const SEARCH_KEYWORD_MAP = {
    "insulated lunch box": "school lunch box",
    "steel water bottle": "school water bottle",
    "lunch box": "school lunch box",
    "water bottle": "school water bottle",
    "ruled notebook": "spiral notebook",
    "spiral notebook": "spiral notebook",
    register: "school register notebook",
    "drawing book": "drawing notebook",
    "pencil box": "school pencil box",
    "ball pen": "ballpoint pen",
    "gel pen": "gel pen",
    "fountain pen": "fountain pen",
    marker: "whiteboard marker",
    highlighter: "highlighter pen",
    pencil: "wooden pencil",
    eraser: "eraser stationery",
    sharpener: "pencil sharpener",
    "file folder": "office file folder",
    "ring binder": "ring binder",
    stapler: "office stapler",
    "sticky notes": "sticky notes",
    "printer paper": "printer paper",
    glue: "glue bottle",
    "glue stick": "glue stick",
    scissors: "school scissors",
    "geometry box": "geometry box stationery",
    ruler: "plastic ruler",
    paint: "poster paint",
    "color pencils": "colored pencils",
    "scientific calculator": "scientific calculator",
    "usb flash drive": "usb flash drive",
    keyboard: "computer keyboard",
    mouse: "wireless mouse",
    headphones: "over ear headphones",
    "story book": "children story book",
    dictionary: "dictionary book",
    "greeting card": "greeting card",
    diary: "hardcover diary",
    balloons: "party balloons",
    football: "football",
    basketball: "basketball",
    "cricket bat": "cricket bat",
    "cricket ball": "cricket ball",
    "badminton racket": "badminton racket",
    "teddy bear": "teddy bear toy",
    "building blocks": "building blocks toy",
    doll: "kids doll",
    "chess set": "chess board",
    ludo: "ludo board",
    "carrom board": "carrom board",
    "mobile charger": "phone charger",
    earphones: "wired earphones",
    "power bank": "power bank",
    "mobile cover": "phone case",
    "school bag": "school bag",
    "school set": "school supplies",
  };

  function getSearchQuery(product) {
    const rawName = product && (product.name || product.title || "");
    const normalized = normalizeText(rawName);
    const cleaned = stripUnnecessaryWords(rawName);

    const directMatch = Object.keys(SEARCH_KEYWORD_MAP).find((key) =>
      normalized.includes(key),
    );
    if (directMatch) return SEARCH_KEYWORD_MAP[directMatch];

    const categoryName =
      (product && product.category && CATEGORY_KEYWORDS[product.category]) ||
      "stationery";
    const simplified = cleaned
      .split(" ")
      .filter(Boolean)
      .filter(
        (token) =>
          !["the", "and", "for", "with", "of", "in", "on", "a", "an"].includes(
            token,
          ),
      )
      .join(" ");

    if (simplified) {
      return `${simplified} ${categoryName}`.trim();
    }

    return categoryName;
  }

  function getSearchVariants(product) {
    const primary = getSearchQuery(product);
    const cleaned = stripUnnecessaryWords(
      product && (product.name || product.title || ""),
    );
    const simplified = cleaned
      .split(" ")
      .filter(Boolean)
      .filter(
        (token) =>
          !["the", "and", "for", "with", "of", "in", "on", "a", "an"].includes(
            token,
          ),
      )
      .join(" ");

    const categoryName =
      (product && product.category && CATEGORY_KEYWORDS[product.category]) ||
      "stationery";
    const variants = [primary];

    if (simplified && simplified !== primary) {
      variants.push(simplified);
    }
    if (simplified) {
      variants.push(`${simplified} ${categoryName}`.trim());
    }
    if (categoryName && categoryName !== primary) {
      variants.push(categoryName);
    }

    return [...new Set(variants.filter(Boolean))];
  }

  function pexelsUrl(query, perPage) {
    const q = encodeURIComponent(query);
    return `${IMG_CONFIG.pexels.baseUrl}?query=${q}&per_page=${perPage}&page=1`;
  }

  function unsplashUrl(query, perPage) {
    const q = encodeURIComponent(query);
    return `${IMG_CONFIG.unsplash.baseUrl}?query=${q}&per_page=${perPage}&page=1`;
  }

  function scoreImageCandidate(candidate, query) {
    const text =
      `${candidate.alt || ""} ${candidate.provider || ""}`.toLowerCase();
    const queryText = normalizeText(query);
    let score = 0;

    if (candidate.width && candidate.height) {
      const area = candidate.width * candidate.height;
      if (area > 1500000) score += 22;
      else if (area > 800000) score += 14;
      else if (area > 400000) score += 8;
    }
    if (candidate.width && candidate.width >= 1600) score += 8;
    if (candidate.height && candidate.height >= 1200) score += 8;

    [
      "product",
      "object",
      "isolated",
      "close up",
      "close-up",
      "studio",
      "top view",
      "flat lay",
      "mockup",
      "single",
      "item",
      "plain",
      "white",
      "minimal",
      "clean",
      "simple",
      "centered",
      "center",
      "front",
    ].forEach((term) => {
      if (text.includes(term)) score += 10;
    });

    queryText
      .split(" ")
      .filter(Boolean)
      .forEach((term) => {
        if (text.includes(term)) score += 8;
      });

    [
      "people",
      "person",
      "woman",
      "man",
      "child",
      "group",
      "holding",
      "wearing",
      "lifestyle",
      "street",
      "landscape",
      "scenery",
      "abstract",
      "nature",
      "mountain",
      "sky",
      "festival",
      "party",
      "city",
      "background",
    ].forEach((term) => {
      if (text.includes(term)) score -= 24;
    });

    if (/package|packaging|box only|box packaging/.test(text)) score -= 20;
    if (/\bwhite\b|\bplain\b|\bisolated\b/.test(text)) score += 12;
    if (/\bcentered\b|\bcenter\b/.test(text)) score += 8;
    if (/\bminimal\b|\bclean\b|\bsimple\b/.test(text)) score += 8;
    if (/\bproduct\b|\bobject\b/.test(text)) score += 12;
    if (/\bclose[- ]up\b/.test(text)) score += 10;

    return score;
  }

  function pickBestImage(images, query) {
    if (!images || !images.length) return null;
    return images
      .map((item) => ({ ...item, score: scoreImageCandidate(item, query) }))
      .sort((a, b) => b.score - a.score)[0];
  }

  async function fetchProviderImages(provider, query, perPage) {
    const pending = getImageRequests();
    const effectivePerPage =
      perPage ||
      (provider === "unsplash"
        ? IMG_CONFIG.unsplash.perPage || 3
        : IMG_CONFIG.pexels.perPage || 3);
    const key = `${provider}:${query}:${effectivePerPage}`;
    if (pending.has(key)) return pending.get(key);

    const request = (async () => {
      let images = [];
      console.groupCollapsed(
        `Image fetch | Provider: ${provider} | Query: ${query}`,
      );
      try {
        if (provider === "pexels") {
          if (
            !IMG_CONFIG.pexels.apiKey ||
            IMG_CONFIG.pexels.apiKey.includes("YOUR_")
          ) {
            console.warn(
              `Pexels API key missing or invalid. Skipping Pexels for query: ${query}`,
            );
            return [];
          }
          const url = pexelsUrl(query, effectivePerPage);
          console.log("Request URL:", url);
          const res = await fetch(url, {
            headers: { Authorization: IMG_CONFIG.pexels.apiKey },
          });
          if (!res.ok) {
            console.warn(
              `Pexels request failed (${res.status}) for query: ${query}`,
            );
            return [];
          }
          const data = await res.json();
          const photos = (data && data.photos) || [];
          images = photos
            .map((photo) => ({
              url:
                photo.src &&
                (photo.src.large2x || photo.src.large || photo.src.original),
              width: photo.width,
              height: photo.height,
              alt: photo.alt || "",
              provider,
            }))
            .filter((item) => item.url);
        }

        if (provider === "unsplash") {
          if (
            !IMG_CONFIG.unsplash.accessKey ||
            IMG_CONFIG.unsplash.accessKey.includes("YOUR_")
          ) {
            console.warn(
              `Unsplash API key missing or invalid. Skipping Unsplash for query: ${query}`,
            );
            return [];
          }
          const url = unsplashUrl(query, effectivePerPage);
          console.log("Request URL:", url);
          const res = await fetch(url, {
            headers: {
              Authorization: `Client-ID ${IMG_CONFIG.unsplash.accessKey}`,
            },
          });
          if (!res.ok) {
            console.warn(
              `Unsplash request failed (${res.status}) for query: ${query}`,
            );
            return [];
          }
          const data = await res.json();
          const photos = (data && data.results) || [];
          images = photos
            .map((photo) => ({
              url: photo.urls && (photo.urls.regular || photo.urls.full),
              width: photo.width,
              height: photo.height,
              alt: (
                photo.alt_description ||
                photo.description ||
                ""
              ).toString(),
              provider,
            }))
            .filter((item) => item.url);
        }
      } catch (error) {
        console.warn(
          `Image fetch error for provider ${provider} and query ${query}:`,
          error,
        );
        images = [];
      }

      console.log(
        "Images returned:",
        images.length,
        images.map((img) => img.url),
      );
      console.groupEnd();
      return images;
    })();

    pending.set(key, request);
    try {
      return await request;
    } finally {
      pending.delete(key);
    }
  }

  async function resolveImageUrl(product) {
    const variants = getSearchVariants(product);
    const providers = ["pexels", "unsplash"];
    const productName =
      product && (product.name || product.title)
        ? product.name || product.title
        : "Unknown product";

    for (const provider of providers) {
      for (const variant of variants) {
        const images = await fetchProviderImages(provider, variant);
        const imageCount = images.length;
        if (!imageCount) {
          console.log(
            `No images returned for product: ${productName}, provider: ${provider}, query: ${variant}`,
          );
          continue;
        }

        const best = pickBestImage(images, variant) || images[0];
        const selectedUrl = normalizeImageUrl(best && best.url);
        console.log(`Product: ${productName}`);
        console.log(`Search Query: ${variant}`);
        console.log(`Provider Used: ${provider}`);
        console.log(`Number of images returned: ${imageCount}`);
        console.log(`Final image URL selected: ${selectedUrl}`);

        if (selectedUrl && selectedUrl !== IMG_CONFIG.fallbackImg) {
          return selectedUrl;
        }

        if (selectedUrl) {
          return selectedUrl;
        }
      }
    }

    const fallbackUrl = normalizeImageUrl(IMG_CONFIG.fallbackImg);
    console.warn(
      `Using fallback image for product: ${productName}`,
      fallbackUrl,
    );
    return fallbackUrl;
  }

  async function getProductImages(p) {
    const cache = getImgCache();
    const cached = cache[p.id];
    if (cached) {
      const imageUrl = normalizeImageUrl(
        typeof cached === "string"
          ? cached
          : cached.img || cached.url || IMG_CONFIG.fallbackImg,
      );
      return { img: imageUrl, img2: imageUrl, img3: imageUrl };
    }

    let imageUrl = IMG_CONFIG.fallbackImg;
    try {
      imageUrl = await resolveImageUrl(p);
    } catch (error) {
      console.warn(`Failed to resolve image for product: ${p.name}`, error);
      imageUrl = IMG_CONFIG.fallbackImg;
    }

    imageUrl = normalizeImageUrl(imageUrl);
    const result = { img: imageUrl, img2: imageUrl, img3: imageUrl };
    cache[p.id] = imageUrl;
    saveImgCache();
    return result;
  }

  async function getCategoryImages(cat) {
    const cache = getImgCache();
    const cached = cache["cat:" + cat.id];
    if (cached) {
      const imageUrl = normalizeImageUrl(
        typeof cached === "string"
          ? cached
          : cached.img || cached.url || IMG_CONFIG.fallbackImg,
      );
      return { img: imageUrl, img2: imageUrl, img3: imageUrl };
    }

    const categoryQueryText = catFallbackQuery(cat.id);
    let imageUrl = IMG_CONFIG.fallbackImg;
    try {
      imageUrl = await resolveImageUrl({
        name: categoryQueryText,
        category: cat.id,
        title: categoryQueryText,
      });
    } catch (error) {
      console.warn(`Failed to resolve image for category: ${cat.id}`, error);
      imageUrl = IMG_CONFIG.fallbackImg;
    }

    imageUrl = normalizeImageUrl(imageUrl);
    const result = { img: imageUrl, img2: imageUrl, img3: imageUrl };
    cache["cat:" + cat.id] = imageUrl;
    saveImgCache();
    return result;
  }

  // Load ALL product + category images concurrently, apply them to the
  // shared product objects, then re-render the current route.
  async function initImages() {
    const tasks = PRODUCTS.map((p) =>
      getProductImages(p).then((imgs) => {
        p.img = imgs.img;
        p.img2 = imgs.img2;
        p.img3 = imgs.img3;
      }),
    );
    CATEGORIES.forEach((c) => {
      tasks.push(
        getCategoryImages(c).then((imgs) => {
          c.img = imgs.img;
        }),
      );
    });
    await Promise.all(tasks);
    renderRoute();
  }

  // helper to build a product quickly
  let _pid = 0;
  const P = (name, cat, price, opts = {}) => {
    _pid++;
    const old = opts.old || null;
    return {
      id: "p" + _pid,
      name,
      category: cat,
      price,
      oldPrice: old,
      rating:
        opts.rating ||
        (4 + Math.round(Math.random() * 10) / 10 > 5
          ? 5
          : 4 + Math.round(Math.random() * 10) / 10),
      reviews: opts.reviews || 8 + Math.floor(Math.random() * 180),
      badge: opts.badge || null, // 'new' | 'sale' | 'best'
      img: fallbackImg(),
      img2: fallbackImg(),
      img3: fallbackImg(),
      desc:
        opts.desc ||
        `${name} — a reliable, everyday essential from AL Mustufa Shop, chosen for quality and value across ${catName(cat).toLowerCase()}.`,
      brand: opts.brand || "AL Mustufa",
      stock: opts.stock ?? 5 + Math.floor(Math.random() * 60),
    };
  };

  const PRODUCTS = [
    // School Supplies
    P("Classic Ruled Notebook 200pg", "school", 180, {
      badge: "best",
      rating: 4.6,
    }),
    P("Spiral Notebook A5 Twin Pack", "school", 260, { badge: "new" }),
    P("Register Long 4 Quire", "school", 220),
    P("Exercise Book Single Line (Pack of 5)", "school", 350, {
      old: 420,
      badge: "sale",
    }),
    P("Drawing Book A4 40 Sheets", "school", 190),
    P("Kids School Bag – Explorer", "school", 2450, {
      badge: "best",
      rating: 4.8,
    }),
    P("Junior Pencil Box – Double Deck", "school", 320),
    P("Insulated Lunch Box 900ml", "school", 890, { badge: "new" }),
    P("Steel Water Bottle 750ml", "school", 650, { old: 780, badge: "sale" }),
    P("Return Gift School Set", "school", 1200),
    // Writing Supplies
    P("Smooth Ball Pen Blue (Box of 10)", "writing", 240, {
      badge: "best",
      rating: 4.7,
    }),
    P("Gel Pen Set – 12 Vibrant Colors", "writing", 480, { badge: "new" }),
    P("Fountain Pen – Classic Steel Nib", "writing", 950),
    P("Permanent Marker Set (Pack of 8)", "writing", 560),
    P("Pastel Highlighter Set of 6", "writing", 380, { badge: "new" }),
    P("HB Pencils (Box of 12)", "writing", 150),
    P("Soft Eraser – Dust Free (Pack of 4)", "writing", 90),
    P("Metal Sharpener with Container", "writing", 120),
    P("Correction Tape 5mm", "writing", 160, { old: 200, badge: "sale" }),
    P("Executive Roller Pen – Gift Edition", "writing", 1150, {
      badge: "best",
    }),
    P("Mechanical Pencil – 0.5mm", "writing", 210),
    P("Calligraphy Pen Set", "writing", 780),
    P("Whiteboard Marker Pack", "writing", 330),
    P("Sketch Marker Set – Dual Tip", "writing", 510),
    // Office Supplies
    P("PVC File Folder – Assorted Colors", "office", 140),
    P("Ring Binder Folder A4", "office", 450, { badge: "best" }),
    P("Heavy Duty Stapler No.10", "office", 380),
    P("Staples Pins (Box of 1000)", "office", 60),
    P("Paper Clips – Colored (Pack of 100)", "office", 90),
    P("Binder Clips Assorted Sizes (12pc)", "office", 210),
    P("Sticky Notes Pastel Set (5 pads)", "office", 280, { badge: "new" }),
    P("Envelope A4 (Pack of 25)", "office", 320),
    P("A4 Paper Ream 80gsm", "office", 890, { badge: "best", rating: 4.7 }),
    P("Premium Printer Paper Ream", "office", 950, {
      old: 1080,
      badge: "sale",
    }),
    P("Clipboard with Clip", "office", 320),
    P("File Organizer Box", "office", 620),
    P("Liquid Glue Bottle 100ml", "office", 170),
    // Art & Craft
    P("Poster Paint Set – 12 Colors", "art", 620, { badge: "best" }),
    P("Synthetic Brush Set (10pc)", "art", 340),
    P("Wax Crayons – 24 Shades", "art", 280),
    P("Color Pencils Tin – 24pc", "art", 520, { badge: "new", rating: 4.8 }),
    P("Oil Pastels – 25 Colors", "art", 460),
    P("Watercolor Cakes Set 18pc", "art", 780),
    P("All-Purpose Glue 200ml", "art", 150),
    P("Glue Sticks (Pack of 6)", "art", 210, { old: 260, badge: "sale" }),
    P("Kids Safety Scissors", "art", 180),
    P("Transparent Ruler Set (15/30/45cm)", "art", 220),
    P("Geometry Box – Complete Set", "art", 390, { badge: "best" }),
    P("Craft Paper Pack – Assorted 50sheets", "art", 340),
    P("Color Paper Sheets Pack", "art", 260),
    P("Tracing Paper Roll", "art", 290),
    P("Acrylic Paint Tubes Set", "art", 710),
    // Electronics
    P("Scientific Calculator FX-991", "electronics", 2650, {
      badge: "best",
      rating: 4.9,
    }),
    P("32GB USB Flash Drive", "electronics", 950, { badge: "new" }),
    P("Wireless Optical Mouse", "electronics", 1350),
    P("Compact Wired Keyboard", "electronics", 1650),
    P("Over-Ear Study Headphones", "electronics", 2150, {
      old: 2500,
      badge: "sale",
    }),
    P("64GB Memory Card", "electronics", 890),
    P("OTG Adapter", "electronics", 180),
    // Books
    P("Selected Islamic Duas – Hardbound", "books", 480, { badge: "best" }),
    P("Classic Story Book Bundle (5 books)", "books", 990, { badge: "new" }),
    P("Matric Guide Book – Science Group", "books", 650),
    P("Concise English Dictionary", "books", 720),
    P("Coloring Book for Kids – Animals", "books", 260),
    P("Sketchbook for Artists", "books", 520),
    // Gift Items
    P("Handmade Greeting Card Set (10pc)", "gifts", 380),
    P("Kraft Gift Bag – Medium (Pack of 5)", "gifts", 290),
    P("Hardcover Diary 2026 Edition", "gifts", 620, {
      badge: "new",
      rating: 4.7,
    }),
    P("Wooden Photo Frame 6x8", "gifts", 540, { old: 620, badge: "sale" }),
    P("Artificial Flower Bouquet", "gifts", 460),
    P("Gift Wrap Roll", "gifts", 240),
    // Party Items
    P("Party Balloons Pack", "party", 210, { badge: "new" }),
    P("Birthday Decoration Set", "party", 430),
    P("Party Caps (Pack of 10)", "party", 180),
    P("Birthday Candle Set", "party", 150),
    P("Confetti Streamers Pack", "party", 120),
    P("Ribbon Roll 10m", "party", 200),
    // Sports Items
    P("Official Football", "sports", 1250, { badge: "best" }),
    P("Indoor Basketball", "sports", 1580),
    P("English Willow Cricket Bat", "sports", 4980),
    P("Leather Cricket Ball", "sports", 320),
    P("Tennis Ball Pack of 3", "sports", 260),
    P("Badminton Racket", "sports", 790),
    P("Shuttlecock Pack (6pcs)", "sports", 190),
    P("Beach Volleyball", "sports", 680),
    // Toys
    P("Foam Water Gun", "toys", 310),
    P("Remote Control Car", "toys", 1620, { badge: "new" }),
    P("Building Blocks Set", "toys", 720),
    P("Soft Teddy Bear", "toys", 890, { old: 1020, badge: "sale" }),
    P("Puzzle Game Set", "toys", 360),
    P("Educational Learning Kit", "toys", 520),
    P("Classic Doll Set", "toys", 550),
    // Games
    P("Ludo Board", "games", 140),
    P("Chess Set", "games", 510, { badge: "best" }),
    P("Carrom Board", "games", 1490),
    P("Snake & Ladder", "games", 220),
    P("Playing Cards Deck", "games", 120),
    P("Rubik's Cube", "games", 450),
    // Household & Utility
    P("Table Fan 16inch", "household", 3290),
    P("4-Socket Extension Board", "household", 540),
    P("LED Bulb 9W Pack", "household", 380),
    P("Torch Light", "household", 310),
    P("Electric Hand Fan", "household", 220),
    // Mobile Accessories
    P("Mobile Charger 2A", "mobile", 420),
    P("USB-C Charging Cable", "mobile", 260),
    P("Power Bank 10000mAh", "mobile", 1680),
    P("Wired Earphones", "mobile", 290),
    P("Bluetooth Earbuds", "mobile", 1450),
    P("Bluetooth Headphones", "mobile", 2890),
    P("Neckband Earphones", "mobile", 990),
    P("Mobile Cover", "mobile", 240),
    P("Screen Protector Pack", "mobile", 190),
    P("Mobile Stand", "mobile", 320),
    P("64GB Memory Card", "mobile", 890),
    P("32GB USB Flash Drive", "mobile", 470),
    P("OTG Adapter", "mobile", 180),
  ];

  /* ---------------------------------------------------------
     2. STATE  (persisted where the spec calls for it)
  --------------------------------------------------------- */
  const LS_CART = "amx_cart",
    LS_WISH = "amx_wishlist";

  const readLS = (key, fallback) => {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (e) {
      return fallback;
    }
  };
  const writeLS = (key, val) => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      /* storage unavailable */
    }
  };

  const state = {
    cart: readLS(LS_CART, []), // [{id, qty}]
    wishlist: readLS(LS_WISH, []), // [id, id...]
  };
  const saveCart = () => writeLS(LS_CART, state.cart);
  const saveWish = () => writeLS(LS_WISH, state.wishlist);

  const findProduct = (id) => PRODUCTS.find((p) => p.id === id);

  /* ---------------------------------------------------------
     3. TOASTS
  --------------------------------------------------------- */
  function toast(msg, type = "") {
    const c = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = "toast" + (type ? " " + type : "");
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(() => {
      el.classList.add("out");
      setTimeout(() => el.remove(), 350);
    }, 2600);
  }

  /* ---------------------------------------------------------
     4. CART / WISHLIST OPERATIONS
  --------------------------------------------------------- */
  function addToCart(id, qty = 1) {
    const line = state.cart.find((c) => c.id === id);
    if (line) line.qty += qty;
    else state.cart.push({ id, qty });
    saveCart();
    updateBadges();
    toast(`Added "${findProduct(id).name}" to cart`);
  }
  function removeFromCart(id) {
    state.cart = state.cart.filter((c) => c.id !== id);
    saveCart();
    updateBadges();
    renderRoute();
    toast("Item removed from cart", "warn");
  }
  function setQty(id, qty) {
    const line = state.cart.find((c) => c.id === id);
    if (!line) return;
    line.qty = Math.max(1, qty);
    saveCart();
    updateBadges();
    renderRoute();
  }
  function toggleWishlist(id) {
    const i = state.wishlist.indexOf(id);
    if (i > -1) {
      state.wishlist.splice(i, 1);
      toast("Removed from wishlist", "warn");
    } else {
      state.wishlist.push(id);
      toast(`Added "${findProduct(id).name}" to wishlist`);
    }
    saveWish();
    updateBadges();
    syncWishButtons();
  }
  function cartTotal() {
    return state.cart.reduce(
      (sum, c) => sum + (findProduct(c.id)?.price || 0) * c.qty,
      0,
    );
  }
  function cartCount() {
    return state.cart.reduce((n, c) => n + c.qty, 0);
  }

  function updateBadges() {
    document.getElementById("cart-badge").textContent = cartCount();
    document.getElementById("wishlist-badge").textContent =
      state.wishlist.length;
  }
  function syncWishButtons() {
    document.querySelectorAll(".pc-wish[data-id]").forEach((btn) => {
      btn.classList.toggle("active", state.wishlist.includes(btn.dataset.id));
    });
  }

  /* ---------------------------------------------------------
     5. STAR RATING HELPER
  --------------------------------------------------------- */
  function stars(rating) {
    const full = Math.round(rating);
    return "★".repeat(full) + "☆".repeat(5 - full);
  }

  /* ---------------------------------------------------------
     6. PRODUCT CARD RENDERING
  --------------------------------------------------------- */
  function productCard(p) {
    const tpl = document.getElementById("tpl-product-card");
    const node = tpl.content.firstElementChild.cloneNode(true);
    node.dataset.id = p.id;
    const media = node.querySelector(".pc-img");
    const imageUrl = normalizeImageUrl(p.img);
    const isPlaceholder = imageUrl === IMG_CONFIG.fallbackImg;
    const placeholderLetter = p.name
      ? p.name.trim().charAt(0).toUpperCase()
      : "?";

    media.innerHTML = "";
    media.classList.toggle("image-placeholder", isPlaceholder);

    if (isPlaceholder) {
      media.textContent = placeholderLetter;
    } else {
      const img = document.createElement("img");
      img.src = imageUrl;
      img.alt = p.name || "Product image";
      img.loading = "lazy";
      img.addEventListener("error", () => {
        media.classList.add("image-placeholder");
        media.textContent = placeholderLetter;
      });
      media.appendChild(img);
    }

    const tag = node.querySelector(".pc-tag");
    if (p.badge) {
      tag.textContent =
        p.badge === "new" ? "New" : p.badge === "sale" ? "Sale" : "Best Seller";
      tag.classList.add("tag-" + p.badge);
    } else tag.remove();
    const wish = node.querySelector(".pc-wish");
    wish.dataset.id = p.id;
    if (state.wishlist.includes(p.id)) wish.classList.add("active");
    node.querySelector(".pc-cat").textContent = catName(p.category);
    const nameEl = node.querySelector(".pc-name");
    nameEl.textContent = p.name;
    nameEl.dataset.id = p.id;
    node.querySelector(".pc-rating").innerHTML =
      `${stars(p.rating)} <span>(${p.reviews})</span>`;
    node.querySelector(".pc-price").innerHTML = "";
    const addBtn = node.querySelector(".pc-add");
    addBtn.dataset.id = p.id;
    return node;
  }

  function renderGrid(
    container,
    list,
    emptyMsg = "No products found. Try adjusting your filters.",
  ) {
    container.innerHTML = "";
    if (!list.length) {
      container.innerHTML = `<div class="empty-state"><div class="em-icon">🔍</div><h3>Nothing here yet</h3><p>${emptyMsg}</p></div>`;
      return;
    }
    const frag = document.createDocumentFragment();
    list.forEach((p) => frag.appendChild(productCard(p)));
    container.appendChild(frag);
  }

  // event delegation for all product-card interactions (works for any page)
  document.addEventListener("click", (e) => {
    const addBtn = e.target.closest(".pc-add");
    if (addBtn) {
      addToCart(addBtn.dataset.id);
      return;
    }
    const wishBtn = e.target.closest(".pc-wish");
    if (wishBtn) {
      toggleWishlist(wishBtn.dataset.id);
      return;
    }
    const nameEl = e.target.closest(".pc-name");
    if (nameEl) {
      location.hash = "#/product/" + nameEl.dataset.id;
      return;
    }
    const catCard = e.target.closest("[data-goto-cat]");
    if (catCard) {
      location.hash = "#/shop?cat=" + catCard.dataset.gotoCat;
      return;
    }
  });

  /* ---------------------------------------------------------
     7. PAGE TEMPLATES
  --------------------------------------------------------- */
  const catIconBg = { red: "cat-r", green: "cat-g", blue: "cat-b" };

  function pageHome() {
    const bestSellers = PRODUCTS.filter((p) => p.badge === "best").slice(0, 8);
    const newArrivals = PRODUCTS.filter((p) => p.badge === "new").slice(0, 8);
    const offers = PRODUCTS.filter((p) => p.oldPrice).slice(0, 8);

    return `
    <section class="hero">
      <div class="wrap hero-inner">
        <div class="hero-copy">
          <span class="eyebrow">📎 School · Office · Creativity</span>
          <h1>Everything You Need for <span class="hl-red">School</span>, <span class="hl-blue">Office</span> &amp; <span class="hl-green">Creativity.</span></h1>
          <p>From the first notebook of the term to the last staple on a report — AL Mustufa Shop stocks it, prices it fairly, and gets it to your door.</p>
          <div class="hero-ctas">
            <a href="#/shop" data-link class="btn btn-primary">Shop Now</a>
            <a href="#/categories" data-link class="btn btn-outline">Browse Categories</a>
          </div>
          <div class="hero-stats">
            <div><strong>50+</strong><span>Products in stock</span></div>
            <div><strong>7</strong><span>Categories</span></div>
            <div><strong>4.8★</strong><span>Average rating</span></div>
          </div>
        </div>
        <div class="hero-visual">
          <div class="hero-card card-a" style="background-image:url('images/banner 1.jfif');"><div class="ruled"></div></div>
          <div class="hero-card card-b" style="background-image:url('images/banner 2.jfif');"><div class="ruled"></div></div>
          <div class="hero-card card-c" style="background-image:url('images/banner 3.jfif');"><div class="ruled"></div></div>
        </div>
      </div>
      <span class="torn-divider"></span>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="section-head">
          <div><span class="eyebrow">Explore</span><h2>Featured Categories</h2></div>
          <a href="#/categories" data-link class="btn btn-outline btn-sm">View all</a>
        </div>
        <div class="cat-grid">
          ${CATEGORIES.map(
            (c) => `
<div class="cat-card cat-${c.color === "red" ? "r" : c.color === "green" ? "g" : "b"}" data-goto-cat="${c.id}" style="background-image:linear-gradient(rgba(255,255,255,.88), rgba(255,255,255,.86)), url('${c.img || fallbackImg()}');">
              <div class="cat-icon">${c.icon}</div>
              <h3>${c.name}</h3>
              <span>${PRODUCTS.filter((p) => p.category === c.id).length} products</span>
            </div>`,
          ).join("")}
        </div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="wrap">
        <div class="section-head">
          <div><span class="eyebrow">Loved by customers</span><h2>Best Selling Products</h2></div>
          <a href="#/shop" data-link class="btn btn-outline btn-sm">See more</a>
        </div>
        <div class="product-grid" id="home-best"></div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="section-head">
          <div><span class="eyebrow">Just landed</span><h2>New Arrivals</h2></div>
        </div>
        <div class="product-grid" id="home-new"></div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="wrap">
        <div class="section-head">
          <div><span class="eyebrow">Limited time</span><h2>Special Offers</h2></div>
        </div>
        <div class="product-grid" id="home-offers"></div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="section-head"><div><span class="eyebrow">Our promise</span><h2>Why Choose Us</h2></div></div>
        <div class="feature-grid">
          <div class="feature-card"><div class="feature-icon" style="background:var(--red-tint);color:var(--red)">🚚</div><h3>Fast Delivery</h3><p>Same-day dispatch across Lahore, nationwide in 2-4 days.</p></div>
          <div class="feature-card"><div class="feature-icon" style="background:var(--green-tint);color:var(--green)">✅</div><h3>Genuine Quality</h3><p>Every product checked before it leaves our warehouse.</p></div>
          <div class="feature-card"><div class="feature-icon" style="background:var(--blue-tint);color:var(--blue)">💳</div><h3>Easy Payments</h3><p>Cash on delivery or online transfer, your choice.</p></div>
          <div class="feature-card"><div class="feature-icon" style="background:var(--red-tint);color:var(--red)">↩️</div><h3>Easy Returns</h3><p>7-day hassle-free return on unused items.</p></div>
        </div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="wrap">
        <div class="section-head"><div><span class="eyebrow">Testimonials</span><h2>What Our Customers Say</h2></div></div>
        <div class="testi-track">
          <div class="testi-card"><div class="testi-stars">★★★★★</div><p>"Ordered notebooks and pens for my kids — great quality and the delivery was quicker than I expected."</p><div class="testi-person"><div class="testi-avatar" style="background:var(--red)">A</div><div><strong>Ayesha Khan</strong><span>Parent, Lahore</span></div></div></div>
          <div class="testi-card"><div class="testi-stars">★★★★★</div><p>"Our office restocks files, staplers and A4 paper here every month. Prices are consistently fair."</p><div class="testi-person"><div class="testi-avatar" style="background:var(--blue)">B</div><div><strong>Bilal Ahmed</strong><span>Office Manager</span></div></div></div>
          <div class="testi-card"><div class="testi-stars">★★★★☆</div><p>"The art supplies section is a hidden gem — good range of watercolors and brushes for my classes."</p><div class="testi-person"><div class="testi-avatar" style="background:var(--green)">S</div><div><strong>Sana Tariq</strong><span>Art Teacher</span></div></div></div>
        </div>
      </div>
    </section>

    <section class="section-tight">
      <div class="wrap">
        <div class="newsletter-band">
          <div><h2>Get offers before anyone else</h2><p>Subscribe for new arrivals and weekly deals.</p></div>
          <form class="nl-form" id="home-nl-form" novalidate>
            <input type="email" id="home-nl-email" placeholder="you@example.com" required>
            <button class="btn btn-outline" style="background:#fff;color:var(--ink)" type="submit">Subscribe</button>
          </form>
        </div>
      </div>
    </section>
    `;
  }

  function afterHome() {
    renderGrid(
      document.getElementById("home-best"),
      PRODUCTS.filter((p) => p.badge === "best").slice(0, 8),
    );
    renderGrid(
      document.getElementById("home-new"),
      PRODUCTS.filter((p) => p.badge === "new").slice(0, 8),
    );
    renderGrid(
      document.getElementById("home-offers"),
      PRODUCTS.filter((p) => p.oldPrice).slice(0, 8),
    );
    bindNewsletter("home-nl-form", "home-nl-email");
  }

  function pageShop(query) {
    const maxPrice = Math.max(...PRODUCTS.map((p) => p.price));
    return `
    <section class="page-head">
      <div class="wrap">
        <p class="breadcrumb"><a href="#/home" data-link>Home</a> / Shop</p>
        <h1>Shop All Products</h1>
      </div>
    </section>
    <section class="section-tight">
      <div class="wrap shop-layout">
        <aside class="filters">
          <h4>Search</h4>
          <div class="filter-group">
            <input type="search" id="shop-search" class="price-range" style="width:100%;padding:10px 14px;border-radius:10px;border:1px solid var(--line);background:var(--paper);" placeholder="Search products…">
          </div>
          <h4>Category</h4>
          <div class="filter-group" id="shop-cat-filters">
            <label class="filter-option"><input type="checkbox" value="all" checked> All Categories</label>
            ${CATEGORIES.map((c) => `<label class="filter-option"><input type="checkbox" value="${c.id}"> ${c.icon} ${c.name}</label>`).join("")}
          </div>
          <h4>Price Range</h4>
          <div class="filter-group">
            <input type="range" min="0" max="${maxPrice}" value="${maxPrice}" class="price-range" id="shop-price">
            <div class="price-range-val"><span>Rs 0</span><span id="shop-price-val">Rs ${maxPrice}</span></div>
          </div>
          <button class="btn btn-outline btn-full btn-sm" id="shop-reset">Reset Filters</button>
        </aside>
        <div class="shop-main">
          <div class="shop-toolbar">
            <p class="result-count" id="shop-count"></p>
            <select id="shop-sort">
              <option value="default">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>
          <div class="product-grid" id="shop-grid"></div>
        </div>
      </div>
    </section>`;
  }

  function afterShop(query) {
    const params = new URLSearchParams(query || "");
    const grid = document.getElementById("shop-grid");
    const searchInput = document.getElementById("shop-search");
    const catBoxes = Array.from(
      document.querySelectorAll("#shop-cat-filters input"),
    );
    const priceInput = document.getElementById("shop-price");
    const priceVal = document.getElementById("shop-price-val");
    const sortSel = document.getElementById("shop-sort");
    const countEl = document.getElementById("shop-count");

    const presetCat = params.get("cat");
    const presetSearch = params.get("q");
    if (presetCat) {
      catBoxes.forEach((b) => (b.checked = b.value === presetCat));
    }
    if (presetSearch) searchInput.value = presetSearch;

    function apply() {
      const term = searchInput.value.trim().toLowerCase();
      const allChecked = catBoxes[0].checked;
      const activeCats = allChecked
        ? null
        : catBoxes
            .slice(1)
            .filter((b) => b.checked)
            .map((b) => b.value);
      const maxP = Number(priceInput.value);
      priceVal.textContent = "Rs " + maxP;

      let list = PRODUCTS.filter((p) => {
        if (
          term &&
          !p.name.toLowerCase().includes(term) &&
          !catName(p.category).toLowerCase().includes(term)
        )
          return false;
        if (activeCats && activeCats.length && !activeCats.includes(p.category))
          return false;
        if (activeCats && !activeCats.length) return false;
        if (p.price > maxP) return false;
        return true;
      });

      switch (sortSel.value) {
        case "price-asc":
          list.sort((a, b) => a.price - b.price);
          break;
        case "price-desc":
          list.sort((a, b) => b.price - a.price);
          break;
        case "rating":
          list.sort((a, b) => b.rating - a.rating);
          break;
        case "name":
          list.sort((a, b) => a.name.localeCompare(b.name));
          break;
      }
      countEl.textContent = `${list.length} product${list.length === 1 ? "" : "s"} found`;
      renderGrid(grid, list);
    }

    // "All categories" toggles others off
    catBoxes[0].addEventListener("change", () => {
      if (catBoxes[0].checked)
        catBoxes.slice(1).forEach((b) => (b.checked = false));
      apply();
    });
    catBoxes.slice(1).forEach((b) =>
      b.addEventListener("change", () => {
        if (b.checked) catBoxes[0].checked = false;
        if (catBoxes.slice(1).every((x) => !x.checked))
          catBoxes[0].checked = true;
        apply();
      }),
    );
    searchInput.addEventListener("input", apply);
    priceInput.addEventListener("input", apply);
    sortSel.addEventListener("change", apply);
    document.getElementById("shop-reset").addEventListener("click", () => {
      searchInput.value = "";
      priceInput.value = maxPrice;
      catBoxes.forEach((b, i) => (b.checked = i === 0));
      sortSel.value = "default";
      apply();
    });

    apply();
  }

  function pageCategories() {
    const colors = {
      red: "linear-gradient(135deg,#E53935,#C62828)",
      green: "linear-gradient(135deg,#2E7D32,#1B5E20)",
      blue: "linear-gradient(135deg,#1565C0,#0D47A1)",
    };
    return `
    <section class="page-head">
      <div class="wrap">
        <p class="breadcrumb"><a href="#/home" data-link>Home</a> / Categories</p>
        <h1>Shop by Category</h1>
      </div>
    </section>
    <section class="section-tight">
      <div class="wrap cat-page-grid">
        ${CATEGORIES.map(
          (c) => `
          <div class="cat-page-card" style="background:${colors[c.color]}" data-goto-cat="${c.id}">
            <div style="font-size:2rem;position:relative;z-index:1">${c.icon}</div>
            <h3 style="position:relative;z-index:1">${c.name}</h3>
            <span style="position:relative;z-index:1">${PRODUCTS.filter((p) => p.category === c.id).length} products</span>
          </div>`,
        ).join("")}
      </div>
    </section>`;
  }

  function pageProduct(id) {
    const p = findProduct(id);
    if (!p)
      return `<section class="section"><div class="wrap empty-state"><h3>Product not found</h3><a href="#/shop" data-link class="btn btn-primary">Back to Shop</a></div></section>`;
    const related = PRODUCTS.filter(
      (r) => r.category === p.category && r.id !== p.id,
    ).slice(0, 4);
    return `
    <section class="page-head" style="text-align:left;padding:20px 0;">
      <div class="wrap"><p class="breadcrumb"><a href="#/home" data-link>Home</a> / <a href="#/shop" data-link>Shop</a> / ${p.name}</p></div>
    </section>
    <section class="section-tight">
      <div class="wrap pd-layout">
        <div>
          <div class="pd-gallery-main"><div class="pc-img" id="pd-main-img" style="background-image:url('${p.img}')"></div></div>
          <div class="pd-thumbs">
            <div class="active" data-img="${p.img}" style="background-image:url('${p.img}')"></div>
            <div data-img="${p.img2}" style="background-image:url('${p.img2}')"></div>
            <div data-img="${p.img3}" style="background-image:url('${p.img3}')"></div>
          </div>
        </div>
        <div>
          <p class="pd-cat">${catName(p.category)}</p>
          <h1 class="pd-title">${p.name}</h1>
          <div class="pd-rating"><span class="pc-rating" style="font-size:1rem">${stars(p.rating)}</span><span style="font-size:.85rem;color:var(--ink-soft)">${p.rating.toFixed(1)} (${p.reviews} reviews)</span></div>
          <p class="pd-desc">${p.desc}</p>
          <ul class="pd-meta-list">
            <li><b>Brand</b> ${p.brand}</li>
            <li><b>Category</b> ${catName(p.category)}</li>
            <li><b>Availability</b> ${p.stock > 0 ? `In stock (${p.stock} left)` : "Out of stock"}</li>
          </ul>
          <div class="pd-qty">
            <div class="qty-box"><button id="pd-qty-minus" type="button">−</button><span id="pd-qty-val">1</span><button id="pd-qty-plus" type="button">+</button></div>
            <button class="btn btn-primary" id="pd-add-cart" data-id="${p.id}">Add to Cart</button>
            <button class="btn btn-outline pc-wish ${state.wishlist.includes(p.id) ? "active" : ""}" id="pd-wish" data-id="${p.id}" style="border-radius:999px;width:48px;padding:0;justify-content:center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/></svg>
            </button>
          </div>
          <div class="pd-badges">
            <div class="pd-badge">🚚 Free delivery over Rs 2000</div>
            <div class="pd-badge">↩️ 7-day easy return</div>
            <div class="pd-badge">✅ 100% genuine</div>
          </div>

          <div class="pd-tabs">
            <button class="pd-tab-btn active" data-tab="desc">Description</button>
            <button class="pd-tab-btn" data-tab="specs">Specifications</button>
            <button class="pd-tab-btn" data-tab="reviews">Reviews (${p.reviews})</button>
          </div>
          <div class="pd-tab-panel active" data-panel="desc"><p>${p.desc} Ideal for students, professionals and creatives who want dependable everyday tools without paying a premium.</p></div>
          <div class="pd-tab-panel" data-panel="specs"><ul class="pd-meta-list"><li><b>Brand</b> ${p.brand}</li><li><b>Category</b> ${catName(p.category)}</li><li><b>SKU</b> ${p.id.toUpperCase()}</li><li><b>Origin</b> Imported / Local blend</li></ul></div>
          <div class="pd-tab-panel" data-panel="reviews"><p>${stars(p.rating)} ${p.rating.toFixed(1)} out of 5 — based on ${p.reviews} verified purchases. "Reliable and good value for daily use." — a recent customer.</p></div>
        </div>
      </div>

      <h2 class="related-heading">You may also like</h2>
      <div class="product-grid" id="pd-related"></div>
    </section>`;
  }

  function afterProduct(id) {
    const p = findProduct(id);
    if (!p) return;
    let qty = 1;
    const qtyVal = document.getElementById("pd-qty-val");
    document.getElementById("pd-qty-minus").addEventListener("click", () => {
      qty = Math.max(1, qty - 1);
      qtyVal.textContent = qty;
    });
    document.getElementById("pd-qty-plus").addEventListener("click", () => {
      qty += 1;
      qtyVal.textContent = qty;
    });
    document
      .getElementById("pd-add-cart")
      .addEventListener("click", () => addToCart(p.id, qty));
    document.getElementById("pd-wish").addEventListener("click", (e) => {
      toggleWishlist(p.id);
      e.currentTarget.classList.toggle("active");
    });

    document.querySelectorAll(".pd-thumbs div").forEach((t) =>
      t.addEventListener("click", () => {
        document
          .querySelectorAll(".pd-thumbs div")
          .forEach((x) => x.classList.remove("active"));
        t.classList.add("active");
        document.getElementById("pd-main-img").style.backgroundImage =
          `url('${t.dataset.img}')`;
      }),
    );

    document.querySelectorAll(".pd-tab-btn").forEach((btn) =>
      btn.addEventListener("click", () => {
        document
          .querySelectorAll(".pd-tab-btn")
          .forEach((b) => b.classList.remove("active"));
        document
          .querySelectorAll(".pd-tab-panel")
          .forEach((pnl) => pnl.classList.remove("active"));
        btn.classList.add("active");
        document
          .querySelector(`.pd-tab-panel[data-panel="${btn.dataset.tab}"]`)
          .classList.add("active");
      }),
    );

    const related = PRODUCTS.filter(
      (r) => r.category === p.category && r.id !== p.id,
    ).slice(0, 4);
    renderGrid(document.getElementById("pd-related"), related);
  }

  function pageAbout() {
    return `
    <section class="page-head"><div class="wrap"><p class="breadcrumb"><a href="#/home" data-link>Home</a> / About</p><h1>About AL Mustufa Shop</h1></div></section>
    <section class="section">
      <div class="wrap about-hero">
        <div>
          <span class="eyebrow">Our story</span>
          <h2>Built on a single shop counter, grown by word of mouth.</h2>
          <p>AL Mustufa Shop started as a small neighbourhood stationery counter, stocking exercise books and pens for local students. Over the years, regular customers kept asking for more — office supplies, art materials, and small electronics — and the shop grew to meet that need without losing its focus on fair pricing and genuine stock.</p>
          <p>Today we serve students, teachers, offices and hobbyists with the same principle we started with: keep it honest, keep it in stock, and keep it affordable.</p>
        </div>
        <div class="about-art" style="background-image: linear-gradient(135deg, rgba(0,0,0,.12), rgba(0,0,0,.08)), url('images/IMAGE1.jpg'); background-size: cover; background-position: center;"></div>
      </div>
      <div class="wrap mv-grid">
        <div class="mv-card mission"><h3>🎯 Our Mission</h3><p>To make quality school, office and creative supplies accessible and affordable for every household and workplace we serve.</p></div>
        <div class="mv-card vision"><h3>🔭 Our Vision</h3><p>To become the most trusted stationery destination in the region, known for reliability as much as range.</p></div>
      </div>
    </section>
    <section class="section section-alt">
      <div class="wrap">
        <div class="section-head"><div><span class="eyebrow">Why us</span><h2>Why Choose AL Mustufa Shop</h2></div></div>
        <div class="why-list">
          <div class="why-item"><div class="n">01</div><h4>Wide Range</h4><p>7 categories, 50+ products, one store.</p></div>
          <div class="why-item"><div class="n">02</div><h4>Fair Pricing</h4><p>Transparent prices, regular offers.</p></div>
          <div class="why-item"><div class="n">03</div><h4>Fast Delivery</h4><p>Same-day dispatch in Lahore.</p></div>
          <div class="why-item"><div class="n">04</div><h4>Trusted Service</h4><p>Years of returning, loyal customers.</p></div>
        </div>
      </div>
    </section>`;
  }

  function pageContact() {
    return `
    <section class="page-head"><div class="wrap"><p class="breadcrumb"><a href="#/home" data-link>Home</a> / Contact</p><h1>Get in Touch</h1></div></section>
    <section class="section">
      <div class="wrap contact-layout">
        <div>
          <div class="contact-info-card"><div class="ci-icon" style="background:var(--red-tint);color:var(--red)">📍</div><div><h4>Visit Us</h4><p>12-B Ferozepur Road, Lahore, Pakistan</p></div></div>
          <div class="contact-info-card"><div class="ci-icon" style="background:var(--blue-tint);color:var(--blue)">📞</div><div><h4>Call Us</h4><p>+92 300 1234567</p></div></div>
          <div class="contact-info-card"><div class="ci-icon" style="background:var(--green-tint);color:var(--green)">✉️</div><div><h4>Email Us</h4><p>hello@almustufashop.pk</p></div></div>
          <div class="contact-info-card">
            <div class="ci-icon" style="background:var(--red-tint);color:var(--red)">🕒</div>
            <div style="flex:1"><h4>Business Hours</h4>
              <div class="hours-list"><span>Mon – Fri</span><span>9:00 am – 9:00 pm</span></div>
              <div class="hours-list"><span>Saturday</span><span>10:00 am – 8:00 pm</span></div>
              <div class="hours-list" style="border:none"><span>Sunday</span><span>Closed</span></div>
            </div>
          </div>
          <div class="map-embed">
            <iframe src="https://www.google.com/maps?q=Lahore,Pakistan&output=embed" loading="lazy" title="AL Mustufa Shop location"></iframe>
          </div>
        </div>
        <div class="auth-card" style="max-width:none">
          <h1 style="text-align:left;font-size:1.4rem">Send us a message</h1>
          <p style="text-align:left">We usually reply within one business day.</p>
          <form id="contact-form" novalidate>
            <div class="field-row">
              <div class="field"><label for="c-name">Full Name</label><input id="c-name" required><p class="field-error">Please enter your name.</p></div>
              <div class="field"><label for="c-email">Email</label><input id="c-email" type="email" required><p class="field-error">Please enter a valid email.</p></div>
            </div>
            <div class="field"><label for="c-subject">Subject</label><input id="c-subject" required><p class="field-error">Please enter a subject.</p></div>
            <div class="field"><label for="c-message">Message</label><textarea id="c-message" rows="5" required></textarea><p class="field-error">Message should be at least 10 characters.</p></div>
            <button type="submit" class="btn btn-primary btn-full">Send Message</button>
          </form>
        </div>
      </div>
    </section>`;
  }

  function afterContact() {
    const form = document.getElementById("contact-form");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      const name = document.getElementById("c-name");
      const email = document.getElementById("c-email");
      const subject = document.getElementById("c-subject");
      const message = document.getElementById("c-message");
      ok = validateField(name, name.value.trim().length > 1) && ok;
      ok =
        validateField(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) &&
        ok;
      ok = validateField(subject, subject.value.trim().length > 2) && ok;
      ok = validateField(message, message.value.trim().length >= 10) && ok;
      if (!ok) return;
      toast("Message sent! We'll get back to you soon.");
      form.reset();
    });
  }

  function validateField(input, isValid) {
    const field = input.closest(".field");
    field.classList.toggle("has-error", !isValid);
    return isValid;
  }

  function pageCart() {
    if (!state.cart.length) {
      return `
      <section class="page-head"><div class="wrap"><h1>Your Cart</h1></div></section>
      <section class="section"><div class="wrap empty-state"><div class="em-icon">🛒</div><h3>Your cart is empty</h3><p>Looks like you haven't added anything yet.</p><a href="#/shop" data-link class="btn btn-primary">Start Shopping</a></div></section>`;
    }
    const rows = state.cart
      .map((c) => {
        const p = findProduct(c.id);
        return `<tr class="cart-row" data-id="${p.id}">
        <td><div class="cart-prod"><div class="thumb" style="background-image:url('${p.img}')"></div><div><strong>${p.name}</strong><span>${catName(p.category)}</span></div></div></td>
        <td>Rs ${p.price}</td>
        <td><div class="qty-box"><button class="cart-qty-minus" type="button">−</button><span>${c.qty}</span><button class="cart-qty-plus" type="button">+</button></div></td>
        <td>Rs ${p.price * c.qty}</td>
        <td><button class="cart-remove" type="button">Remove</button></td>
      </tr>`;
      })
      .join("");
    const total = cartTotal();
    const delivery = total > 2000 || total === 0 ? 0 : 150;
    return `
    <section class="page-head"><div class="wrap"><h1>Your Cart</h1></div></section>
    <section class="section-tight">
      <div class="wrap cart-layout">
        <div>
          <table class="cart-table">
            <thead><tr><th>Product</th><th>Price</th><th>Quantity</th><th>Subtotal</th><th></th></tr></thead>
            <tbody id="cart-body">${rows}</tbody>
          </table>
        </div>
        <div class="summary-card">
          <h3>Order Summary</h3>
          <div class="summary-row"><span>Subtotal</span><span id="sum-subtotal">Rs ${total}</span></div>
          <div class="summary-row"><span>Delivery</span><span id="sum-delivery">${delivery === 0 ? "Free" : "Rs " + delivery}</span></div>
          <div class="promo-row"><input type="text" placeholder="Promo code"><button class="btn btn-outline btn-sm">Apply</button></div>
          <div class="summary-row total"><span>Total</span><span id="sum-total">Rs ${total + delivery}</span></div>
          <button class="btn btn-primary btn-full" id="checkout-btn" style="margin-top:16px">Proceed to Checkout</button>
        </div>
      </div>
    </section>`;
  }

  function afterCart() {
    document.querySelectorAll(".cart-row").forEach((row) => {
      const id = row.dataset.id;
      row.querySelector(".cart-qty-minus").addEventListener("click", () => {
        const line = state.cart.find((c) => c.id === id);
        setQty(id, line.qty - 1 <= 0 ? (removeFromCart(id), 1) : line.qty - 1);
      });
      row.querySelector(".cart-qty-plus").addEventListener("click", () => {
        const line = state.cart.find((c) => c.id === id);
        setQty(id, line.qty + 1);
      });
      row
        .querySelector(".cart-remove")
        .addEventListener("click", () => removeFromCart(id));
    });
    const checkoutBtn = document.getElementById("checkout-btn");
    if (checkoutBtn)
      checkoutBtn.addEventListener("click", () => {
        toast("Order placed! (Frontend demo — no payment taken)");
        state.cart = [];
        saveCart();
        updateBadges();
        renderRoute();
      });
  }

  function pageWishlist() {
    const items = state.wishlist.map(findProduct).filter(Boolean);
    if (!items.length) {
      return `
      <section class="page-head"><div class="wrap"><h1>Your Wishlist</h1></div></section>
      <section class="section"><div class="wrap empty-state"><div class="em-icon">💌</div><h3>Your wishlist is empty</h3><p>Save products you love for later.</p><a href="#/shop" data-link class="btn btn-primary">Browse Products</a></div></section>`;
    }
    return `
    <section class="page-head"><div class="wrap"><h1>Your Wishlist</h1></div></section>
    <section class="section-tight"><div class="wrap"><div class="product-grid" id="wishlist-grid"></div></div></section>`;
  }
  function afterWishlist() {
    const grid = document.getElementById("wishlist-grid");
    if (grid) renderGrid(grid, state.wishlist.map(findProduct).filter(Boolean));
  }

  function pageLogin() {
    return `
    <section class="auth-wrap">
      <div class="auth-card">
        <h1>Welcome back</h1>
        <p>Log in to track orders and manage your wishlist.</p>
        <form id="login-form" novalidate>
          <div class="field"><label for="l-email">Email</label><input id="l-email" type="email" required><p class="field-error">Please enter a valid email.</p></div>
          <div class="field"><label for="l-pass">Password</label><input id="l-pass" type="password" required><p class="field-error">Password must be at least 6 characters.</p></div>
          <div class="remember-row">
            <label class="filter-option"><input type="checkbox"> Remember me</label>
            <a href="#" style="color:var(--blue);font-weight:600">Forgot password?</a>
          </div>
          <button type="submit" class="btn btn-primary btn-full">Log In</button>
        </form>
        <p class="form-foot-link">Don't have an account? <a href="#/register" data-link>Create one</a></p>
      </div>
    </section>`;
  }
  function afterLogin() {
    const form = document.getElementById("login-form");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("l-email");
      const pass = document.getElementById("l-pass");
      let ok = validateField(
        email,
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value),
      );
      ok = validateField(pass, pass.value.length >= 6) && ok;
      if (!ok) return;
      writeLS(LS_USER, { email: email.value });
      toast(`Welcome back, ${email.value.split("@")[0]}!`);
      location.hash = "#/home";
    });
  }

  function pageRegister() {
    return `
    <section class="auth-wrap">
      <div class="auth-card">
        <h1>Create your account</h1>
        <p>Join AL Mustufa Shop for faster checkout and order tracking.</p>
        <form id="register-form" novalidate>
          <div class="field-row">
            <div class="field"><label for="r-first">First Name</label><input id="r-first" required><p class="field-error">Required.</p></div>
            <div class="field"><label for="r-last">Last Name</label><input id="r-last" required><p class="field-error">Required.</p></div>
          </div>
          <div class="field"><label for="r-email">Email</label><input id="r-email" type="email" required><p class="field-error">Please enter a valid email.</p></div>
          <div class="field"><label for="r-pass">Password</label><input id="r-pass" type="password" required><p class="field-error">Password must be at least 6 characters.</p></div>
          <div class="field"><label for="r-pass2">Confirm Password</label><input id="r-pass2" type="password" required><p class="field-error">Passwords do not match.</p></div>
          <div class="checkbox-row"><input type="checkbox" id="r-terms" required><label for="r-terms">I agree to the <a href="#/terms" data-link style="color:var(--blue)">Terms &amp; Conditions</a></label></div>
          <button type="submit" class="btn btn-primary btn-full">Create Account</button>
        </form>
        <p class="form-foot-link">Already have an account? <a href="#/login" data-link>Log in</a></p>
      </div>
    </section>`;
  }
  function afterRegister() {
    const form = document.getElementById("register-form");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const first = document.getElementById("r-first");
      const last = document.getElementById("r-last");
      const email = document.getElementById("r-email");
      const pass = document.getElementById("r-pass");
      const pass2 = document.getElementById("r-pass2");
      let ok = validateField(first, first.value.trim().length > 0);
      ok = validateField(last, last.value.trim().length > 0) && ok;
      ok =
        validateField(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) &&
        ok;
      ok = validateField(pass, pass.value.length >= 6) && ok;
      ok =
        validateField(
          pass2,
          pass2.value === pass.value && pass.value.length > 0,
        ) && ok;
      if (!ok) return;
      toast(`Account created! Welcome, ${first.value}.`);
      location.hash = "#/home";
    });
  }

  function pageLegal(title, bodyHtml) {
    return `
    <section class="page-head"><div class="wrap"><h1>${title}</h1></div></section>
    <section class="section"><div class="wrap legal-content">${bodyHtml}</div></section>`;
  }

  /* ---------------------------------------------------------
     8. NEWSLETTER (shared validator for footer + home band)
  --------------------------------------------------------- */
  function bindNewsletter(formId, inputId) {
    const form = document.getElementById(formId);
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById(inputId);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
        toast("Please enter a valid email address", "warn");
        input.style.borderColor = "var(--red)";
        return;
      }
      input.style.borderColor = "";
      toast("Subscribed! Watch your inbox for offers.");
      form.reset();
    });
  }

  /* ---------------------------------------------------------
     9. ROUTER
  --------------------------------------------------------- */
  const app = document.getElementById("app");

  function parseHash() {
    const raw = location.hash.replace(/^#\//, ""); // e.g. "shop?cat=school"
    const [path, query] = raw.split("?");
    const segments = path.split("/").filter(Boolean);
    return { route: segments[0] || "home", param: segments[1] || null, query };
  }

  function renderRoute() {
    const { route, param, query } = parseHash();
    let html = "",
      after = null;

    switch (route) {
      case "home":
        html = pageHome();
        after = afterHome;
        break;
      case "shop":
        html = pageShop(query);
        after = () => afterShop(query);
        break;
      case "categories":
        html = pageCategories();
        break;
      case "product":
        html = pageProduct(param);
        after = () => afterProduct(param);
        break;
      case "about":
        html = pageAbout();
        break;
      case "contact":
        html = pageContact();
        after = afterContact;
        break;
      case "cart":
        html = pageCart();
        after = afterCart;
        break;
      case "wishlist":
        html = pageWishlist();
        after = afterWishlist;
        break;
      case "login":
      case "register":
        location.hash = "#/home";
        return;
      case "privacy":
        html = pageLegal(
          "Privacy Policy",
          `
          <p>AL Mustufa Shop respects your privacy. This page is a frontend demo placeholder describing, in plain terms, how a real store would handle your data.</p>
          <h2>Information We Collect</h2><p>Name, contact details and order history, collected only to process and deliver your orders.</p>
          <h2>How We Use It</h2><p>To fulfil orders, respond to enquiries, and — only if you opt in — send newsletter updates.</p>
          <h2>Your Choices</h2><p>You can unsubscribe from marketing emails at any time and request your data be deleted.</p>`,
        );
        break;
      case "terms":
        html = pageLegal(
          "Terms &amp; Conditions",
          `
          <p>These terms are a frontend demo placeholder for AL Mustufa Shop's store policies.</p>
          <h2>Orders</h2><p>All orders are subject to stock availability and confirmation.</p>
          <h2>Payments</h2><p>Cash on delivery or bank transfer, as shown at checkout.</p>
          <h2>Returns</h2><p>Unused items may be returned within 7 days with proof of purchase.</p>`,
        );
        break;
      default:
        html = `<section class="section"><div class="wrap empty-state"><h3>Page not found</h3><a href="#/home" data-link class="btn btn-primary">Go Home</a></div></section>`;
    }

    app.innerHTML = html;
    window.scrollTo({
      top: 0,
      behavior: "instant" in window ? "instant" : "auto",
    });
    updateBadges();
    syncWishButtons();
    if (after) after();
    highlightNav(route);
    closeMobileMenu();
  }

  function highlightNav(route) {
    document.querySelectorAll(".nav-links a[data-page]").forEach((a) => {
      a.classList.toggle("active", a.dataset.page === route);
    });
  }

  window.addEventListener("hashchange", renderRoute);

  /* ---------------------------------------------------------
     10. GLOBAL UI: mobile menu, search, theme, scroll-top, loader
  --------------------------------------------------------- */
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("nav-links");
  function closeMobileMenu() {
    hamburger.classList.remove("open");
    navLinks.classList.remove("open");
    hamburger.setAttribute("aria-expanded", "false");
  }
  hamburger.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    hamburger.classList.toggle("open", open);
    hamburger.setAttribute("aria-expanded", String(open));
  });

  // header search -> shop page with query
  function doSearch(term) {
    if (!term.trim()) return;
    location.hash = "#/shop?q=" + encodeURIComponent(term.trim());
  }
  document
    .getElementById("nav-search-btn")
    .addEventListener("click", () =>
      doSearch(document.getElementById("nav-search-input").value),
    );
  document
    .getElementById("nav-search-input")
    .addEventListener("keydown", (e) => {
      if (e.key === "Enter") doSearch(e.target.value);
    });

  // scroll to top button
  const scrollTopBtn = document.getElementById("scroll-top");
  window.addEventListener("scroll", () => {
    scrollTopBtn.classList.toggle("show", window.scrollY > 500);
  });
  scrollTopBtn.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" }),
  );

  // footer newsletter + dynamic footer categories
  document.getElementById("footer-categories").innerHTML = CATEGORIES.map(
    (c) => `<li><a href="#/shop?cat=${c.id}" data-link>${c.name}</a></li>`,
  ).join("");
  bindNewsletter("newsletter-form", "newsletter-email");
  document.getElementById("year").textContent = new Date().getFullYear();

  // loader hide
  window.addEventListener("load", () => {
    setTimeout(
      () => document.getElementById("loader").classList.add("hide"),
      350,
    );
  });

  /* ---------------------------------------------------------
     11. BOOT
  --------------------------------------------------------- */
  if (!location.hash) location.hash = "#/home";
  renderRoute();
  updateBadges();
  initImages(); // async: fetch all product/category images, then re-render
})();
