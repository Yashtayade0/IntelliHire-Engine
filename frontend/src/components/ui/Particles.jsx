import React, { useEffect, useRef } from 'react';

export const Particles = ({ className }) => {
	const canvasRef = useRef(null);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		let animationFrameId;
		let particles = [];
		const mouse = { x: 0, y: 0, radius: 100 };

		const handleResize = () => {
			canvas.width = window.innerWidth;
			canvas.height = window.innerHeight;
			init();
		};

		const handleMouseMove = (e) => {
			mouse.x = e.x;
			mouse.y = e.y;
		};

		const init = () => {
			particles = [];
			const numberOfParticles = (canvas.width * canvas.height) / 9000;
			for (let i = 0; i < numberOfParticles; i++) {
				const size = Math.random() * 2 + 1;
				const x = Math.random() * (window.innerWidth - size * 4) + size * 2;
				const y = Math.random() * (window.innerHeight - size * 4) + size * 2;
				const directionX = Math.random() * 0.4 - 0.2;
				const directionY = Math.random() * 0.4 - 0.2;
				particles.push({ x, y, vx: directionX, vy: directionY, size, baseX: x, baseY: y, density: Math.random() * 30 + 1 });
			}
		};

		const animate = () => {
			animationFrameId = requestAnimationFrame(animate);
			ctx.clearRect(0, 0, canvas.width, canvas.height);
			for (let i = 0; i < particles.length; i++) {
				const p = particles[i];
				p.x += p.vx;
				p.y += p.vy;
				if (p.x < 0 || p.x > canvas.width) p.vx = -p.vx;
				if (p.y < 0 || p.y > canvas.height) p.vy = -p.vy;
				const dx = mouse.x - p.x;
				const dy = mouse.y - p.y;
				const distance = Math.sqrt(dx * dx + dy * dy);
				if (distance < mouse.radius) {
					const angle = Math.atan2(dy, dx);
					const force = (mouse.radius - distance) / mouse.radius;
					const repelX = Math.cos(angle) * force * 5;
					const repelY = Math.sin(angle) * force * 5;
					p.x -= repelX;
					p.y -= repelY;
				}
				ctx.beginPath();
				ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
				ctx.fillStyle = 'rgba(59, 130, 246, 0.4)';
				ctx.fill();
			}
		};

		handleResize();
		window.addEventListener('resize', handleResize);
		window.addEventListener('mousemove', handleMouseMove);
		animate();

		return () => {
			window.removeEventListener('resize', handleResize);
			window.removeEventListener('mousemove', handleMouseMove);
			cancelAnimationFrame(animationFrameId);
		};
	}, []);

	return <canvas ref={canvasRef} className={`fixed inset-0 z-0 pointer-events-none ${className || ''}`} />;
};
