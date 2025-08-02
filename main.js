/**
 * Main Application Entry Point
 * Initializes the Haka Player when the DOM is ready
 */

class HakaApp {
    constructor() {
        this.player = null;
        this.init();
    }

    /**
     * Initialize the application
     */
    init() {
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.start());
        } else {
            this.start();
        }
    }

    /**
     * Start the application
     */
    start() {
        try {
            // Validate that required data is available
            if (typeof HAKA_LYRICS === 'undefined') {
                throw new Error('HAKA_LYRICS data not found. Make sure lyrics-data.js is loaded.');
            }

            if (typeof AUDIO_CONFIG === 'undefined') {
                throw new Error('AUDIO_CONFIG not found. Make sure lyrics-data.js is loaded.');
            }

            if (typeof HakaPlayer === 'undefined') {
                throw new Error('HakaPlayer class not found. Make sure haka-player.js is loaded.');
            }

            // Initialize the player
            this.player = new HakaPlayer(HAKA_LYRICS, AUDIO_CONFIG);
            
            // Setup global error handling
            this.setupErrorHandling();
            
            // Setup development helpers
            this.setupDevHelpers();
            
            console.log('HakaApp: Application started successfully');
            
        } catch (error) {
            console.error('HakaApp: Failed to initialize application:', error);
            this.showInitializationError(error.message);
        }
    }

    /**
     * Setup global error handling
     */
    setupErrorHandling() {
        // Handle unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            console.error('HakaApp: Unhandled promise rejection:', event.reason);
            // Prevent the default behavior (which would log to console)
            event.preventDefault();
        });

        // Handle general errors
        window.addEventListener('error', (event) => {
            console.error('HakaApp: Global error:', event.error);
        });
    }

    /**
     * Setup development helpers (only in dev mode)
     */
    setupDevHelpers() {
        // Only add dev helpers if not in production
        if (this.isDevMode()) {
            // Add player instance to window for development
            window.hakaPlayer = this.player;
            
            // Add keyboard shortcuts info
            console.log(`
HakaApp Development Mode:
- Press SPACE to play/pause
- Press LEFT ARROW to seek back 5 seconds  
- Press RIGHT ARROW to seek forward 5 seconds
- Access player instance via window.hakaPlayer
            `);
        }
    }

    /**
     * Check if we're in development mode
     */
    isDevMode() {
        return location.hostname === 'localhost' || 
               location.hostname === '127.0.0.1' || 
               location.hostname === '';
    }

    /**
     * Show initialization error to user
     */
    showInitializationError(message) {
        const container = document.querySelector('.app-container') || document.body;
        const errorHtml = `
            <div class="error-message" style="margin: 20px; text-align: center;">
                <h2>Failed to Load Haka Player</h2>
                <p>${message}</p>
                <p>Please check the console for more details.</p>
                <button onclick="location.reload()" style="margin-top: 10px;">
                    Retry
                </button>
            </div>
        `;
        
        if (container) {
            container.innerHTML = errorHtml;
        }
    }

    /**
     * Get the player instance
     */
    getPlayer() {
        return this.player;
    }

    /**
     * Cleanup when page unloads
     */
    destroy() {
        if (this.player) {
            this.player.destroy();
        }
    }
}

// Initialize the application
const hakaApp = new HakaApp();

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    hakaApp.destroy();
});

// Export for potential use by other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HakaApp;
}