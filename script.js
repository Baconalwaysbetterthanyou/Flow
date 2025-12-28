// Cache Statistics
function updateCacheStats() {
  // Count Pokémon cache items
  let pokemonCount = 0;
  for (let i = 0; i < localStorage.length; i++) {
    if (localStorage.key(i).startsWith('pokemon_')) {
      pokemonCount++;
    }
  }
  document.getElementById('pokemonCacheStat').textContent = `${pokemonCount} item${pokemonCount !== 1 ? 's' : ''}`;

  // Count country cache items
  let countryCount = 0;
  for (let i = 0; i < localStorage.length; i++) {
    if (localStorage.key(i).startsWith('country_')) {
      countryCount++;
    }
  }
  document.getElementById('countryCacheStat').textContent = `${countryCount} item${countryCount !== 1 ? 's' : ''}`;

  // Check if quote is cached
  const quoteCached = localStorage.getItem('quote_daily') !== null;
  document.getElementById('quoteCacheStat').textContent = quoteCached ? 'Cached' : 'Not cached';
}

// Clear all caches
function clearAllCaches() {
  if (confirm('Are you sure you want to clear all caches? This cannot be undone.')) {
    // Clear Pokémon cache
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key.startsWith('pokemon_') || key.startsWith('country_') || key.startsWith('quote_')) {
        localStorage.removeItem(key);
      }
    }
    updateCacheStats();
    alert('All caches have been cleared.');
  }
}

// Initialize cache stats when the page loads
document.addEventListener('DOMContentLoaded', function() {
  updateCacheStats();
  
  // Add event listener for clear cache button
  const clearCacheBtn = document.getElementById('clearCacheBtn');
  if (clearCacheBtn) {
    clearCacheBtn.addEventListener('click', clearAllCaches);
  }
  
  // Initial quote load
  getQuote();
});

/* =========================
   UNIVERSAL CACHE SYSTEM
========================= */
class UniversalCache {
  constructor(prefix) {
    this.prefix = prefix;
  }

  set(key, data, expiry) {
    localStorage.setItem(this.prefix + key, JSON.stringify({
      data,
      expiry: Date.now() + expiry
    }));
  }

  get(key) {
    const raw = localStorage.getItem(this.prefix + key);
    if (!raw) return null;

    const cached = JSON.parse(raw);
    if (Date.now() > cached.expiry) {
      localStorage.removeItem(this.prefix + key);
      return null;
    }
    return cached.data;
  }
}

/* =========================
   CACHE INSTANCES
========================= */
const pokemonCache = new UniversalCache('pokemon_');
const countryCache = new UniversalCache('country_');
const quoteCache   = new UniversalCache('quote_');

/* =========================
   🟡 POKÉMON
========================= */
async function searchPokemon() {
  const name = pokemonInput.value.trim().toLowerCase();
  if (!name) return;

  const cached = pokemonCache.get(name);
  if (cached) return displayPokemon(cached, true);

  try {
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
    if (!res.ok) throw new Error();

    const data = await res.json();
    const processed = {
      name: data.name,
      sprite: data.sprites.front_default,
      types: data.types.map(t => t.type.name)
    };

    pokemonCache.set(name, processed, 30 * 60 * 1000);
    displayPokemon(processed, false);

  } catch {
    pokemonOutput.innerHTML = '❌ Pokémon not found';
  }
}

function displayPokemon(p, cached) {
  pokemonOutput.innerHTML = `
    <h3>${p.name}</h3>
    <img src="${p.sprite}">
    <p>${p.types.join(', ')}</p>
    <small>${cached ? '⚡ Cached' : '🌐 API'}</small>
  `;
}

/* =========================
   🌍 COUNTRY
========================= */
async function searchCountry() {
  const name = countryInput.value.trim().toLowerCase();
  if (!name) return;

  const cached = countryCache.get(name);
  if (cached) return displayCountry(cached, true);

  try {
    const res = await fetch(`https://restcountries.com/v3.1/name/${name}`);
    if (!res.ok) throw new Error();

    const data = (await res.json())[0];
    countryCache.set(name, data, 7 * 24 * 60 * 60 * 1000);
    displayCountry(data, false);

  } catch {
    countryOutput.innerHTML = '❌ Country not found';
  }
}

function displayCountry(c, cached) {
  // Format population with commas
  const formatNumber = num => num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  
  // Get currency information
  const currencies = c.currencies ? Object.values(c.currencies).map(currency => 
    `${currency.name} (${currency.symbol || 'N/A'})`
  ).join(', ') : 'N/A';
  
  // Get official name in native language if available
  const nativeName = c.name.nativeName ? 
    Object.values(c.name.nativeName)[0].official : 
    c.name.common;

  countryOutput.innerHTML = `
    <div class="country-header">
      <h3>${c.name.common}</h3>
      <small>${cached ? '⚡ Cached' : '🌐 API'}</small>
    </div>
    
    <div class="country-flag">
      <img src="${c.flags.svg || c.flags.png}" alt="${c.name.common} flag" class="flag-image">
    </div>
    
    <div class="country-details">
      <div class="detail-row">
        <span class="detail-label">Official Name:</span>
        <span>${nativeName}</span>
      </div>
      
      <div class="detail-row">
        <span class="detail-label">Capital:</span>
        <span>${c.capital?.[0] || 'N/A'}</span>
      </div>
      
      <div class="detail-row">
        <span class="detail-label">Region:</span>
        <span>${c.region}${c.subregion ? ` (${c.subregion})` : ''}</span>
      </div>
      
      <div class="detail-row">
        <span class="detail-label">Population:</span>
        <span>${formatNumber(c.population)}</span>
      </div>
      
      <div class="detail-row">
        <span class="detail-label">Currencies:</span>
        <span>${currencies}</span>
      </div>
      
      ${c.languages ? `
        <div class="detail-row">
          <span class="detail-label">Languages:</span>
          <span>${Object.values(c.languages).join(', ')}</span>
        </div>
      ` : ''}
    </div>
  `;
}

/* =========================
   💬 MOTIVATIONAL QUOTES
========================= */
const motivationalQuotes = [
  // Leadership & Success
  {
    content: "The greatest glory in living lies not in never falling, but in rising every time we fall.",
    author: "Nelson Mandela"
  },
  {
    content: "The way to get started is to quit talking and begin doing.",
    author: "Walt Disney"
  },
  {
    content: "If you look at what you have in life, you'll always have more. If you look at what you don't have in life, you'll never have enough.",
    author: "Oprah Winfrey"
  },
  {
    content: "If you set your goals ridiculously high and it's a failure, you will fail above everyone else's success.",
    author: "James Cameron"
  },
  {
    content: "You may be disappointed if you fail, but you are doomed if you don't try.",
    author: "Beverly Sills"
  },

  // Technology & Innovation
  {
    content: "The best way to predict the future is to invent it.",
    author: "Alan Kay"
  },
  {
    content: "The most dangerous phrase in the language is 'We've always done it this way'.",
    author: "Grace Hopper"
  },
  {
    content: "Innovation distinguishes between a leader and a follower.",
    author: "Steve Jobs"
  },
  {
    content: "The computer was born to solve problems that did not exist before.",
    author: "Bill Gates"
  },
  {
    content: "The web as I envisaged it, we have not seen it yet. The future is still so much bigger than the past.",
    author: "Tim Berners-Lee"
  },

  // Personal Growth
  {
    content: "The only way to do great work is to love what you do.",
    author: "Steve Jobs"
  },
  {
    content: "Your time is limited, don't waste it living someone else's life.",
    author: "Steve Jobs"
  },
  {
    content: "The future belongs to those who believe in the beauty of their dreams.",
    author: "Eleanor Roosevelt"
  },
  {
    content: "If you can dream it, you can achieve it.",
    author: "Zig Ziglar"
  },
  {
    content: "Success is not final, failure is not fatal: It is the courage to continue that counts.",
    author: "Winston Churchill"
  },

  // Wisdom & Inspiration
  {
    content: "In the middle of difficulty lies opportunity.",
    author: "Albert Einstein"
  },
  {
    content: "Life is what happens when you're busy making other plans.",
    author: "John Lennon"
  },
  {
    content: "The only limit to our realization of tomorrow is our doubts of today.",
    author: "Franklin D. Roosevelt"
  },
  {
    content: "The best and most beautiful things in the world cannot be seen or even touched - they must be felt with the heart.",
    author: "Helen Keller"
  },
  {
    content: "It is during our darkest moments that we must focus to see the light.",
    author: "Aristotle"
  },

  // Creativity & Innovation
  {
    content: "Creativity is intelligence having fun.",
    author: "Albert Einstein"
  },
  {
    content: "The worst enemy to creativity is self-doubt.",
    author: "Sylvia Plath"
  },
  {
    content: "You can't use up creativity. The more you use, the more you have.",
    author: "Maya Angelou"
  },
  {
    content: "Innovation is taking two things that exist and putting them together in a new way.",
    author: "Tom Freston"
  },
  {
    content: "The creative adult is the child who survived.",
    author: "Ursula K. Le Guin"
  }
];

// Get a random quote from the array
function getRandomQuote() {
  return motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
}

async function getQuote() {
  // Get the last quote shown and its timestamp from cache
  const cached = quoteCache.get('daily');
  const now = Date.now();
  const oneHour = 60 * 60 * 1000; // 1 hour in milliseconds
  
  // If we have a cached quote and it's been less than an hour, show it
  if (cached && (now - cached.timestamp < oneHour)) {
    return displayQuote(cached.quote, true);
  }

  try {
    // Try to fetch a new quote from the API
    const res = await fetch('https://api.quotable.io/random');
    if (!res.ok) throw new Error('API request failed');

    const data = await res.json();
    const newQuote = {
      content: data.content,
      author: data.author
    };

    // Cache the new quote with timestamp
    quoteCache.set('daily', {
      quote: newQuote,
      timestamp: now
    }, 24 * 60 * 60 * 1000); // Cache for 24 hours
    
    displayQuote(newQuote, false);

  } catch (error) {
    // If API fails, show a random quote from our local collection
    const randomLocalQuote = getRandomQuote();
    displayQuote(randomLocalQuote, true);
    
    // Cache the fallback quote with a shorter expiration
    quoteCache.set('daily', {
      quote: randomLocalQuote,
      timestamp: now
    }, 30 * 60 * 1000); // Cache for 30 minutes
  }
}

function displayQuote(quote, isCached) {
  const { content, author } = quote;
  
  quoteOutput.innerHTML = `
    <div class="quote-content">
      <p class="quote-text">"${content}"</p>
      <div class="quote-author">
        <span class="dash">—</span>
        <span>${author}</span>
      </div>
      <div class="quote-source">
        <small>${isCached ? '⚡ Cached quote' : '🌐 Fresh from API'}</small>
      </div>
      ${isCached ? `
        <button class="new-quote-btn" onclick="getQuote()">
          Get New Quote
        </button>
      ` : ''}
    </div>
  `;
}

// Add event listener for the "Get New Quote" button
document.addEventListener('click', function(e) {
  if (e.target.classList.contains('new-quote-btn')) {
    e.preventDefault();
    getQuote();
  }
});

/* =========================
   OFFLINE INDICATOR
========================= */
window.addEventListener('offline', () => {
  offlineIndicator.style.display = 'block';
});

window.addEventListener('online', () => {
  offlineIndicator.style.display = 'none';
});
