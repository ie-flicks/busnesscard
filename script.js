document.addEventListener('DOMContentLoaded', () => {
    const card = document.getElementById('business-card');
    const scene = document.getElementById('scene-container');
    
    // State variables for rotation and momentum
    let isDragging = false;
    let startX = 0, startY = 0;
    
    // We start at an angle slightly offset to show 3D nature
    let currentRotateX = 10;
    let currentRotateY = -15;
    
    let targetRotateX = 10;
    let targetRotateY = -15;
    
    let velocityX = 0;
    let velocityY = 0;
    
    let previousX = 0;
    let previousY = 0;
    
    // Track click vs drag to keep links functional
    let dragDistance = 0;
    
    // Wait for initial animation
    let animationFinished = false;
    card.addEventListener('animationend', () => {
        animationFinished = true;
        // Make sure the CSS transform matches our JS state so it doesn't snap
        card.style.transform = `translateZ(0) rotateX(${currentRotateX}deg) rotateY(${currentRotateY}deg)`;
    });
    
    setTimeout(() => { animationFinished = true; }, 1600);

    // MOUSE EVENTS
    scene.addEventListener('mousedown', handleDragStart);
    window.addEventListener('mousemove', handleDragMove);
    window.addEventListener('mouseup', handleDragEnd);
    
    // TOUCH EVENTS
    scene.addEventListener('touchstart', handleDragStart, { passive: false });
    window.addEventListener('touchmove', handleDragMove, { passive: false });
    window.addEventListener('touchend', handleDragEnd);

    // Prevent link clicks if user is dragging
    const links = document.querySelectorAll('.contact-pill');
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            if (dragDistance > 5) { // If dragged more than 5px, it's a drag, not a click
                e.preventDefault();
            }
        });
    });

    function handleDragStart(e) {
        if (!animationFinished) return;
        isDragging = true;
        dragDistance = 0;
        
        const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
        
        startX = clientX;
        startY = clientY;
        previousX = clientX;
        previousY = clientY;
        
        velocityX = 0;
        velocityY = 0;
        
        // Disable CSS transition during drag for immediate response
        card.style.transition = 'none';
        
        // Show glare when interacting
        document.documentElement.style.setProperty('--glare-opacity', '1');
    }

    function handleDragMove(e) {
        if (!isDragging || !animationFinished) return;
        
        // Prevent scrolling while dragging on touch screens
        if(e.type === 'touchmove') e.preventDefault();
        
        const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
        
        const deltaX = clientX - previousX;
        const deltaY = clientY - previousY;
        
        // Track total movement for click-prevention
        dragDistance += Math.abs(deltaX) + Math.abs(deltaY);
        
        // Calculate velocity (inverted for natural 'grab and spin' feel)
        velocityX = -deltaY * 0.5;
        velocityY = deltaX * 0.5;
        
        targetRotateX += velocityX;
        targetRotateY += velocityY;
        
        previousX = clientX;
        previousY = clientY;
        
        updateGlare(clientX, clientY);
    }

    function handleDragEnd() {
        if (!isDragging) return;
        isDragging = false;
        
        // Snap the card to the nearest 180 degrees if you want it to settle on front or back
        // Or leave it free spinning (we leave it free spinning but slowing down here)
        
        document.documentElement.style.setProperty('--glare-opacity', '0');
    }

    function updateGlare(x, y) {
        const rect = scene.getBoundingClientRect();
        // Calculate relative position within scene (0 to 100%)
        const relX = ((x - rect.left) / rect.width) * 100;
        const relY = ((y - rect.top) / rect.height) * 100;
        
        card.style.setProperty('--glare-x', `${relX}%`);
        card.style.setProperty('--glare-y', `${relY}%`);
    }

    // Main animation loop for smooth interpolation and inertia
    function animate() {
        if (!animationFinished) {
            requestAnimationFrame(animate);
            return;
        }

        if (!isDragging) {
            // Apply friction (inertia)
            velocityX *= 0.92;
            velocityY *= 0.92;
            
            targetRotateX += velocityX;
            targetRotateY += velocityY;
            
            // Gently pull the card towards 0 or 180deg (front or back facing)
            // It makes the card "usable" by settling it nicely.
            const absVel = Math.abs(velocityX) + Math.abs(velocityY);
            
            if (absVel < 0.5) {
                // Find nearest face (multiples of 180 on Y, multiples of 360 on X)
                // We keep X relatively flat so it doesn't get stuck upside down
                let nearestFaceY = Math.round(targetRotateY / 180) * 180;
                let nearestFaceX = Math.round(targetRotateX / 360) * 360; 
                
                // Allow a slight tilt based on resting position, but mostly flat
                targetRotateY += (nearestFaceY - targetRotateY) * 0.05;
                targetRotateX += (nearestFaceX - targetRotateX) * 0.05;
            }
        }
        
        // Smoothly interpolate current rotation to target rotation
        currentRotateX += (targetRotateX - currentRotateX) * 0.2;
        currentRotateY += (targetRotateY - currentRotateY) * 0.2;
        
        // Apply transform
        card.style.transform = `translateZ(0) rotateX(${currentRotateX}deg) rotateY(${currentRotateY}deg)`;
        
        requestAnimationFrame(animate);
    }
    
    // Start animation loop
    animate();
});
