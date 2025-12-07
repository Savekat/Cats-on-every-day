document.addEventListener('DOMContentLoaded', function() {
    // Array of days of the week
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

    // Function to get a random cat image from a cat API
    async function getRandomCatImage() {
        try {
            // Check if we're online
            if (navigator.onLine) {
                // Using The Cat API - free tier allows 1000 requests/day
                const response = await fetch('https://api.thecatapi.com/v1/images/search');
                const data = await response.json();

                if(data && data.length > 0) {
                    return data[0].url;
                }
            }
            // Fallback to a placeholder if API fails or offline
            return `https://placekitten.com/300/300?image=${Math.floor(Math.random() * 100)}`;
        } catch (error) {
            console.error('Error fetching cat image:', error);
            // Return a fallback image if the API fails
            return `https://placekitten.com/300/300?image=${Math.floor(Math.random() * 100)}`;
        }
    }

    // Function to load cat images for each day
    async function loadCatImages() {
        for(const day of days) {
            const catImageElement = document.querySelector(`#${day} .cat-image`);
            const loadingElement = document.querySelector(`#${day} .loading`);

            // Get a random cat image for this day
            const catImageUrl = await getRandomCatImage();

            // Create a new image element to preload the image
            const img = new Image();
            img.src = catImageUrl;

            img.onload = function() {
                // Once loaded, set the source and add the 'loaded' class
                catImageElement.src = catImageUrl;
                catImageElement.classList.add('loaded');

                // Hide the loading text
                loadingElement.style.display = 'none';

                // Try to cache the image in service worker if online
                if ('serviceWorker' in navigator && navigator.onLine) {
                    caches.open('cat-images-v1').then(function(cache) {
                        cache.put(catImageUrl, img);
                    });
                }
            };

            img.onerror = function() {
                // In case of error, use a fallback image
                catImageElement.src = `https://placekitten.com/300/300?image=${Math.floor(Math.random() * 100)}`;
                catImageElement.classList.add('loaded');
                loadingElement.style.display = 'none';
            };
        }
    }

    // Load all cat images when the page loads
    loadCatImages();

    // Handle online/offline status changes
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    function updateOnlineStatus() {
        const statusElement = document.createElement('div');
        statusElement.id = 'online-status';
        statusElement.style.position = 'fixed';
        statusElement.style.bottom = '20px';
        statusElement.style.right = '20px';
        statusElement.style.padding = '10px 15px';
        statusElement.style.borderRadius = '5px';
        statusElement.style.color = 'white';
        statusElement.style.fontSize = '14px';
        statusElement.style.zIndex = '1000';

        if (navigator.onLine) {
            statusElement.textContent = 'Online';
            statusElement.style.backgroundColor = '#10b981'; // green
        } else {
            statusElement.textContent = 'Offline';
            statusElement.style.backgroundColor = '#ef4444'; // red
        }

        // Remove any existing status element
        const existingStatus = document.getElementById('online-status');
        if (existingStatus) {
            existingStatus.remove();
        }

        document.body.appendChild(statusElement);

        // Remove the element after 3 seconds
        setTimeout(() => {
            const statusElement = document.getElementById('online-status');
            if (statusElement) {
                statusElement.remove();
            }
        }, 3000);
    }

    // Initialize online status display
    updateOnlineStatus();
});