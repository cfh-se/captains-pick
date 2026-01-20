# Golf Tournament Captain Picker

A Vue.js application for managing a golf tournament captain's draft with timed selections, countdown timers, and draft replay functionality.

## Features

- **Player Management**: Add players with names, images, handicaps, and tournament rankings
- **Team Configuration**: Set up multiple teams with custom names and captains
- **Draft Settings**: Configure selection time, countdown duration, draft order, and draft type (snake/linear)
- **Draft Interface**: 
  - Real-time countdown timers
  - Draft order visualization
  - Team balance preview
  - Auto-pick on timeout
  - Undo last pick functionality
  - Sound notifications
- **Draft Replay**: Animated replay of all picks
- **Results Export**: Export draft results as JSON

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Preview

```bash
npm run preview
```

## Usage

1. **Setup Phase**: 
   - Add players with their information
   - Configure teams and assign captains
   - Set draft settings

2. **Draft Phase**:
   - Wait for countdown to complete
   - Captains make picks within the time limit
   - Auto-pick occurs if time runs out
   - Use undo to correct mistakes

3. **Results Phase**:
   - View final team rosters
   - Watch draft replay
   - Export results

## Deployment

### GitHub Pages

This project is configured for automatic deployment to GitHub Pages using GitHub Actions.

#### Quick Setup (Using Script)

Run the setup script to initialize git and create the repository:

```bash
./setup-github.sh
```

The script will:
- Initialize git repository
- Create initial commit
- Optionally create GitHub repository (if you have GitHub CLI installed)
- Provide instructions for manual setup if needed

#### Manual Setup

1. **Initialize Git** (if not done already):
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Golf Tournament Captain Picker"
   git branch -M main
   ```

2. **Create GitHub Repository**:
   - Go to [github.com/new](https://github.com/new)
   - Create a new public repository named `captain-picker` (or your preferred name)
   - Don't initialize with README, .gitignore, or license

3. **Push to GitHub**:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/captain-picker.git
   git push -u origin main
   ```

4. **Enable GitHub Pages**:
   - Go to your repository Settings → Pages
   - Under "Source", select "GitHub Actions"
   - The workflow will automatically deploy on every push

The site will be available at: `https://yourusername.github.io/captain-picker/`

**Note**: If your repository name is different from `captain-picker`, update the `base` path in `vite.config.js` to match your repository name.

## Technologies

- Vue 3 (Composition API)
- Pinia (State Management)
- Vite (Build Tool)
- Web Audio API (Sound Notifications)
