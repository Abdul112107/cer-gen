/**
 * Mobile-Friendly Drag Utility
 * Handles both mouse and touch events for dragging elements
 * Works seamlessly on desktop, tablet, and mobile devices
 */

class MobileDrag {
    constructor(options = {}) {
        this.options = {
            // CSS class to add to draggable elements
            draggableClass: 'draggable',
            // CSS class to add while dragging
            draggingClass: 'dragging',
            // CSS class to add to valid drop zones
            dropZoneClass: 'drop-zone',
            // CSS class to add to drop zones when drag is over them
            dropZoneHoverClass: 'drop-zone-hover',
            // Enable haptic feedback on mobile
            hapticFeedback: true,
            // Drag threshold in pixels before drag starts
            dragThreshold: 5,
            // Enable automatic scrolling when dragging near edges
            autoScroll: true,
            // Require drag handle for dragging (useful for mobile)
            requireDragHandle: false,
            // When true, commit final left/top relative to parent on drag end (good for repositioning widgets)
            updatePositionOnEnd: false,
            // Optional: custom function to determine the positioning container (defaults to parentElement)
            getPositionContainer: (el) => el.parentElement,
            // Callbacks
            onDragStart: null,
            onDragMove: null,
            onDragEnd: null,
            onDrop: null,
            ...options
        };

        this.isDragging = false;
        this.dragElement = null;
        this.dragStart = { x: 0, y: 0 };
        this.dragOffset = { x: 0, y: 0 };
        this.hasMoved = false;
        this.dropZones = [];

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.findDropZones();
        console.log('📱 Mobile-friendly drag system initialized');
    }

    setupEventListeners() {
        // Mouse events for desktop
        document.addEventListener('mousedown', this.handleStart.bind(this), { passive: false });
        document.addEventListener('mousemove', this.handleMove.bind(this), { passive: false });
        document.addEventListener('mouseup', this.handleEnd.bind(this));

        // Touch events for mobile
        document.addEventListener('touchstart', this.handleStart.bind(this), { passive: false });
        document.addEventListener('touchmove', this.handleMove.bind(this), { passive: false });
        document.addEventListener('touchend', this.handleEnd.bind(this));
        document.addEventListener('touchcancel', this.handleEnd.bind(this));

        // Prevent context menu on mobile
        document.addEventListener('contextmenu', (e) => {
            if (this.isDragging) {
                e.preventDefault();
            }
        });
    }

    findDropZones() {
        this.dropZones = Array.from(document.querySelectorAll(`.${this.options.dropZoneClass}`));
    }

    getEventCoords(e) {
        if (e.touches && e.touches.length > 0) {
            return { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }
        return { x: e.clientX, y: e.clientY };
    }

    handleStart(e) {
        // Check if drag started from a drag handle or the draggable element itself
        const dragHandle = e.target.closest('.drag-handle');
        const target = e.target.closest(`.${this.options.draggableClass}`);
        
        if (!target) return;
        
        // If drag handles are required and this didn't start from a handle, ignore
        if (this.options.requireDragHandle && !dragHandle) {
            return;
        }

        const coords = this.getEventCoords(e);
        this.dragElement = target;
        this.dragStart = coords;
        this.hasMoved = false;

        // Calculate offset from mouse/touch to element's top-left corner
        const rect = target.getBoundingClientRect();
        this.dragOffset = {
            x: coords.x - rect.left,
            y: coords.y - rect.top
        };

        // Add dragging class
        target.classList.add(this.options.draggingClass);
        if (dragHandle) {
            dragHandle.classList.add('drag-handle-active');
        }

        // Prevent text selection and scrolling
        e.preventDefault();

        // Haptic feedback on mobile
        if (this.options.hapticFeedback && 'vibrate' in navigator) {
            navigator.vibrate(50);
        }

        // Callback
        if (this.options.onDragStart) {
            this.options.onDragStart(target, coords);
        }

        console.log('🎯 Drag started on:', target, dragHandle ? '(from handle)' : '');
    }

    handleMove(e) {
        if (!this.dragElement) return;

        const coords = this.getEventCoords(e);
        const deltaX = coords.x - this.dragStart.x;
        const deltaY = coords.y - this.dragStart.y;

        // Check if we've moved beyond the threshold
        if (!this.hasMoved && (Math.abs(deltaX) > this.options.dragThreshold || Math.abs(deltaY) > this.options.dragThreshold)) {
            this.hasMoved = true;
            this.isDragging = true;
            
            // Prepare element for dragging
            this.prepareDragElement();
        }

        if (this.isDragging) {
            // Update element position
            const newX = coords.x - this.dragOffset.x;
            const newY = coords.y - this.dragOffset.y;

            this.dragElement.style.transform = `translate(${newX}px, ${newY}px)`;

            // Check drop zones
            this.checkDropZones(coords);

            // Auto-scroll if near edges
            if (this.options.autoScroll) {
                this.handleAutoScroll(coords);
            }

            // Prevent scrolling on mobile
            e.preventDefault();

            // Callback
            if (this.options.onDragMove) {
                this.options.onDragMove(this.dragElement, coords);
            }
        }
    }

    handleEnd(e) {
        if (!this.dragElement) return;

        const coords = this.getEventCoords(e);
        const wasDropped = this.handleDrop(coords);

        // Optionally commit the element's position (convert current viewport position to left/top within container)
        if (this.isDragging && this.options.updatePositionOnEnd) {
            try {
                const el = this.dragElement;
                const container = (typeof this.options.getPositionContainer === 'function') 
                    ? this.options.getPositionContainer(el)
                    : el.parentElement;
                if (container) {
                    const elRect = el.getBoundingClientRect();
                    const containerRect = container.getBoundingClientRect();
                    const newLeft = elRect.left - containerRect.left;
                    const newTop = elRect.top - containerRect.top;
                    // We'll set these after cleanup so they apply to the original positioning context
                    el._pendingFinalPosition = { left: newLeft, top: newTop };
                }
            } catch (err) {
                console.warn('Could not compute final position on drag end:', err);
            }
        }

        // Clean up classes
        this.dragElement.classList.remove(this.options.draggingClass);
        
        // Remove drag handle active state
        const dragHandle = this.dragElement.querySelector('.drag-handle');
        if (dragHandle) {
            dragHandle.classList.remove('drag-handle-active');
        }
        
        if (this.isDragging) {
            this.cleanupDragElement();
            // Apply final left/top if requested
            if (this.options.updatePositionOnEnd && this.dragElement._pendingFinalPosition) {
                const { left, top } = this.dragElement._pendingFinalPosition;
                this.dragElement.style.left = `${Math.round(left)}px`;
                this.dragElement.style.top = `${Math.round(top)}px`;
                delete this.dragElement._pendingFinalPosition;
            }
        }

        // Clear drop zone hover states
        this.dropZones.forEach(zone => {
            zone.classList.remove(this.options.dropZoneHoverClass);
        });

        // Haptic feedback on drop
        if (wasDropped && this.options.hapticFeedback && 'vibrate' in navigator) {
            navigator.vibrate(100);
        }

        // Callback (after final position is applied)
        if (this.options.onDragEnd) {
            this.options.onDragEnd(this.dragElement, coords, wasDropped);
        }

        // Reset state
        this.isDragging = false;
        this.dragElement = null;
        this.hasMoved = false;

        console.log('🏁 Drag ended');
    }

    prepareDragElement() {
        const element = this.dragElement;
        
        // Store original styles
        element._originalStyles = {
            position: getComputedStyle(element).position,
            zIndex: getComputedStyle(element).zIndex,
            transform: getComputedStyle(element).transform,
            transition: getComputedStyle(element).transition
        };

        // Apply dragging styles
        element.style.position = 'fixed';
        element.style.zIndex = '10000';
        element.style.pointerEvents = 'none'; // Prevent interference with drop zones
        element.style.transition = 'none'; // Disable transitions during drag
        element.style.transform = 'translate(0, 0)'; // Reset transform
    }

    cleanupDragElement() {
        const element = this.dragElement;
        if (!element._originalStyles) return;

        // Restore original styles
        element.style.position = element._originalStyles.position;
        element.style.zIndex = element._originalStyles.zIndex;
        element.style.transform = element._originalStyles.transform;
        element.style.transition = element._originalStyles.transition;
        element.style.pointerEvents = '';

        // Clean up stored styles
        delete element._originalStyles;
    }

    checkDropZones(coords) {
        this.dropZones.forEach(zone => {
            const rect = zone.getBoundingClientRect();
            const isOver = coords.x >= rect.left && 
                          coords.x <= rect.right && 
                          coords.y >= rect.top && 
                          coords.y <= rect.bottom;

            if (isOver) {
                zone.classList.add(this.options.dropZoneHoverClass);
            } else {
                zone.classList.remove(this.options.dropZoneHoverClass);
            }
        });
    }

    handleDrop(coords) {
        const droppedZone = this.dropZones.find(zone => {
            const rect = zone.getBoundingClientRect();
            return coords.x >= rect.left && 
                   coords.x <= rect.right && 
                   coords.y >= rect.top && 
                   coords.y <= rect.bottom;
        });

        if (droppedZone && this.options.onDrop) {
            this.options.onDrop(this.dragElement, droppedZone, coords);
            return true;
        }

        return false;
    }

    handleAutoScroll(coords) {
        const scrollThreshold = 50;
        const scrollSpeed = 10;
        const viewport = {
            left: 0,
            top: 0,
            right: window.innerWidth,
            bottom: window.innerHeight
        };

        let scrollX = 0;
        let scrollY = 0;

        if (coords.x < scrollThreshold) {
            scrollX = -scrollSpeed;
        } else if (coords.x > viewport.right - scrollThreshold) {
            scrollX = scrollSpeed;
        }

        if (coords.y < scrollThreshold) {
            scrollY = -scrollSpeed;
        } else if (coords.y > viewport.bottom - scrollThreshold) {
            scrollY = scrollSpeed;
        }

        if (scrollX !== 0 || scrollY !== 0) {
            window.scrollBy(scrollX, scrollY);
        }
    }

    // Public methods
    addDraggableElement(element, options = {}) {
        element.classList.add(this.options.draggableClass);
        
        // Add touch-action CSS for better mobile support
        element.style.touchAction = 'none';
        element.style.userSelect = 'none';
        element.style.webkitUserSelect = 'none';
        
        // Add drag handle if requested
        if (options.addDragHandle !== false) {
            this.addDragHandle(element, options.dragHandlePosition || 'bottom-right');
        }
    }
    
    // Add drag handle to an element
    addDragHandle(element, position = 'bottom-right') {
        // Check if handle already exists
        if (element.querySelector('.drag-handle')) {
            return;
        }
        
        const handle = document.createElement('div');
        handle.className = 'drag-handle';
        handle.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L12 22M22 12L2 12M19 5L5 19M19 19L5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
        `;
        
        // Position the handle
        handle.style.position = 'absolute';
        handle.dataset.position = position;
        
        switch(position) {
            case 'bottom-right':
                handle.style.bottom = '4px';
                handle.style.right = '4px';
                break;
            case 'bottom-left':
                handle.style.bottom = '4px';
                handle.style.left = '4px';
                break;
            case 'bottom-center':
                handle.style.bottom = '4px';
                handle.style.left = '50%';
                handle.style.transform = 'translateX(-50%)';
                break;
            case 'below-center':
                handle.style.bottom = '-14px';
                handle.style.left = '50%';
                handle.style.transform = 'translateX(-50%)';
                break;
            case 'below-right':
                handle.style.bottom = '-14px';
                handle.style.right = '4px';
                break;
            case 'below-left':
                handle.style.bottom = '-14px';
                handle.style.left = '4px';
                break;
            case 'top-right':
                handle.style.top = '4px';
                handle.style.right = '4px';
                break;
            case 'top-left':
                handle.style.top = '4px';
                handle.style.left = '4px';
                break;
            case 'top-center':
                handle.style.top = '4px';
                handle.style.left = '50%';
                handle.style.transform = 'translateX(-50%)';
                break;
            case 'center':
                handle.style.top = '50%';
                handle.style.left = '50%';
                handle.style.transform = 'translate(-50%, -50%)';
                break;
        }
        
        // Make sure parent is positioned and allows overflow (so below handle shows)
        if (getComputedStyle(element).position === 'static') {
            element.style.position = 'relative';
        }
        element.style.overflow = 'visible';
        
        element.appendChild(handle);
        
        // Add touch feedback
        handle.addEventListener('touchstart', (e) => {
            if (this.options.hapticFeedback && 'vibrate' in navigator) {
                navigator.vibrate(25);
            }
        });
        
        console.log('🎯 Drag handle added to element');
    }

    removeDraggableElement(element) {
        element.classList.remove(this.options.draggableClass, this.options.draggingClass);
        element.style.touchAction = '';
        element.style.userSelect = '';
        element.style.webkitUserSelect = '';
    }

    addDropZone(element) {
        element.classList.add(this.options.dropZoneClass);
        this.findDropZones(); // Refresh drop zones
    }

    removeDropZone(element) {
        element.classList.remove(this.options.dropZoneClass, this.options.dropZoneHoverClass);
        this.findDropZones(); // Refresh drop zones
    }

    destroy() {
        document.removeEventListener('mousedown', this.handleStart.bind(this));
        document.removeEventListener('mousemove', this.handleMove.bind(this));
        document.removeEventListener('mouseup', this.handleEnd.bind(this));
        document.removeEventListener('touchstart', this.handleStart.bind(this));
        document.removeEventListener('touchmove', this.handleMove.bind(this));
        document.removeEventListener('touchend', this.handleEnd.bind(this));
        document.removeEventListener('touchcancel', this.handleEnd.bind(this));
        
        console.log('🗑️ Mobile drag system destroyed');
    }
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MobileDrag;
}
