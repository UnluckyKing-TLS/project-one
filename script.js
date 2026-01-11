// The Cat API Explorer - Core Functionality
// The Cat API Explorer - Core Functionality
// The Cat API Explorer - Core Functionality
const CAT_API_BASE = 'https://api.thecatapi.com/v1';
const API_HEADERS = {
    'x-api-key': 'live_5BD4z2pXUociW86AiqixWbAN2CeHsq7IFPntwZiEKtStSRcBKZ0tsnLjpb8kRlA3',
    'Content-Type': 'application/json'
};

// DOM Elements
const resultDiv = document.getElementById('result');
const loadingDiv = document.getElementById('loading');
const fallbackDiv = document.getElementById('fallback');
const breedInput = document.getElementById('breedInput');
const searchBtn = document.getElementById('searchBreedBtn');
const randomCatBtn = document.getElementById('randomCatBtn');
const breedListBtn = document.getElementById('breedListBtn');
const randomBreedBtn = document.getElementById('randomBreedBtn');
const showJsonBtn = document.getElementById('showJsonBtn');
const compareBreedsBtn = document.getElementById('compareBreedsBtn');

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    // Add event listeners for main navigation
    if (randomCatBtn) randomCatBtn.addEventListener('click', getRandomCat);
    if (breedListBtn) breedListBtn.addEventListener('click', getAllBreeds);
    if (randomBreedBtn) randomBreedBtn.addEventListener('click', getRandomBreed);
    if (showJsonBtn) showJsonBtn.addEventListener('click', showJsonData);
    
    // Add event listener for search button
    if (searchBtn) {
        searchBtn.addEventListener('click', searchBreed);
    }
    // Add event listener for Enter key in search input
    if (breedInput) {
        breedInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') searchBreed();
        });
    }
    // Add event listener for compare breeds button
    if (compareBreedsBtn) {
        compareBreedsBtn.addEventListener('click', compareRandomBreeds);
    }
});
// Core Functions
async function getRandomCat() {
    showLoading();
    try {
        const response = await fetch(`${CAT_API_BASE}/images/search`, {
            headers: API_HEADERS
        });
        const data = await handleResponse(response);
        displayCatImage(data[0].url);
    } catch (error) {
        showError('Failed to fetch random cat. Please try again.');
    } finally {
        hideLoading();
    }
}

async function getAllBreeds() {
    showLoading();
    try {
        const response = await fetch(`${CAT_API_BASE}/breeds`, {
            headers: API_HEADERS
        });
        const data = await handleResponse(response);
        displayBreedList(data);
    } catch (error) {
        showError('Failed to fetch breeds. Please try again.');
    } finally {
        hideLoading();
    }
}

async function getRandomBreed() {
    showLoading();
    try {
        const breedsResponse = await fetch(`${CAT_API_BASE}/breeds`, {
            headers: API_HEADERS
        });
        const breeds = await handleResponse(breedsResponse);
        
        const randomBreed = breeds[Math.floor(Math.random() * breeds.length)];
        const imageResponse = await fetch(`${CAT_API_BASE}/images/search?breed_ids=${randomBreed.id}&limit=1`, {
            headers: API_HEADERS
        });
        const imageData = await handleResponse(imageResponse);
        
        displayBreedDetails(randomBreed, imageData[0]?.url);
    } catch (error) {
        showError('Failed to fetch random breed. Please try again.');
    } finally {
        hideLoading();
    }
}

async function searchBreed() {
    const searchTerm = breedInput.value.trim();
    if (!searchTerm) return;
    
    showLoading();
    try {
        const response = await fetch(`${CAT_API_BASE}/breeds`, {
            headers: API_HEADERS
        });
        const breeds = await handleResponse(response);
        
        const matchingBreeds = breeds.filter(breed => 
            breed.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
        
        if (matchingBreeds.length === 0) {
            showError(`No breeds found matching "${searchTerm}"`);
            return;
        }
        
        const breed = matchingBreeds[0];
        const imageResponse = await fetch(`${CAT_API_BASE}/images/search?breed_ids=${breed.id}&limit=1`, {
            headers: API_HEADERS
        });
        const imageData = await handleResponse(imageResponse);
        
        displayBreedDetails(breed, imageData[0]?.url);
    } catch (error) {
        showError('Failed to search for breed. Please try again.');
    } finally {
        hideLoading();
    }
}

// Comparison Feature
async function compareRandomBreeds() {
    console.log('compareRandomBreeds called');
    showLoading();
    
    try {
        // 1. Fetch all breeds
        const response = await fetch(`${CAT_API_BASE}/breeds`, { 
            headers: API_HEADERS 
        });
        const breeds = await handleResponse(response);
        
        if (!Array.isArray(breeds) || breeds.length < 2) {
            throw new Error('Not enough breeds available for comparison');
        }
        
        // 2. Select two different random breeds
        const getRandomBreed = () => breeds[Math.floor(Math.random() * breeds.length)];
        let breed1 = getRandomBreed();
        let breed2 = getRandomBreed();
        
        // Ensure we have two different breeds
        while (breed1.id === breed2.id && breeds.length > 1) {
            breed2 = getRandomBreed();
        }
        
        console.log('Selected breeds:', {
            breed1: { id: breed1.id, name: breed1.name },
            breed2: { id: breed2.id, name: breed2.name }
        });
        
        // 3. Fetch images for both breeds in parallel
        const [image1, image2] = await Promise.all([
            fetchBreedImage(breed1.id),
            fetchBreedImage(breed2.id)
        ]);
        
        // 4. Display the comparison
        displayComparison(breed1, breed2, image1, image2);
        
    } catch (error) {
        console.error('Error in compareRandomBreeds:', error);
        showError('Failed to compare breeds. Please try again.');
    } finally {
        hideLoading();
    }
}

// Helper Functions
function getImageUrlWithSize(imageUrl, width = 500, height = 500) {
    if (!imageUrl) return imageUrl;
    // If it's already a placeholder, return as is
    if (imageUrl.includes('placeholder.com')) return imageUrl;
    
    // For The Cat API, we can add size parameters to the URL
    // This is a simplified example - adjust based on the actual API's capabilities
    try {
        const url = new URL(imageUrl);
        // Some CDNs allow resizing via URL parameters
        // This is just an example - the actual implementation depends on the image hosting service
        url.searchParams.set('w', width);
        url.searchParams.set('h', height);
        url.searchParams.set('fit', 'cover');
        return url.toString();
    } catch (e) {
        console.warn('Could not modify image URL for resizing:', e);
        return imageUrl;
    }
}

async function fetchBreedImage(breedId) {
    try {
        // Request a specific size from the API if supported
        const response = await fetch(`${CAT_API_BASE}/images/search?breed_ids=${breedId}&limit=1&size=med`, {
            headers: API_HEADERS
        });
        const data = await handleResponse(response);
        const imageUrl = data[0]?.url || 'https://via.placeholder.com/500x500?text=No+Image+Available';
        
        // Return the URL with size parameters if it's not a placeholder
        return getImageUrlWithSize(imageUrl, 500, 500);
    } catch (error) {
        console.error('Error fetching breed image:', error);
        return 'https://via.placeholder.com/500x500?text=Image+Not+Available';
    }
}

async function handleResponse(response) {
    if (!response.ok) {
        const error = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${error}`);
    }
    return response.json();
}

// Display Functions
function displayCatImage(imageUrl) {
    resultDiv.innerHTML = `
        <div class="cat-image-container">
            <h2>Random Cat</h2>
            <img src="${imageUrl}" alt="Random cat" class="cat-image" onerror="this.src='https://via.placeholder.com/600x400?text=Image+Not+Available'">
        </div>
    `;
}

function displayBreedList(breeds) {
    const breedsList = breeds.map(breed => `
        <div class="breed-item" onclick="displayBreedDetails('${breed.id}')">
            <h3>${breed.name}</h3>
            <p>${breed.origin || 'Origin not specified'}</p>
        </div>
    `).join('');

    resultDiv.innerHTML = `
        <div class="breed-list">
            <h2>All Cat Breeds (${breeds.length})</h2>
            <div class="breed-grid">${breedsList}</div>
        </div>
    `;
}

function displayBreedDetails(breed, imageUrl) {
    // Create cat data object for favorites with resized image
    const resizedImageUrl = getImageUrlWithSize(imageUrl, 500, 500);
    const catData = {
        id: breed.id,
        name: breed.name,
        imageUrl: resizedImageUrl || 'https://via.placeholder.com/500x500?text=No+Image+Available',
        breed: breed.name,
        origin: breed.origin || 'Unknown',
        description: breed.description || 'No description available.'
    };
    
    // Generate favorite button
    const favoriteButton = addFavoriteButton(catData);
    
    resultDiv.innerHTML = `
        <div class="breed-details">
            <div class="breed-header">
                <h2>${breed.name}</h2>
                <p class="origin">${breed.origin || 'Origin not specified'}</p>
                ${favoriteButton}
            </div>
            
            <div class="breed-content">
                <div class="breed-image-container">
                    <img src="${catData.imageUrl}" 
                         alt="${breed.name}" 
                         class="breed-main-image"
                         onerror="this.src='https://via.placeholder.com/500x500?text=Image+Not+Available'"
                         loading="lazy">
                </div>
                
                <div class="breed-info">
                    <h3>About</h3>
                    <p>${breed.description || 'No description available.'}</p>
                    
                    <div class="breed-stats">
                        <div class="stat">
                            <span class="stat-label">Temperament:</span>
                            <span>${breed.temperament || 'N/A'}</span>
                        </div>
                        <div class="stat">
                            <span class="stat-label">Life Span:</span>
                            <span>${breed.life_span || 'N/A'}</span>
                        </div>
                        <div class="stat">
                            <span class="stat-label">Weight:</span>
                            <span>${breed.weight?.metric || 'N/A'} kg</span>
                        </div>
                        ${breed.adaptability ? `
                        <div class="stat">
                            <span class="stat-label">Adaptability:</span>
                            <span class="rating">${'⭐'.repeat(breed.adaptability)}</span>
                        </div>` : ''}
                        ${breed.affection_level ? `
                        <div class="stat">
                            <span class="stat-label">Affection Level:</span>
                            <span class="rating">${'❤️'.repeat(breed.affection_level)}</span>
                        </div>` : ''}
                        ${breed.energy_level ? `
                        <div class="stat">
                            <span class="stat-label">Energy Level:</span>
                            <span class="rating">${'⚡'.repeat(breed.energy_level)}</span>
                        </div>` : ''}
                    </div>
                </div>
            </div>
            
            ${breed.wikipedia_url ? `
            <div class="breed-footer">
                <a href="${breed.wikipedia_url}" target="_blank" class="wikipedia-link">
                    🌐 Learn more on Wikipedia
                </a>
            </div>` : ''}
        </div>
    `;
}

function displayComparison(breed1, breed2, imageUrl1, imageUrl2) {
    resultDiv.innerHTML = `
        <div class="comparison-view">
            <h2 class="comparison-title">🐱 Cat Breed Comparison 🐱</h2>
            <div class="comparison-container">
                <div class="breed-card left">
                    <div class="breed-image">
                        <img src="${imageUrl1}" alt="${breed1.name}" onerror="this.src='https://via.placeholder.com/400x300?text=No+Image+Available'">
                    </div>
                    <div class="breed-info">
                        <h3>${breed1.name}</h3>
                        <p><strong>Origin:</strong> ${breed1.origin || 'N/A'}</p>
                        <p><strong>Life Span:</strong> ${breed1.life_span || 'N/A'}</p>
                        <p><strong>Temperament:</strong> ${breed1.temperament || 'N/A'}</p>
                        ${breed1.description ? `<p>${breed1.description}</p>` : ''}
                    </div>
                </div>
                
                <div class="vs-circle">VS</div>
                
                <div class="breed-card right">
                    <div class="breed-image">
                        <img src="${imageUrl2}" alt="${breed2.name}" onerror="this.src='https://via.placeholder.com/400x300?text=No+Image+Available'">
                    </div>
                    <div class="breed-info">
                        <h3>${breed2.name}</h3>
                        <p><strong>Origin:</strong> ${breed2.origin || 'N/A'}</p>
                        <p><strong>Life Span:</strong> ${breed2.life_span || 'N/A'}</p>
                        <p><strong>Temperament:</strong> ${breed2.temperament || 'N/A'}</p>
                        ${breed2.description ? `<p>${breed2.description}</p>` : ''}
                    </div>
                </div>
            </div>
            <div class="button-container" style="text-align: center; margin-top: 20px;">
                <button id="compareAgainBtn" class="api-button primary" style="margin: 0 auto;">
                    🔄 Compare Different Breeds
                </button>
            </div>
        </div>
    `;

    // Add event listener for the "Compare Again" button
    document.getElementById('compareAgainBtn').addEventListener('click', compareRandomBreeds);
}

// Utility Functions
function showLoading() {
    if (loadingDiv) loadingDiv.classList.remove('hidden');
    if (resultDiv) resultDiv.classList.add('hidden');
    if (fallbackDiv) fallbackDiv.classList.add('hidden');
}

function hideLoading() {
    if (loadingDiv) loadingDiv.classList.add('hidden');
    if (resultDiv) resultDiv.classList.remove('hidden');
}

function showError(message) {
    if (resultDiv) {
        resultDiv.innerHTML = `
            <div class="error-message">
                <p>${message}</p>
                <button onclick="window.location.reload()" class="api-button">Try Again</button>
            </div>
        `;
    }
    hideLoading();
}


async function showJsonData() {
    showLoading();
    try {
        const response = await fetch(`${CAT_API_BASE}/breeds`, {
            headers: API_HEADERS
        });
        const data = await handleResponse(response);
        
        // Format the JSON with indentation for better readability
        const formattedJson = JSON.stringify(data, null, 2);
        
        // Display the JSON in a pre-formatted block
        resultDiv.innerHTML = `
            <div class="json-container">
                <pre><code>${formattedJson}</code></pre>
                <button onclick="copyToClipboard()" class="api-button" style="margin-top: 1rem;">
                    📋 Copy JSON to Clipboard
                </button>
            </div>
        `;
    } catch (error) {
        console.error('Error fetching JSON data:', error);
        showError('Failed to fetch JSON data. Please try again.');
    } finally {
        hideLoading();
    }
}

// Helper function to copy JSON to clipboard
function copyToClipboard() {
    const pre = document.querySelector('pre');
    if (pre) {
        navigator.clipboard.writeText(pre.textContent)
            .then(() => {
                const button = document.querySelector('button[onclick="copyToClipboard()"]');
                if (button) {
                    const originalText = button.textContent;
                    button.textContent = '✅ Copied!';
                    setTimeout(() => {
                        button.textContent = originalText;
                    }, 2000);
                }
            })
            .catch(err => {
                console.error('Failed to copy text: ', err);
            });
    }
}
// Make compareRandomBreeds available globally
window.compareRandomBreeds = compareRandomBreeds;

// ====================
// FAVORITES FUNCTIONALITY
// ====================

// Initialize favorites array from localStorage or create empty array
let favorites = JSON.parse(localStorage.getItem('catFavorites')) || [];

// Function to save favorites to localStorage
function saveFavorites() {
    localStorage.setItem('catFavorites', JSON.stringify(favorites));
}

// Function to add a cat to favorites
function addToFavorites(catData) {
    if (!favorites.some(cat => cat.id === catData.id)) {
        favorites.push(catData);
        saveFavorites();
        return true;
    }
    return false;
}

// Function to remove a cat from favorites
function removeFromFavorites(catId) {
    const initialLength = favorites.length;
    favorites = favorites.filter(cat => cat.id !== catId);
    if (favorites.length !== initialLength) {
        saveFavorites();
        return true;
    }
    return false;
}

// Function to check if a cat is in favorites
function isInFavorites(catId) {
    return favorites.some(cat => cat.id === catId);
}

// Render favorites in the modal
function renderFavorites() {
    const favoritesList = document.getElementById('favoritesList');
    if (!favoritesList) return;

    if (favorites.length === 0) {
        favoritesList.innerHTML = `
            <div class="favorites-empty">
                <span class="emoji">😺</span>
                <p>No favorite cats yet!</p>
                <p>Click the ❤️ button to add some.</p>
            </div>
        `;
        return;
    }

    favoritesList.innerHTML = favorites.map(cat => `
        <div class="favorite-item" data-id="${cat.id}">
            <img src="${cat.imageUrl}" 
                 alt="${cat.name || 'Cat image'}" 
                 onerror="this.src='https://via.placeholder.com/300x200?text=Image+Not+Available'"
                 loading="lazy">
            <button class="remove-favorite" 
                    onclick="event.stopPropagation(); removeFavorite('${cat.id}')" 
                    aria-label="Remove from favorites">
                ×
            </button>
            ${cat.name ? `
                <div class="favorite-info">
                    <h3>${cat.name}</h3>
                </div>
            ` : ''}
        </div>
    `).join('');

    // Add click handler to open image in full view
    document.querySelectorAll('.favorite-item').forEach(item => {
        item.addEventListener('click', (e) => {
            // Don't trigger if clicking the remove button
            if (!e.target.closest('.remove-favorite')) {
                const img = item.querySelector('img');
                if (img) {
                    window.open(img.src, '_blank');
                }
            }
        });
    });
}

// Function to toggle favorite status
function toggleFavorite(catData) {
    const isFavorited = isInFavorites(catData.id);
    let success = false;
    
    if (isFavorited) {
        success = removeFromFavorites(catData.id);
    } else {
        success = addToFavorites(catData);
    }

    if (success) {
        renderFavorites();
        return !isFavorited; // Return new favorite status
    }
    return isFavorited;
}

// Remove a favorite and update the UI
function removeFavorite(catId) {
    const wasRemoved = removeFromFavorites(catId);
    if (wasRemoved) {
        const favoriteItem = document.querySelector(`.favorite-item[data-id="${catId}"]`);
        if (favoriteItem) {
            // Add fade out animation
            favoriteItem.style.opacity = '0';
            favoriteItem.style.transform = 'translateY(10px)';
            favoriteItem.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            
            // Remove from DOM after animation
            setTimeout(() => {
                favoriteItem.remove();
                
                // Check if there are no more favorites
                const favoritesList = document.getElementById('favoritesList');
                if (favoritesList && favoritesList.children.length === 0) {
                    renderFavorites(); // Show empty state
                }
            }, 300);
        }
        
        // Update any favorite buttons on the page
        document.querySelectorAll('.favorite-btn').forEach(btn => {
            if (btn.dataset.catId === catId) {
                btn.textContent = '❤️ Add to Favorites';
                btn.classList.remove('saved');
            }
        });
    }
}

// Make removeFavorite available globally
window.removeFavorite = removeFavorite;

// Add favorite button to cat display
function addFavoriteButton(catData) {
    const isFavorited = isInFavorites(catData.id);
    return `
        <button class="favorite-btn ${isFavorited ? 'saved' : ''}" 
                data-cat-id="${catData.id}"
                onclick="handleFavoriteClick(event, ${JSON.stringify(catData).replace(/"/g, '&quot;')})">
            ${isFavorited ? '❤️ Saved to Favorites' : '❤️ Add to Favorites'}
        </button>
    `;
}

// Handle favorite button click
window.handleFavoriteClick = function(event, catData) {
    const newFavoriteStatus = toggleFavorite(catData);
    const button = event.target.closest('.favorite-btn');
    if (button) {
        button.textContent = newFavoriteStatus ? '❤️ Saved to Favorites' : '❤️ Add to Favorites';
        button.classList.toggle('saved', newFavoriteStatus);
    }
};

// Initialize favorites modal with smooth animations
function initFavoritesModal() {
    const modal = document.getElementById('favoritesModal');
    const btn = document.getElementById('viewFavoritesBtn');
    const closeBtn = modal ? modal.querySelector('.close') : null;

    if (!modal || !btn || !closeBtn) return;

    // Show modal with animation
    const showModal = () => {
        if (modal) {
            modal.style.display = 'block';
            // Force reflow to enable the transition
            void modal.offsetWidth;
            modal.classList.add('show');
            renderFavorites();
            // Prevent body scroll when modal is open
            document.body.style.overflow = 'hidden';
        }
    };

    // Hide modal with animation
    const hideModal = () => {
        if (modal) {
            modal.classList.remove('show');
            // Allow body scroll after animation completes
            setTimeout(() => {
                if (modal && !modal.classList.contains('show')) {
                    modal.style.display = 'none';
                    document.body.style.overflow = '';
                }
            }, 300); // Match this with the CSS transition duration
        }
    };

    // Toggle modal visibility
    btn.onclick = showModal;
    closeBtn.onclick = hideModal;

    // Close when clicking outside the modal
    window.onclick = (event) => {
        if (event.target === modal) {
            hideModal();
        }
    };

    // Close with Escape key
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && modal.style.display === 'block') {
            hideModal();
        }
    });
}

// Update displayCatImage function to include favorite button
const originalDisplayCatImage = window.displayCatImage || displayCatImage;
window.displayCatImage = function(imageUrl, catData = {}) {
    // If catData is not provided, try to get it from the arguments
    if (typeof imageUrl === 'object' && imageUrl !== null) {
        catData = imageUrl;
        imageUrl = catData.imageUrl;
    }
    
    // Ensure we have an ID for the cat
    const catId = catData.id || imageUrl;
    const favoriteButton = addFavoriteButton({ id: catId, ...catData, imageUrl });
    
    resultDiv.innerHTML = `
        <div class="cat-image-container">
            <h2>${catData.name || 'Random Cat'}</h2>
            <img src="${imageUrl}" alt="Random cat" class="cat-image" 
                 onerror="this.src='https://via.placeholder.com/600x400?text=Image+Not+Available'">
            ${favoriteButton}
        </div>
    `;
};

// Update getRandomCat to pass cat data
const originalGetRandomCat = window.getRandomCat || getRandomCat;
window.getRandomCat = async function() {
    showLoading();
    try {
        const response = await fetch(`${CAT_API_BASE}/images/search`, {
            headers: API_HEADERS
        });
        const data = await handleResponse(response);
        displayCatImage({
            id: data[0].id,
            name: data[0].breeds?.[0]?.name,
            imageUrl: data[0].url
        });
    } catch (error) {
        showError('Failed to fetch random cat. Please try again.');
    } finally {
        hideLoading();
    }
};

// Initialize the favorites modal when the page loads
document.addEventListener('DOMContentLoaded', function() {
    // Your existing DOMContentLoaded code here...
    
    // Add this at the end of the existing DOMContentLoaded function
    initFavoritesModal();
    renderFavorites();
});

/*
STUDENT INSTRUCTIONS:

1. START HERE: Complete TODO 1 (getRandomCat) first
   - This is the easiest function to get you started
   - Use The Cat API documentation: https://thecatapi.com/

2. TESTING: After each TODO, test your function by clicking the buttons

3. DEBUGGING TIPS:
   - Open browser Developer Tools (F12)
   - Check the Console tab for error messages
   - Use console.log() to see what data you're getting from the API

4. API ENDPOINTS TO USE:
   - Random cat image: https://api.thecatapi.com/v1/images/search
   - All breeds: https://api.thecatapi.com/v1/breeds
   - Specific breed: https://api.thecatapi.com/v1/images/search?breed_ids={breed-id}

5. IMPORTANT: The Cat API returns arrays, not objects with status!
   - Random image returns: [{url: "...", id: "...", breeds: [...]}]
   - Breeds list returns: [{id: "abys", name: "Abyssinian", ...}, ...]

6. SUCCESS CRITERIA:
   - All 5 buttons work correctly
   - Loading states show while fetching
   - Error handling works when you test with invalid breeds
   - JSON display shows formatted data

7. HAVE FUN! The Cat API is free for basic usage and provides rich breed information,
   making it perfect for learning API integration basics.
*/
