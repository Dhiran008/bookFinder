const booksContainer = document.getElementById("books");
const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");

// Replace with your API key
const API_KEY = "AIzaSyA5LtPQhdNYGrHpWKJMNoyvjoeJY8sSW5I";
let currentBooks = [];

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
const favoritesLink = document.getElementById("favoritesLink");
const chips = document.querySelectorAll(".chip");



async function loadBooks(query = "programming") {

    booksContainer.innerHTML = "<h2 class='loading'>Loading Books...</h2>";

    try {

        const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=20&key=${API_KEY}`;

        console.log("Request URL:", url);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("HTTP Error : " + response.status);
        }

        const data = await response.json();

        console.log("API Response:", data);

        if (!data.items || data.items.length === 0) {

            booksContainer.innerHTML = "<h2>No Books Found 📚</h2>";
            return;

        }

        displayBooks(data.items);

    }
    catch(error){

        console.error(error);

        booksContainer.innerHTML =
        `<h2 style="color:red;">${error.message}</h2>`;

    }

}

function displayBooks(books){

    currentBooks = books;

    booksContainer.innerHTML = "";

    books.forEach((book,index)=>{

        const info = book.volumeInfo;

        const title = info.title || "Unknown Title";

        const author = info.authors
            ? info.authors.join(", ")
            : "Unknown Author";

        const image = info.imageLinks
            ? info.imageLinks.thumbnail
            : "https://dummyimage.com/200x300/cccccc/000000&text=No+Cover";

        const year = info.publishedDate
            ? info.publishedDate.substring(0,4)
            : "----";

        const rating = info.averageRating
            ? "⭐ " + info.averageRating + "/5"
            : "⭐ No Rating";

        booksContainer.innerHTML += `

        <div class="book-card">

            <img src="${image}" alt="${title}">

            <div class="content">

                <h3>${title}</h3>

                <p><strong>Author:</strong> ${author}</p>

                <p><strong>Year:</strong> ${year}</p>

                <p>${rating}</p>

                <button onclick="showDetails(currentBooks[${index}])">
                    View Details
                </button>

                <button class="fav-btn" onclick="addFavorite(currentBooks[${index}])">
❤️ Favorite
</button>

            </div>

        </div>

        `;

    });

}

const modal = document.getElementById("bookModal");
const modalBody = document.getElementById("modalBody");
const close = document.querySelector(".close");

function showDetails(book){

    const info = book.volumeInfo;

    const image = info.imageLinks
        ? info.imageLinks.thumbnail
        : "https://dummyimage.com/300x450/cccccc/000000&text=No+Cover";

    modalBody.innerHTML = `

    <div class="modal-book">

        <img src="${image}" class="modal-image">

        <div class="modal-info">

            <h2>${info.title || "Unknown Title"}</h2>

            <p><strong>👤 Author:</strong> ${
                info.authors ? info.authors.join(", ") : "Unknown"
            }</p>

            <p><strong>🏢 Publisher:</strong> ${
                info.publisher || "Unknown"
            }</p>

            <p><strong>📅 Published:</strong> ${
                info.publishedDate || "Unknown"
            }</p>

            <p><strong>📄 Pages:</strong> ${
                info.pageCount || "-"
            }</p>

            <p><strong>🌍 Language:</strong> ${
                (info.language || "Unknown").toUpperCase()
            }</p>

            <p><strong>⭐ Rating:</strong> ${
                info.averageRating
                ? info.averageRating + "/5"
                : "No Rating"
            }</p>

            <div class="description">

                <h3>Description</h3>

                <p>

                ${
                    info.description
                    ? info.description
                    : "No description available."

                }

                </p>

            </div>

            <a href="${info.previewLink}" target="_blank">

                <button class="preview-btn">

                    📖 Read Preview

                </button>

            </a>

        </div>

    </div>

    `;

    modal.style.display = "block";

}

close.onclick=()=>{

modal.style.display="none";

}

window.onclick=(e)=>{

if(e.target==modal){

modal.style.display="none";

}

}

searchBtn.addEventListener("click",()=>{

    let value = searchInput.value.trim();

    console.log("Searching:", value);

    if(value=="")
    value="programming";

    loadBooks(value);

});

function searchBooks(){

    const query = searchInput.value.trim();

    if(query === ""){

        alert("Please enter a book name.");

        searchInput.focus();
        return;

    }

    loadBooks(query);

}

searchBtn.addEventListener("click", searchBooks);

searchInput.addEventListener("keydown", function(e){

    if(e.key === "Enter"){

        searchBooks();

    }

});
loadBooks();

function addFavorite(book){

    const exists = favorites.find(f => f.id === book.id);

    if(exists){

        alert("Already in Favorites ❤️");

        return;

    }

    favorites.push(book);

    localStorage.setItem("favorites", JSON.stringify(favorites));

    alert("Added to Favorites ❤️");

}


function showFavorites() {

    booksContainer.innerHTML = "";

    favorites = JSON.parse(localStorage.getItem("favorites")) || [];

    if (favorites.length === 0) {

        booksContainer.innerHTML = `
            <h2 style="text-align:center;padding:80px;">
                ❤️ No Favorite Books Yet
            </h2>
        `;

        return;
    }

    currentBooks = favorites;

    favorites.forEach((book, index) => {

        const info = book.volumeInfo;

        const image = info.imageLinks
            ? info.imageLinks.thumbnail
            : "https://dummyimage.com/200x300/cccccc/000000&text=No+Cover";

        const title = info.title || "Unknown";

        const author = info.authors
            ? info.authors.join(", ")
            : "Unknown Author";

        booksContainer.innerHTML += `

        <div class="book-card">

            <img src="${image}">

            <div class="content">

                <h3>${title}</h3>

                <p>${author}</p>

                <button onclick="showDetails(currentBooks[${index}])">
                    📖 View Details
                </button>

                <button
                    class="remove-btn"
                    onclick="removeFavorite('${book.id}')">
                    🗑 Remove
                </button>

            </div>

        </div>

        `;
    });

}

function removeFavorite(id){

    favorites = favorites.filter(book => book.id !== id);

    localStorage.setItem("favorites", JSON.stringify(favorites));

    showFavorites();

}


favoritesLink.addEventListener("click", function(e){

    e.preventDefault();

    showFavorites();

});

chips.forEach(chip => {

    chip.addEventListener("click", () => {

        const category = chip.textContent;

        searchInput.value = category;

        loadBooks(category);

    });

});