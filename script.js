const apiKey = "b741b8a5aa9fe96b1a6bf6c179615b30";
const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const resultsContainer = document.getElementById("resultsContainer");
const modal = document.getElementById("modal");
const modalBody = document.getElementById("modalBody");
const pagination = document.getElementById("pagination");
const toast = document.getElementById("toast");
const tabs = document.querySelectorAll(".tab");
const genreFilter = document.getElementById("genreFilter");

let currentPage = 1;
let currentQuery = "";

searchBtn.addEventListener("click", () => {
  const query = searchInput.value.trim();
  if (!query) return showToast("Enter a movie name.");
  currentPage = 1;
  currentQuery = query;
  fetchMovies(query, 1);
});

document.addEventListener("DOMContentLoaded", () => {
  fetchGenres();
  fetchDefault("trending");
});

tabs.forEach(tab => tab.addEventListener("click", () => fetchDefault(tab.dataset.type)));

searchInput.addEventListener("keyup", () => {
  clearTimeout(window.debounce);
  window.debounce = setTimeout(() => {
    if (searchInput.value.trim()) {
      currentQuery = searchInput.value.trim();
      fetchMovies(currentQuery, 1);
    }
  }, 500);
});

async function fetchDefault(type) {
  resultsContainer.innerHTML = skeletonLoader();
  try {
    const url = `https://api.themoviedb.org/3/${type === "trending" ? "trending/movie/day" : `movie/${type}`}?api_key=${apiKey}`;
    const res = await fetch(url);
    const data = await res.json();
    displayResults(data.results);
  } catch {
    showToast("Failed to load section");
  }
}

async function fetchGenres() {
  const url = `https://api.themoviedb.org/3/genre/movie/list?api_key=${apiKey}`;
  const res = await fetch(url);
  const data = await res.json();
  const top7 = data.genres.slice(0, 7);
  genreFilter.innerHTML = top7.map(g => `<button onclick="filterGenre(${g.id})">${g.name}</button>`).join('');
}

async function filterGenre(genreId) {
  resultsContainer.innerHTML = skeletonLoader();
  try {
    const url = `https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&with_genres=${genreId}`;
    const res = await fetch(url);
    const data = await res.json();
    displayResults(data.results);
  } catch {
    showToast("Genre fetch failed");
  }
}

async function fetchMovies(query, page) {
  resultsContainer.innerHTML = skeletonLoader();
  try {
    const url = `https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&query=${encodeURIComponent(query)}&page=${page}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch data.");
    const data = await response.json();
    displayResults(data.results);
    setupPagination(data.total_pages);
  } catch (err) {
    showToast(err.message);
    resultsContainer.innerHTML = `<p>Error: ${err.message}</p>`;
  }
}

function displayResults(movies) {
  resultsContainer.innerHTML = "";
  if (!movies.length) {
    resultsContainer.innerHTML = "<p>No results found.</p>";
    return;
  }

  movies.forEach(movie => {
    const poster = movie.poster_path
      ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
      : "https://placehold.co/200x300?text=No+Image";
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img src="${poster}" alt="${movie.title}" />
      <div class="card-content">
        <h3>${movie.title}</h3>
        <p>⭐ ${movie.vote_average || "N/A"} | 📅 ${movie.release_date || "Unknown"}</p>
      </div>
    `;
    card.addEventListener("click", () => openModal(movie));
    resultsContainer.appendChild(card);
  });
}

function openModal(movie) {
  modal.classList.remove("hidden");
  const poster = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : "https://placehold.co/400x600?text=No+Image";
  modalBody.innerHTML = `
    <h2>${movie.title}</h2>
    <img src="${poster}" />
    <p>${movie.overview || "No description available."}</p>
    <p><strong>Language:</strong> ${movie.original_language}</p>
    <p><strong>Release Date:</strong> ${movie.release_date}</p>
    <p><strong>Rating:</strong> ${movie.vote_average}</p>
    <button id="closeModal" class="close-btn">Close</button>
  `;
  document.getElementById("closeModal").onclick = () => modal.classList.add("hidden");
}


function setupPagination(totalPages) {
  pagination.innerHTML = "";
  const maxPages = Math.min(totalPages, 5);
  for (let i = 1; i <= maxPages; i++) {
    const btn = document.createElement("button");
    btn.textContent = i;
    btn.onclick = () => {
      currentPage = i;
      fetchMovies(currentQuery, i);
    };
    if (i === currentPage) btn.style.background = "#e50914";
    pagination.appendChild(btn);
  }
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 3000);
}

function skeletonLoader(count = 8) {
  return Array.from({ length: count }).map(() => `
    <div class="card loading">
      <div class="img-placeholder"></div>
      <div class="text-placeholder"></div>
    </div>
  `).join("");
}
