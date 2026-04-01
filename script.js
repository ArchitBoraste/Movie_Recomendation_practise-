const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const movieList = document.getElementById('movie-list');
const historySection = document.getElementById('search-history');
const loadingIndicator = document.getElementById('loading');
const modal = document.getElementById('movie-modal');
const closeModal = document.querySelector('.close');

let searchHistory = JSON.parse(localStorage.getItem('searchHistory')) || [];

document.addEventListener('DOMContentLoaded', () => {
    renderHistory();
    const lastSearch = localStorage.getItem('lastSearch');
    if (lastSearch) {
        searchInput.value = lastSearch;
        fetchMovies(lastSearch);
    }
});

searchBtn.addEventListener('click', () => {
    const term = searchInput.value.trim();
    if (term) {
        fetchMovies(term);
    }
});

async function fetchMovies(term) {  
    loadingIndicator.classList.remove('hidden');
    movieList.innerHTML = '';

    try {
        const response = await fetch(`https://www.omdbapi.com/?apikey=74c5b9da&s=${term}`);
        const data = await response.json();

        if (data.Response === "True") {
            displayMovies(data.Search);
            addToHistory(term);
            localStorage.setItem('lastSearch', term); 
        } else {
            movieList.innerHTML = `<p>No movies found for "${term}".</p>`;
        }
    } catch (error) {
        console.error("Error fetching data:", error);
        movieList.innerHTML = `<p>Something went wrong. Please check your connection.</p>`;
    } finally {
        loadingIndicator.classList.add('hidden');
    }
}

function displayMovies(movies) {
    movieList.innerHTML = movies.map(movie => `
        <div class="movie-card" onclick="fetchMovieDetails('${movie.imdbID}')">
            <img src="${movie.Poster !== "N/A" ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster'}" alt="${movie.Title}">
            <h3>${movie.Title}</h3>
            <p>${movie.Year}</p>
        </div>
    `).join('');
}

function addToHistory(term) {
    searchHistory = searchHistory.filter(item => item.toLowerCase() !== term.toLowerCase());
    searchHistory.unshift(term);
    searchHistory = searchHistory.slice(0, 5);
    localStorage.setItem('searchHistory', JSON.stringify(searchHistory));
    renderHistory();
}

function renderHistory() {
    historySection.innerHTML = '';
    searchHistory.forEach(term => {
        const btn = document.createElement('button');
        btn.textContent = term;
        btn.classList.add('history-btn');
        btn.onclick = () => {
            searchInput.value = term;
            fetchMovies(term);
        };
        historySection.appendChild(btn);
    });
}

async function fetchMovieDetails(imdbID) {
    try {
        const response = await fetch(`https://www.omdbapi.com/?apikey=74c5b9da&i=${imdbID}`);
        const movie = await response.json();

        document.getElementById('modal-title').textContent = movie.Title;
        document.getElementById('modal-year').textContent = movie.Year;
        document.getElementById('modal-genre').textContent = movie.Genre;
        document.getElementById('modal-actors').textContent = movie.Actors;
        document.getElementById('modal-plot').textContent = movie.Plot;
        document.getElementById('modal-poster').src = movie.Poster !== "N/A" ? movie.Poster : '';

        modal.classList.add('active'); 
    } catch (error) {
        console.error("Error fetching details:", error);
    }
}

closeModal.onclick = () => modal.classList.remove('active');

window.onclick = (event) => {
    if (event.target === modal) {
        modal.classList.remove('active');
    }
};