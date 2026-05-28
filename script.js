const API_KEY = 'e6e3d01f4c6f3c8f8e5d5c5b5a4d4e3f';
        const BASE_URL = 'https://api.themoviedb.org/3';
        const IMG_URL = 'https://image.tmdb.org/t/p/w500';
        const ORIGINAL_URL = 'https://image.tmdb.org/t/p/original';

        function getMovieId() {
            const params = new URLSearchParams(window.location.search);
            return params.get('id');
        }

        async function fetchMovieDetails(movieId) {
            try {
                const [movieRes, creditsRes] = await Promise.all([
                    fetch(`${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&language=ru-RU`),
                    fetch(`${BASE_URL}/movie/${movieId}/credits?api_key=${API_KEY}&language=ru-RU`)
                ]);
                
                const movie = await movieRes.json();
                const credits = await creditsRes.json();
                
                renderMovie(movie, credits);
            } catch (error) {
                console.error('Ошибка:', error);
                document.getElementById('movieDetail').innerHTML = `
                    <div class="loader"><p>❌ Ошибка загрузки фильма</p></div>
                `;
            }
        }
        function renderMovie(movie, credits) {
            const container = document.getElementById('movieDetail');
            
            const year = movie.release_date?.split('-')[0] || '—';
            const runtime = movie.runtime ? `${movie.runtime} мин` : '—';
            const genres = movie.genres?.map(g => g.name).join(', ') || '—';
            
            const mainCast = credits.cast?.slice(0, 8) || [];
            
            container.innerHTML = `
                <a href="index.html" class="back-btn">← Назад к ТОП-250</a>
                <div class="movie-container">
                    <div class="movie-poster">
                        <img src="${movie.poster_path ? ORIGINAL_URL + movie.poster_path : 'https://via.placeholder.com/300x450?text=Нет+постера'}" 
                             alt="${movie.title}">
                    </div>
                    <div class="movie-details">
                        <h1 class="movie-title">${movie.title}</h1>
                        ${movie.tagline ? `<div class="movie-tagline">${movie.tagline}</div>` : ''}
                        <div class="rating">⭐ ${movie.vote_average?.toFixed(1)} / 10 (${movie.vote_count} голосов)</div>
                        <div class="movie-info">
                            <span>📅 ${year}</span>
                            <span>⏱ ${runtime}</span>
                            <span>🎭 ${genres}</span>
                        </div>
                        <div class="overview">
                            <strong>О фильме:</strong><br>
                            ${movie.overview || 'Описание отсутствует'}
                        </div>
                        <div class="info-section">
                            <h3>информация</h3>
                            <p><strong>Режиссёр:</strong> ${credits.crew?.find(p => p.job === 'Director')?.name || '—'}</p>
                            <p><strong>Бюджет:</strong> ${movie.budget ? '$' + movie.budget.toLocaleString() : '—'}</p>
                            <p><strong>Сборы:</strong> ${movie.revenue ? '$' + movie.revenue.toLocaleString() : '—'}</p>
                            <p><strong>Страна:</strong> ${movie.production_countries?.map(c => c.name).join(', ') || '—'}</p>
                        </div>
                        <div class="info-section">
                            <h3>В главных ролях</h3>
                            <div class="cast-grid">
                                ${mainCast.map(actor => `
                                    <div class="cast-card">
                                        <img class="cast-photo" src="${actor.profile_path ? IMG_URL + actor.profile_path : 'https://via.placeholder.com/100x100?text=Нет+фото'}" 
                                             alt="${actor.name}">
                                        <div><strong>${actor.name}</strong></div>
                                        <div style="font-size: 12px; color: #ccc;">${actor.character}</div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }
        document.getElementById('burgerBtn').addEventListener('click', () => {
            document.getElementById('navMenu').classList.toggle('open');
        });
        const movieId = getMovieId();
        if (movieId) {
            fetchMovieDetails(movieId);
        } else {
            document.getElementById('movieDetail').innerHTML = `
                <div class="loader"><p>❌ no id found</p></div>
            `;
        }
const BASE_URL = "http://185.72.144.247:7757"

let films = []


async function getFilms() {
    const url = BASE_URL + "/films"
    const data = await fetch(url)
    const films = await data.json()
    return films
}

function generateCards(films, page) {
    const main = document.querySelector(".main__films")
    main.innerHTML = ""
    const start = (page - 1) * 12
    const end = start + 12
    films.slice(start, end).forEach(film => {
        main.innerHTML += card(film)
    })

    const cards = main.querySelectorAll(".main__card")
    cards.forEach(card => {
        card.addEventListener("click", () => {
            const id = card.id.split("_")[1] // id="film_1" => ["film", "1"]
            // `film.html?id=${id}`
            window.location = `film.html?id=${id}`
        })
    })
}


function card(film) {
    return `
        <figure id="film_${film.id}" class="main__card">
            <img src=${BASE_URL}/${film.poster_URL}>
            <figcaption>
                <h3>${film.title}</h3>
                <p>${film.year} | ${film.age_rating}+</p>
            </figcaption>
        </figure>
    `
}

function generatePagination(films) {
    const pagination = document.querySelector(".main__pagination")
    const length = films.length
    const pages = Math.ceil(length / 12)
    for (let n = 0; n < pages; n++) {
        pagination.innerHTML += `<button>${n + 1}</button>`
    }
    const buttons = pagination.querySelectorAll("button")
    buttons.forEach(btn => {
        btn.addEventListener("click", () => {
            generateCards(films, btn.innerHTML)
        })
    })
}



window.addEventListener("load", async () => {
    films = await getFilms()
    generatePagination(films)
    generateCards(films, 1)
    setTimeout(() => {
        const title = document.querySelector("title")
        title.innerHTML = "Главная"
    }, 10)
})
window.addEventListener("click", (event) => {
    const header = document.querySelector("header")
    const aside = document.querySelector("aside")
    const burger = document.querySelector("#burger")
    if (event.target != header && event.target != aside && event.target != burger) {
        const links = document.querySelectorAll(".header__link")
        Array.from(links).forEach(link => {
            link.classList.remove("header__link--show")
        })
    }
})

