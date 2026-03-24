// Utility Functions

/**
 * Handles toggling loader and element visibility
 */
function toggleLoadingState(isLoading, loaderId, elementsToHide = [], elementsToShow = []) {
    const loader = document.getElementById(loaderId);
    
    if (isLoading) {
        if (loader) loader.classList.remove('hidden');
        elementsToHide.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.add('hidden');
        });
    } else {
        if (loader) loader.classList.add('hidden');
        elementsToShow.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.remove('hidden');
        });
    }
}

/**
 * Shows an error message in a specified container
 */
function showError(containerId, message) {
    const errorEl = document.getElementById(containerId);
    if (errorEl) {
        errorEl.textContent = message || "An unexpected error occurred.";
        errorEl.classList.remove('hidden');
        setTimeout(() => {
            errorEl.classList.add('hidden');
        }, 5000);
    }
}

/**
 * Common fetch wrapper with error handling
 */
async function fetchApi(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (e) {
        console.error(`Fetch failed for ${url}:`, e);
        throw e;
    }
}

// ----------------------------------------------------
// 1. Dog Finder Logic
// ----------------------------------------------------
const dogImg = document.getElementById('dog-img');
const dogBreed = document.getElementById('dog-breed');
const btnGetDog = document.getElementById('btn-get-dog');
const btnCopyDog = document.getElementById('btn-copy-dog');

function extractBreedFromUrl(url) {
    // Standard format: https://images.dog.ceo/breeds/hound-english/n02089973_1.jpg
    try {
        const parts = url.split('/');
        const breedPart = parts[4]; // 'hound-english'
        if (!breedPart) return 'Unknown Breed';
        
        // Format to title case, reverse if hyphen exists (e.g. hound-english -> English Hound)
        return breedPart.split('-').reverse().map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    } catch(e) {
        return 'Unknown Breed';
    }
}

async function handleGetDog() {
    try {
        toggleLoadingState(true, 'dog-loader', ['dog-img', 'dog-placeholder']);
        
        const data = await fetchApi('https://dog.ceo/api/breeds/image/random');
        
        if (data.status === 'success') {
            const imageUrl = data.message;
            dogImg.src = imageUrl;
            dogBreed.textContent = extractBreedFromUrl(imageUrl);
            
            // Wait for image to load before showing it
            dogImg.onload = () => {
                toggleLoadingState(false, 'dog-loader', ['dog-placeholder'], ['dog-img']);
            };
        } else {
            throw new Error("API returned failure status");
        }
        
    } catch (error) {
        toggleLoadingState(false, 'dog-loader', [], ['dog-placeholder']);
        showError('dog-error', 'Failed to fetch a dog image.');
    }
}

btnGetDog.addEventListener('click', handleGetDog);

btnCopyDog.addEventListener('click', async () => {
    const url = dogImg.src;
    if (!url || url === window.location.href) return;
    
    try {
        await navigator.clipboard.writeText(url);
        const tooltip = btnCopyDog.querySelector('.tooltip');
        tooltip.classList.add('show');
        setTimeout(() => tooltip.classList.remove('show'), 2000);
    } catch(err) {
        showError('dog-error', 'Could not copy to clipboard.');
    }
});

// ----------------------------------------------------
// 2. Joke Generator Logic
// ----------------------------------------------------
const jokeSetup = document.getElementById('joke-setup');
const jokePunchline = document.getElementById('joke-punchline');
const btnGetJoke = document.getElementById('btn-get-joke');
const btnRevealJoke = document.getElementById('btn-reveal-joke');

let currentPunchline = "";

async function handleGetJoke() {
    try {
        // Reset state
        jokeSetup.textContent = "Loading next joke...";
        jokePunchline.classList.add('hidden');
        btnGetJoke.classList.add('hidden');
        btnRevealJoke.classList.add('hidden');
        
        toggleLoadingState(true, 'joke-loader');
        
        const data = await fetchApi('https://official-joke-api.appspot.com/random_joke');
        
        jokeSetup.textContent = data.setup;
        currentPunchline = data.punchline;
        jokePunchline.textContent = currentPunchline;
        
        toggleLoadingState(false, 'joke-loader');
        btnRevealJoke.classList.remove('hidden');
        
    } catch (error) {
        toggleLoadingState(false, 'joke-loader');
        jokeSetup.textContent = "Oops! The comedian is taking a break.";
        btnGetJoke.classList.remove('hidden');
        showError('joke-error', 'Failed to fetch a joke.');
    }
}

btnGetJoke.addEventListener('click', handleGetJoke);

btnRevealJoke.addEventListener('click', () => {
    jokePunchline.classList.remove('hidden');
    btnRevealJoke.classList.add('hidden');
    setTimeout(() => {
        btnGetJoke.classList.remove('hidden');
        btnGetJoke.querySelector('span').textContent = 'Next Joke';
    }, 500);
});

// ----------------------------------------------------
// 3. Random User Logic
// ----------------------------------------------------
const userAvatar = document.getElementById('user-avatar');
const userName = document.getElementById('user-name');
const userEmail = document.getElementById('user-email');
const userCountry = document.getElementById('user-country');
const userAge = document.getElementById('user-age');
const userPhone = document.getElementById('user-phone');
const btnGetUser = document.getElementById('btn-get-user');

async function handleGetUser() {
    try {
        toggleLoadingState(true, 'user-loader', ['user-avatar', 'user-placeholder']);
        
        const data = await fetchApi('https://randomuser.me/api/');
        const user = data.results[0];
        
        userAvatar.src = user.picture.large;
        userName.textContent = `${user.name.first} ${user.name.last}`;
        userEmail.textContent = user.email;
        userCountry.textContent = user.location.country;
        userAge.textContent = `${user.dob.age} years`;
        userPhone.textContent = user.phone;
        
        userAvatar.onload = () => {
            toggleLoadingState(false, 'user-loader', ['user-placeholder'], ['user-avatar']);
        }
    } catch (error) {
        toggleLoadingState(false, 'user-loader', [], ['user-placeholder']);
        userName.textContent = 'Could not load user';
        showError('user-error', 'Failed to fetch user data.');
    }
}

btnGetUser.addEventListener('click', handleGetUser);

// ----------------------------------------------------
// 4. Random Post Logic
// ----------------------------------------------------
const postTitle = document.getElementById('post-title');
const postBody = document.getElementById('post-body');
const postIdBadge = document.getElementById('post-id-badge');
const btnGetPost = document.getElementById('btn-get-post');

async function handleGetPost() {
    try {
        toggleLoadingState(true, 'post-loader');
        postTitle.style.opacity = '0.5';
        postBody.style.opacity = '0.5';
        
        // Fetch a random English post from DummyJSON
        const data = await fetchApi(`https://dummyjson.com/posts/random`);
        
        postTitle.textContent = data.title;
        postBody.textContent = data.body;
        postIdBadge.textContent = `ID: ${data.id}`;
        
        postTitle.style.opacity = '1';
        postBody.style.opacity = '1';
        toggleLoadingState(false, 'post-loader');
        
    } catch (error) {
        toggleLoadingState(false, 'post-loader');
        postTitle.style.opacity = '1';
        postBody.style.opacity = '1';
        showError('post-error', 'Failed to fetch a post.');
    }
}

btnGetPost.addEventListener('click', handleGetPost);

// Initialize with some data (optional, but makes it look nice initially)
window.addEventListener('DOMContentLoaded', () => {
    // Optionally fetch immediately on load:
    handleGetDog();
    // handleGetJoke(); // Let user click for joke
    handleGetUser();
    // handleGetPost();
});
