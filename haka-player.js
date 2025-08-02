/**
 * HakaPlayer Class
 * Handles all the functionality for the Haka lyrics player
 */

class HakaPlayer {
    constructor(lyricsData, config) {
        this.lyricsByLine = lyricsData;
        this.config = config;
        
        // State management
        this.currentIndex = -1;
        this.isUserScrolling = false;
        this.userScrollTimeout = null;
        this.duration = 0;
        this.isInitialized = false;
        this.video = null;
        
        // Initialize the player
        this.init();
    }

    /**
     * Initialize the player
     */
    init() {
        this.initializeElements();
        this.initializeVideo();
        this.initializeWaveSurfer();
        this.setupEventListeners();
        this.createLyricElements();
    }

    /**
     * Initialize DOM elements
     */
    initializeElements() {
        this.elements = {
            lyricsContainer: document.getElementById('lyrics-container'),
            lyricsWrapper: document.getElementById('lyrics-wrapper'),
            playPauseBtn: document.getElementById('playPauseBtn'),
            timeDisplay: document.getElementById('time-display'),
            timeline: document.getElementById('timeline'),
            video: document.getElementById('hakaVideo')
        };
        
        this.lineElements = [];
        
        // Validate that all required elements exist
        const requiredElements = ['lyricsContainer', 'lyricsWrapper', 'playPauseBtn', 'timeDisplay', 'timeline'];
        const missingElements = requiredElements
            .filter(key => !this.elements[key])
            .map(key => key);
            
        if (missingElements.length > 0) {
            throw new Error(`Missing required elements: ${missingElements.join(', ')}`);
        }
    }

    /**
     * Initialize video element
     */
    initializeVideo() {
        this.video = this.elements.video;
        if (this.video) {
            this.video.addEventListener('loadedmetadata', () => {
                console.log('HakaPlayer: Video loaded successfully');
            });
            
            this.video.addEventListener('error', (err) => {
                console.warn('Video load error (non-critical):', err);
            });
        }
    }

    /**
     * Initialize WaveSurfer audio player
     */
    initializeWaveSurfer() {
        this.wavesurfer = WaveSurfer.create({
            container: '#waveform',
            url: this.config.audioPath,
        });

        // WaveSurfer event handlers
        this.wavesurfer.on('ready', () => {
            this.duration = this.wavesurfer.getDuration();
            this.updateTimeDisplay(0);
            this.isInitialized = true;
            console.log('HakaPlayer: Audio loaded successfully');
        });

        this.wavesurfer.on('error', (err) => {
            console.error('WaveSurfer error:', err);
            this.showError('Error loading audio file. Please check if the audio file exists.');
        });

        this.setupWaveSurferEvents();
    }

    /**
     * Setup WaveSurfer-specific event listeners
     */
    setupWaveSurferEvents() {
        this.wavesurfer.on('play', () => {
            this.elements.playPauseBtn.textContent = 'Pause';
            this.playVideo();
        });

        this.wavesurfer.on('pause', () => {
            this.elements.playPauseBtn.textContent = 'Play';
            this.pauseVideo();
        });

        this.wavesurfer.on('finish', () => {
            this.resetPlayer();
            this.pauseVideo();
        });

        this.wavesurfer.on('audioprocess', (currentTime) => {
            this.updateTimeDisplay(currentTime);
            this.updateTimeline(currentTime);
            this.updateLyrics(currentTime);
            this.syncVideo(currentTime);
        });
    }

    /**
     * Setup all event listeners
     */
    setupEventListeners() {
        // Timeline scrubbing
        this.elements.timeline.addEventListener('input', () => {
            if (this.isInitialized) {
                this.wavesurfer.seekTo(this.elements.timeline.value);
            }
        });

        // User scrolling detection
        this.elements.lyricsContainer.addEventListener('scroll', () => {
            this.handleUserScroll();
        });

        // Play/Pause button
        this.elements.playPauseBtn.addEventListener('click', () => {
            if (this.isInitialized) {
                this.wavesurfer.playPause();
            }
        });

        // Keyboard shortcuts - bind this context
        this.boundKeyboardHandler = (e) => this.handleKeyboardShortcuts(e);
        document.addEventListener('keydown', this.boundKeyboardHandler);
    }

    /**
     * Sync video playback with audio
     */
    syncVideo(currentTime) {
        if (!this.video) return;
        
        const videoCurrentTime = this.video.currentTime;
        const timeDiff = Math.abs(currentTime - videoCurrentTime);
        
        // If video is out of sync by more than 0.5 seconds, resync
        if (timeDiff > 0.5) {
            this.video.currentTime = currentTime;
        }
    }

    /**
     * Play video
     */
    playVideo() {
        if (this.video && this.video.paused) {
            this.video.play().catch(err => {
                console.warn('Video play failed (non-critical):', err);
            });
        }
    }

    /**
     * Pause video
     */
    pauseVideo() {
        if (this.video && !this.video.paused) {
            this.video.pause();
        }
    }



    /**
     * Handle keyboard shortcuts
     */
    handleKeyboardShortcuts(event) {
        if (!this.isInitialized) return;

        switch (event.code) {
            case 'Space':
                event.preventDefault();
                this.wavesurfer.playPause();
                break;
            case 'ArrowLeft':
                event.preventDefault();
                this.seekRelative(-5); // Seek back 5 seconds
                break;
            case 'ArrowRight':
                event.preventDefault();
                this.seekRelative(5); // Seek forward 5 seconds
                break;
            case 'ArrowUp':
                event.preventDefault();
                this.jumpToPreviousLyric();
                break;
            case 'ArrowDown':
                event.preventDefault();
                this.jumpToNextLyric();
                break;
        }
    }

    /**
     * Seek relative to current position
     */
    seekRelative(seconds) {
        const currentTime = this.wavesurfer.getCurrentTime();
        const newTime = Math.max(0, Math.min(this.duration, currentTime + seconds));
        const progress = newTime / this.duration;
        this.wavesurfer.seekTo(progress);
    }

    /**
     * Jump to previous lyric
     */
    jumpToPreviousLyric() {
        if (this.currentIndex > 0) {
            const previousLine = this.lyricsByLine[this.currentIndex - 1];
            this.seekToLine(previousLine);
        }
    }

    /**
     * Jump to next lyric
     */
    jumpToNextLyric() {
        if (this.currentIndex < this.lyricsByLine.length - 1) {
            const nextLine = this.lyricsByLine[this.currentIndex + 1];
            this.seekToLine(nextLine);
        }
    }

    /**
     * Handle user scrolling
     */
    handleUserScroll() {
        this.isUserScrolling = true;
        clearTimeout(this.userScrollTimeout);
        this.userScrollTimeout = setTimeout(() => {
            this.isUserScrolling = false;
        }, this.config.scrollTimeout);
    }

    /**
     * Create lyric line elements
     */
    createLyricElements() {
        // Clear loading spinner
        this.elements.lyricsWrapper.innerHTML = '';
        
        this.lyricsByLine.forEach((line, index) => {
            const lineElement = this.createLyricLineElement(line, index);
            this.elements.lyricsWrapper.appendChild(lineElement);
            this.lineElements.push(lineElement);
        });
    }

    /**
     * Create a single lyric line element
     */
    createLyricLineElement(line, index) {
        const lineDiv = document.createElement('div');
        lineDiv.classList.add('lyric-line');
        lineDiv.dataset.index = index;
        lineDiv.setAttribute('data-role', line.role);
        lineDiv.setAttribute('data-start', line.start);
        
        const span = document.createElement('span');
        span.textContent = line.text;
        span.classList.add('lyric-word', line.role);
        
        lineDiv.appendChild(span);
        lineDiv.addEventListener('click', () => this.seekToLine(line));
        
        // Add hover effect for time display
        lineDiv.title = `${this.formatTime(line.start)} - ${line.role}`;
        
        return lineDiv;
    }

    /**
     * Seek to a specific lyric line
     */
    seekToLine(line) {
        if (!this.isInitialized) return;
        
        const progress = line.start / this.duration;
        this.wavesurfer.seekTo(progress);
        
        // Sync video to new position
        if (this.video) {
            this.video.currentTime = line.start;
        }
        
        if (!this.wavesurfer.isPlaying()) {
            this.wavesurfer.play();
        }
    }

    /**
     * Update time display
     */
    updateTimeDisplay(currentTime) {
        const current = this.formatTime(currentTime);
        const total = this.formatTime(this.duration || 0);
        this.elements.timeDisplay.textContent = `${current} / ${total}`;
    }

    /**
     * Format time in MM:SS format
     */
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    /**
     * Update timeline position
     */
    updateTimeline(currentTime) {
        if (this.duration > 0) {
            this.elements.timeline.value = currentTime / this.duration;
        }
    }

    /**
     * Update lyrics highlighting and scrolling
     */
    updateLyrics(currentTime) {
        if (!this.wavesurfer.isPlaying()) return;

        const newIndex = this.findCurrentLyricIndex(currentTime);

        if (newIndex !== -1 && newIndex !== this.currentIndex) {
            this.highlightCurrentLine(newIndex);
            this.autoScrollToActiveLine(newIndex);
            this.currentIndex = newIndex;
            
            // Trigger custom event for external listeners
            this.triggerLyricChangeEvent(newIndex);
        }
    }

    /**
     * Find the current lyric index based on time
     */
    findCurrentLyricIndex(currentTime) {
        return this.lyricsByLine.findIndex((line, index) => {
            const nextLine = this.lyricsByLine[index + 1];
            return currentTime >= line.start && (!nextLine || currentTime < nextLine.start);
        });
    }

    /**
     * Highlight the current lyric line
     */
    highlightCurrentLine(newIndex) {
        this.lineElements.forEach((el, idx) => {
            el.classList.toggle('past', idx < newIndex);
            el.classList.toggle('active', idx === newIndex);
            
            // Add accessibility attributes
            if (idx === newIndex) {
                el.setAttribute('aria-current', 'true');
            } else {
                el.removeAttribute('aria-current');
            }
        });
    }

    /**
     * Auto-scroll to the active line
     */
    autoScrollToActiveLine(newIndex) {
        if (this.isUserScrolling || !this.lineElements[newIndex]) return;

        const activeLine = this.lineElements[newIndex];
        const containerRect = this.elements.lyricsContainer.getBoundingClientRect();
        const activeLineRect = activeLine.getBoundingClientRect();
        
        const desiredScrollTop = activeLine.offsetTop - (containerRect.height / 2) + (activeLineRect.height / 2);
        
        // Smooth scroll to the active line
        this.elements.lyricsContainer.scrollTo({
            top: desiredScrollTop,
            behavior: 'smooth'
        });
    }

    /**
     * Trigger custom event when lyric changes
     */
    triggerLyricChangeEvent(index) {
        const event = new CustomEvent('lyricChange', {
            detail: {
                index: index,
                lyric: this.lyricsByLine[index],
                element: this.lineElements[index]
            }
        });
        document.dispatchEvent(event);
    }

    /**
     * Reset player to initial state
     */
    resetPlayer() {
        this.elements.playPauseBtn.textContent = 'Play';
        this.elements.timeline.value = 0;
        this.lineElements.forEach(el => {
            el.classList.remove('active', 'past');
            el.removeAttribute('aria-current');
        });
        this.currentIndex = -1;
        this.updateTimeDisplay(0);
        
        // Reset video
        if (this.video) {
            this.video.currentTime = 0;
            this.video.pause();
        }
    }

    /**
     * Show error message
     */
    showError(message) {
        this.elements.lyricsWrapper.innerHTML = `
            <div class="error-message">
                <strong>Audio Error</strong><br>
                ${message}
                <br><br>
                <button onclick="location.reload()" style="
                    background: var(--chief-color);
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 5px;
                    cursor: pointer;
                    font-size: 0.9rem;
                ">
                    Retry
                </button>
            </div>
        `;
    }

    /**
     * Get current playback state
     */
    getPlaybackState() {
        return {
            isPlaying: this.wavesurfer?.isPlaying() || false,
            currentTime: this.wavesurfer?.getCurrentTime() || 0,
            duration: this.duration,
            currentIndex: this.currentIndex,
            currentLyric: this.currentIndex >= 0 ? this.lyricsByLine[this.currentIndex] : null,
            isInitialized: this.isInitialized,
            progress: this.duration > 0 ? (this.wavesurfer?.getCurrentTime() || 0) / this.duration : 0
        };
    }

    /**
     * Jump to specific time
     */
    jumpToTime(seconds) {
        if (!this.isInitialized) return;
        
        const progress = Math.max(0, Math.min(1, seconds / this.duration));
        this.wavesurfer.seekTo(progress);
        
        // Sync video
        if (this.video) {
            this.video.currentTime = seconds;
        }
    }

    /**
     * Jump to specific lyric by index
     */
    jumpToLyric(index) {
        if (index >= 0 && index < this.lyricsByLine.length) {
            const line = this.lyricsByLine[index];
            this.seekToLine(line);
        }
    }

    /**
     * Toggle play/pause
     */
    togglePlayPause() {
        if (this.isInitialized) {
            this.wavesurfer.playPause();
        }
    }

    /**
     * Play the audio
     */
    play() {
        if (this.isInitialized && !this.wavesurfer.isPlaying()) {
            this.wavesurfer.play();
        }
    }

    /**
     * Pause the audio
     */
    pause() {
        if (this.isInitialized && this.wavesurfer.isPlaying()) {
            this.wavesurfer.pause();
        }
    }

    /**
     * Stop the audio and reset to beginning
     */
    stop() {
        if (this.isInitialized) {
            this.wavesurfer.pause();
            this.wavesurfer.seekTo(0);
            
            // Reset video
            if (this.video) {
                this.video.currentTime = 0;
                this.video.pause();
            }
        }
    }

    /**
     * Set volume (0-1)
     */
    setVolume(volume) {
        if (this.isInitialized) {
            this.wavesurfer.setVolume(Math.max(0, Math.min(1, volume)));
        }
    }

    /**
     * Get current volume
     */
    getVolume() {
        return this.isInitialized ? this.wavesurfer.getVolume() : 0;
    }

    /**
     * Set playback rate (0.5 - 2.0)
     */
    setPlaybackRate(rate) {
        if (this.isInitialized) {
            this.wavesurfer.setPlaybackRate(Math.max(0.5, Math.min(2.0, rate)));
        }
    }

    /**
     * Get lyrics by role
     */
    getLyricsByRole(role) {
        return this.lyricsByLine.filter(lyric => lyric.role === role);
    }

    /**
     * Search lyrics by text
     */
    searchLyrics(searchTerm) {
        const term = searchTerm.toLowerCase();
        return this.lyricsByLine
            .map((lyric, index) => ({ ...lyric, index }))
            .filter(lyric => lyric.text.toLowerCase().includes(term));
    }

    /**
     * Get statistics about the lyrics
     */
    getLyricsStats() {
        const chiefLines = this.getLyricsByRole('Chief');
        const unisonLines = this.getLyricsByRole('UNISON');
        
        return {
            totalLines: this.lyricsByLine.length,
            chiefLines: chiefLines.length,
            unisonLines: unisonLines.length,
            duration: this.duration,
            averageLineLength: this.lyricsByLine.reduce((sum, lyric) => sum + lyric.text.length, 0) / this.lyricsByLine.length
        };
    }

    /**
     * Export current state as JSON
     */
    exportState() {
        return JSON.stringify({
            currentTime: this.wavesurfer?.getCurrentTime() || 0,
            currentIndex: this.currentIndex,
            isPlaying: this.wavesurfer?.isPlaying() || false,
            volume: this.getVolume(),
            timestamp: new Date().toISOString()
        }, null, 2);
    }

    /**
     * Import and restore state from JSON
     */
    importState(stateJson) {
        try {
            const state = JSON.parse(stateJson);
            
            if (this.isInitialized) {
                this.jumpToTime(state.currentTime);
                this.setVolume(state.volume);
                
                if (state.isPlaying) {
                    this.play();
                }
            }
            
            return true;
        } catch (error) {
            console.error('Failed to import state:', error);
            return false;
        }
    }

    /**
     * Add event listener for player events
     */
    on(eventName, callback) {
        document.addEventListener(eventName, callback);
    }

    /**
     * Remove event listener
     */
    off(eventName, callback) {
        document.removeEventListener(eventName, callback);
    }

    /**
     * Cleanup resources
     */
    destroy() {
        if (this.wavesurfer) {
            this.wavesurfer.destroy();
        }
        
        if (this.video) {
            this.video.pause();
            this.video.currentTime = 0;
        }
        
        clearTimeout(this.userScrollTimeout);
        
        // Remove event listeners
        if (this.boundKeyboardHandler) {
            document.removeEventListener('keydown', this.boundKeyboardHandler);
        }
        
        // Clear references
        this.elements = null;
        this.lineElements = null;
        this.lyricsByLine = null;
        this.config = null;
        this.video = null;
    }
}