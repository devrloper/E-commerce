  /* =========================================================
    AL MUSTUFA SHOP — Image API CONFIG
    ---------------------------------------------------------
    Dynamic product & category images are fetched from an
    external API. All keys/settings live here so they can be
    replaced in one place without touching the app logic.

    Both Pexels and Unsplash are searched automatically.
    --------------------------------------------------------- */
  const IMG_CONFIG = {
    // --- PEXELS (preferred first) ---------------------------
    // Get a free key: https://www.pexels.com/api/
    pexels: {
      apiKey: "KJVqQWmB566vgTW47BVegNarUu4xYR0pLJQ7OmMl3Q8VOwglMw0nAWV9",
      baseUrl: "https://api.pexels.com/v1/search",
      perPage: 3,
    },

    // --- UNSPLASH (used automatically if Pexels fails) -----
    // Get a free access key: https://unsplash.com/developers
    unsplash: {
      accessKey: "LVC1b7zPAjD0YON0DeiYvKMXo_a6mRcOUswXOBcT27Q",
      baseUrl: "https://api.unsplash.com/search/photos",
      perPage: 3,
    },

    // localStorage key used to cache the final selected image URL.
    cacheKey: "amx_img_cache_v2",

    // Minimum quality threshold for an automatically selected image.
    minImageScore: 45,

    // Local fallback shown while fetching / if the API is unavailable.
    fallbackImg: "images/banner4.jpg",
  };
