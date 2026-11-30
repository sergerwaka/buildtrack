# Image manifest for BuildTrack landing page

Drop your own pictures into this folder using these exact file names.
The site references them directly, so no code changes are needed.

## Required / recommended
- `logo.svg` (or `logo.png`) — brand logo, used in navbar, sidebar, footer
- `hero.jpg` — landing hero background (1920×1080 recommended)
- `feature-01.png` … `feature-06.png` — feature section images (800×600)
- `screenshot-dashboard.png`, `screenshot-workers.png`, `screenshot-attendance.png`, `screenshot-tasks.png` — app screenshots (1600×900)
- `testimonial-01.jpg` … `testimonial-03.jpg` — avatar photos (200×200, square)
- `empty-*.svg` — empty-state illustrations (optional)

## Notes
- Missing files gracefully fall back to `placeholder.svg` / CSS gradients, so the site always builds.
- Supported formats: SVG, PNG, JPG, WebP.
- Keep file sizes reasonable (compress images for web).
