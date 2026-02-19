document.addEventListener('DOMContentLoaded', () => {

    // === 1. Neural Network Background (Canvas) ===
    const canvas = document.getElementById('neural-network');
    const ctx = canvas.getContext('2d');

    let width, height;
    let particles = [];

    // Config
    const particleCount = 60; // Adjust for density
    const connectionDistance = 150;
    const mouseParams = { x: null, y: null, radius: 200 };

    // Resize
    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
        initParticles();
    }

    window.addEventListener('resize', resize);

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * 1.5;
            this.vy = (Math.random() - 0.5) * 1.5;
            this.size = Math.random() * 2 + 1;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Bounce off edges
            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;

            // Mouse interaction
            if (mouseParams.x != null) {
                let dx = mouseParams.x - this.x;
                let dy = mouseParams.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < mouseParams.radius) {
                    const forceDirectionX = dx / distance;
                    const forceDirectionY = dy / distance;
                    const force = (mouseParams.radius - distance) / mouseParams.radius;
                    // Gently push away
                    const directionX = forceDirectionX * force * this.size;
                    const directionY = forceDirectionY * force * this.size;
                    this.x -= directionX;
                    this.y -= directionY;
                }
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = '#00f3ff';
            ctx.fill();
        }
    }

    function initParticles() {
        particles = [];
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();

            // Draw connections
            for (let j = i; j < particles.length; j++) {
                let dx = particles[i].x - particles[j].x;
                let dy = particles[i].y - particles[j].y;
                let distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < connectionDistance) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(0, 243, 255, ${1 - distance / connectionDistance})`;
                    ctx.lineWidth = 1;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animate);
    }

    // Mouse tracking
    window.addEventListener('mousemove', (e) => {
        mouseParams.x = e.x;
        mouseParams.y = e.y;
    });

    window.addEventListener('mouseout', () => {
        mouseParams.x = null;
        mouseParams.y = null;
    });

    // Start
    resize();
    animate();


    // === 2. 3D Tilt Effect for Cards ===
    const cards = document.querySelectorAll('.tilt-card');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // Calculate center
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            // Get rotation values (max 15deg)
            const rotateX = ((y - centerY) / centerY) * -10;
            const rotateY = ((x - centerX) / centerX) * 10;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
        });
    });

    // === 3. Glitch Text Reveal (Hero Name) ===
    const glitchElement = document.querySelector('.glitch-text');
    if (glitchElement) {
        const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        let interval = null;

        glitchElement.onmouseover = event => {
            let iteration = 0;

            clearInterval(interval);

            interval = setInterval(() => {
                event.target.innerText = event.target.innerText
                    .split("")
                    .map((letter, index) => {
                        if (index < iteration) {
                            return event.target.dataset.text[index];
                        }
                        return letters[Math.floor(Math.random() * 26)]
                    })
                    .join("");

                if (iteration >= event.target.dataset.text.length) {
                    clearInterval(interval);
                }

                iteration += 1 / 3;
            }, 30);
        }
    }

    // === 4. Nav Active State Logic ===
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-links a');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= (sectionTop - sectionHeight / 3)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(a => {
            a.classList.remove('active');
            if (a.getAttribute('href').includes(current)) {
                a.classList.add('active');
            }
        });
    });

    // === 5. Realistic 3D Earth Globe (Three.js) ===
    const earthContainer = document.getElementById('earth-container');
    if (earthContainer) {
        console.log("Initializing 3D Earth...");
        try {
            if (typeof THREE === 'undefined') {
                throw new Error("Three.js not loaded.");
            }

            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(75, earthContainer.clientWidth / earthContainer.clientHeight, 0.1, 1000);
            const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

            renderer.setSize(earthContainer.clientWidth, earthContainer.clientHeight);
            renderer.setPixelRatio(window.devicePixelRatio);
            earthContainer.appendChild(renderer.domElement);

            // --- EARTH SPHERE ---
            const geometry = new THREE.SphereGeometry(5, 50, 50);

            // Texture Loader (Continents)
            const textureLoader = new THREE.TextureLoader();
            const earthTexture = textureLoader.load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg');

            // Custom Shader for Atmosphere/Glow effect
            const vertexShader = `
                varying vec3 vNormal;
                void main() {
                    vNormal = normalize(normalMatrix * normal);
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `;

            const fragmentShader = `
                varying vec3 vNormal;
                void main() {
                    vec3 normal = normalize(vNormal);
                    float intensity = pow(0.7 - dot(normal, vec3(0, 0, 1.0)), 4.0);
                    gl_FragColor = vec4(0.0, 0.6, 1.0, 1.0) * intensity * 2.0;
                }
            `;

            // Base Earth (Solid Blue with Texture)
            const earthMaterial = new THREE.MeshPhongMaterial({
                map: earthTexture,
                color: 0xaaaaaa, // Tint
                emissive: 0x001030,
                emissiveIntensity: 0.8,
                specular: 0x333333,
                shininess: 15,
                transparent: true,
                opacity: 0.95
            });
            const earth = new THREE.Mesh(geometry, earthMaterial);
            scene.add(earth);

            // Atmosphere Glow
            const atmosphereMaterial = new THREE.ShaderMaterial({
                vertexShader: vertexShader,
                fragmentShader: fragmentShader,
                blending: THREE.AdditiveBlending,
                side: THREE.BackSide,
                transparent: true
            });

            const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(6.2, 50, 50), atmosphereMaterial);
            scene.add(atmosphere);

            // --- NETWORK LINES (ARCS) ---
            const curveMaterial = new THREE.LineBasicMaterial({ color: 0x00f3ff, transparent: true, opacity: 0.5 });
            const sphereRadius = 5;
            const starCount = 500;

            // Helper: Get random point on sphere
            function getRandomPointOnSphere(radius) {
                const u = Math.random();
                const v = Math.random();
                const theta = 2 * Math.PI * u;
                const phi = Math.acos(2 * v - 1);

                return new THREE.Vector3(
                    radius * Math.sin(phi) * Math.cos(theta),
                    radius * Math.sin(phi) * Math.sin(theta),
                    radius * Math.cos(phi)
                );
            }

            for (let i = 0; i < 40; i++) {
                const start = getRandomPointOnSphere(sphereRadius);
                const end = getRandomPointOnSphere(sphereRadius);
                const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(sphereRadius * 1.5);

                const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
                const points = curve.getPoints(50);
                const geometry = new THREE.BufferGeometry().setFromPoints(points);
                const curveObject = new THREE.Line(geometry, curveMaterial);
                scene.add(curveObject);
            }

            // --- PARTICLES / STARS ---
            const particlesGeometry = new THREE.BufferGeometry();
            const posArray = new Float32Array(starCount * 3);

            for (let i = 0; i < starCount * 3; i++) {
                posArray[i] = (Math.random() - 0.5) * 25; // Wider starfield
            }

            particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
            const particlesMaterial = new THREE.PointsMaterial({
                size: 0.08,
                color: 0xffffff,
                transparent: true,
                opacity: 0.6
            });
            const starField = new THREE.Points(particlesGeometry, particlesMaterial);
            scene.add(starField);

            // --- LIGHTING ---
            const ambientLight = new THREE.AmbientLight(0x404040);
            scene.add(ambientLight);

            const pointLight = new THREE.PointLight(0xffffff, 1.2);
            pointLight.position.set(20, 20, 20);
            scene.add(pointLight);

            camera.position.z = 14;

            // Auto Rotation & Scroll Effect
            let scrollY = 0;
            window.addEventListener('scroll', () => {
                scrollY = window.scrollY;
            });

            // OrbitControls Check
            let controls;
            if (typeof THREE.OrbitControls !== 'undefined') {
                controls = new THREE.OrbitControls(camera, renderer.domElement);
                controls.enableDamping = true;
                controls.dampingFactor = 0.05;
                controls.enableZoom = false;
                controls.autoRotate = false; // Disable camera orbit, we rotate earth manually
            } else {
                console.warn("OrbitControls not loaded.");
            }

            function animateGlobe() {
                requestAnimationFrame(animateGlobe);

                // Continuous Earth Rotation (Spinning)
                earth.rotation.y += 0.002;
                atmosphere.rotation.y += 0.002;
                starField.rotation.y -= 0.0002;

                if (controls) {
                    controls.update();
                }

                camera.position.y = scrollY * 0.002; // Parallax
                renderer.render(scene, camera);
            }
            animateGlobe();

            // Responsive
            window.addEventListener('resize', () => {
                const width = earthContainer.clientWidth;
                const height = earthContainer.clientHeight;
                renderer.setSize(width, height);
                camera.aspect = width / height;
                camera.updateProjectionMatrix();
            });

        } catch (e) {
            console.error("3D Earth Error:", e);
            earthContainer.innerHTML = '<div style="color:red; border:1px solid red; padding:10px;">3D ERROR: ' + e.message + '</div>';
        }
    }

});

// === 6. Interactive CLI Terminal ===
const terminalInput = document.getElementById('terminal-input');
const terminalOutput = document.getElementById('terminal-output');
const terminalWindow = document.getElementById('terminal-window');

if (terminalInput) {
    const commands = {
        help: "Available commands: <span class='highlight'>about, skills, projects, contact, clear, date, whoami</span>",
        about: "System Identity: SSD. Security Analyst. Passionate about Red Teaming & Digital Defense.",
        skills: "Loaded Modules: Python, Linux, Bash, Metasploit, Wireshark, Web Security.",
        projects: "Accessing Operational Log...<br>1. Confidential Op [REDACTED]<br>2. Project_Stealth [In Development]",
        contact: "Secure comms available at: <a href='mailto:contact@sanskar.sec' style='color:var(--primary)'>contact@sanskar.sec</a>",
        whoami: "root@kali:~/portfolio (You are the visitor with Admin privileges)",
        date: new Date().toString(),
        clear: "clear"
    };

    terminalInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
            const input = this.value.trim().toLowerCase();

            // create old input line
            const oldLine = document.createElement('div');
            oldLine.innerHTML = `<span class="prompt">ssd@system:~$</span> <span class="cmd">${this.value}</span>`;
            terminalOutput.appendChild(oldLine);

            // process command
            if (input === 'clear') {
                terminalOutput.innerHTML = '';
                // re-add welcome message if cleared? or just leave empty. Let's leave empty like real terminal.
                // But maybe user wants to see help again.
                // Let's just clear.
            } else if (commands[input]) {
                const response = document.createElement('div');
                response.className = 'output-text command-output';
                response.innerHTML = commands[input];
                terminalOutput.appendChild(response);
            } else if (input !== "") {
                const error = document.createElement('div');
                error.className = 'output-text res-error command-output';
                error.innerHTML = `Bash: command not found: ${input}. Type 'help' for list.`;
                terminalOutput.appendChild(error);
            }

            // Scroll to bottom
            terminalWindow.scrollTop = terminalWindow.scrollHeight;

            // Clear input
            this.value = '';
        }
    });

    // Focus input on clicking anywhere in terminal
    terminalWindow.addEventListener('click', () => {
        terminalInput.focus();
    });
}

