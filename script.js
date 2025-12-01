const API_URL = 'http://localhost:3000/movies';

const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const sortSelect = document.getElementById('sort-select');
const genreFilter = document.getElementById('genre-filter');
const movieCountSpan = document.getElementById('movie-count');
const emptyStateDiv = document.getElementById('empty-state');
const form = document.getElementById('add-movie-form');

let allMovies = [];

function renderMovies(moviesToDisplay) {
    movieListDiv.innerHTML = '';
    
    if (movieCountSpan) {
        movieCountSpan.textContent = `${moviesToDisplay.length} films`;
    }

    if (moviesToDisplay.length === 0) {
        if (emptyStateDiv) emptyStateDiv.style.display = 'block';
        movieListDiv.style.display = 'none';
    } else {
        if (emptyStateDiv) emptyStateDiv.style.display = 'none';
        movieListDiv.style.display = 'block';
    }

    moviesToDisplay.forEach(movie => {
        const movieElement = document.createElement('div');
        movieElement.className = 'bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4';
        
        movieElement.innerHTML = `
            <div>
                <h3 class="text-lg font-semibold text-slate-900">${movie.title}</h3>
                <p class="text-slate-500 text-sm">${movie.year} • ${movie.genre}</p>
            </div>
            <div class="flex gap-2">
                <button onclick="editMoviePrompt('${movie.id}', '${movie.title}', ${movie.year}, '${movie.genre}')" 
                    class="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 transition">
                    Edit
                </button>
                <button onclick="deleteMovie('${movie.id}')" 
                    class="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition">
                    Delete
                </button>
            </div>
        `;
        movieListDiv.appendChild(movieElement);
    });
}

function updateGenreFilter(movies) {
    if (!genreFilter) return;
    const currentSelection = genreFilter.value;
    const genres = [...new Set(movies.map(m => m.genre).filter(g => g))].sort();
    
    genreFilter.innerHTML = '<option value="all">All genres</option>';
    
    genres.forEach(genre => {
        const option = document.createElement('option');
        option.value = genre;
        option.textContent = genre;
        genreFilter.appendChild(option);
    });

    if (genres.includes(currentSelection)) {
        genreFilter.value = currentSelection;
    }
}

function applyFilters() {
    let result = [...allMovies];
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    const sortValue = sortSelect ? sortSelect.value : 'recent';
    const genreValue = genreFilter ? genreFilter.value : 'all';

    if (searchTerm) {
        result = result.filter(movie => 
            movie.title.toLowerCase().includes(searchTerm) || 
            movie.genre.toLowerCase().includes(searchTerm)
        );
    }

    if (genreValue !== 'all') {
        result = result.filter(movie => movie.genre === genreValue);
    }

    result.sort((a, b) => {
        if (sortValue === 'recent') return b.year - a.year;
        if (sortValue === 'oldest') return a.year - b.year;
        if (sortValue === 'az') return a.title.localeCompare(b.title);
        if (sortValue === 'za') return b.title.localeCompare(a.title);
        return 0;
    });

    renderMovies(result);
}

function fetchMovies() {
    fetch(API_URL)
        .then(response => response.json())
        .then(movies => {
            allMovies = movies;
            updateGenreFilter(allMovies);
            applyFilters();
        })
        .catch(error => console.error('Error fetching movies:', error));
}

if (searchInput) searchInput.addEventListener('input', applyFilters);
if (sortSelect) sortSelect.addEventListener('change', applyFilters);
if (genreFilter) genreFilter.addEventListener('change', applyFilters);

if (form) {
    form.addEventListener('submit', function(event) {
        event.preventDefault();
        const newMovie = {
            title: document.getElementById('title').value,
            genre: document.getElementById('genre').value,
            year: parseInt(document.getElementById('year').value)
        };
        fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newMovie),
        })
        .then(response => {
            if (!response.ok) throw new Error('Failed to add movie');
            return response.json();
        })
        .then(() => {
            this.reset();
            fetchMovies();
        })
        .catch(error => console.error('Error adding movie:', error));
    });
}

window.editMoviePrompt = function(id, currentTitle, currentYear, currentGenre) {
    const newTitle = prompt('Enter new Title:', currentTitle);
    const newYearStr = prompt('Enter new Year:', currentYear);
    const newGenre = prompt('Enter new Genre:', currentGenre);
    if (newTitle && newYearStr && newGenre) {
        const updatedMovie = {
            id: id,
            title: newTitle,
            year: parseInt(newYearStr),
            genre: newGenre
        };
        updateMovie(id, updatedMovie);
    }
};

window.deleteMovie = function(movieId) {
    if(!confirm('Are you sure you want to delete this movie?')) return;
    fetch(`${API_URL}/${movieId}`, {
        method: 'DELETE',
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to delete movie');
        fetchMovies();
    })
    .catch(error => console.error('Error deleting movie:', error));
};

function updateMovie(movieId, updatedMovieData) {
    fetch(`${API_URL}/${movieId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedMovieData),
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to update movie');
        return response.json();
    })
    .then(() => {
        fetchMovies();
    })
    .catch(error => console.error('Error updating movie:', error));
}

fetchMovies();