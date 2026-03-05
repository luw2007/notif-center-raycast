# Contributing to Notification Center

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to this Raycast extension.

## Development Setup

### Prerequisites

- Node.js 18 or later
- npm
- [notif CLI tool](https://github.com/airbnb/notif)
- Raycast app

### Getting Started

1. Fork and clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start development mode:
   ```bash
   npm run dev
   ```

## Development Workflow

### Running in Development Mode

Development mode enables hot reloading and provides access to Raycast's developer tools:

```bash
npm run dev
```

The extension will automatically reload in Raycast when you save changes.

### Viewing Logs

**Option 1: Raycast Developer Console (Recommended)**

1. Open Raycast
2. Search for "Developer: Show Console"
3. Select "Notification Center" extension
4. View real-time logs

**Option 2: Terminal**

```bash
npm run logs
```

### Testing

Before submitting changes, ensure:

1. The extension builds successfully:
   ```bash
   npm run build
   ```

2. Code passes linting:
   ```bash
   npm run lint
   ```

3. notif command works:
   ```bash
   npm run test:notif
   ```

## Code Style

- Use TypeScript for type safety
- Follow existing code formatting (enforced by Prettier and ESLint)
- Keep functions focused and single-purpose
- Add meaningful variable and function names
- Avoid unnecessary comments; code should be self-explanatory

### Formatting

Code is automatically formatted using Prettier and ESLint:

```bash
npm run fix-lint
```

## Pull Request Process

1. Create a new branch for your feature/fix
2. Make your changes
3. Test thoroughly
4. Run linting and build:
   ```bash
   npm run lint
   npm run build
   ```
5. Commit with clear, descriptive messages
6. Push to your fork
7. Open a pull request with:
   - Clear title describing the change
   - Description of what changed and why
   - Any relevant issue numbers

## Debugging Tips

### Extension Not Working

1. Check notif is installed: `which notif`
2. Verify notif works: `notif list`
3. Check Raycast logs for errors
4. Try setting absolute path in extension settings

### No Logs Appearing

1. Confirm development mode is running
2. Refresh the extension in Raycast (⌘R)
3. Check logs directory exists: `~/Library/Logs/Raycast/`

### Build Errors

```bash
# Clean and rebuild
rm -rf dist node_modules
npm install
npm run build
```

## Project Structure

```
src/
├── list-notifications.tsx    # Entry point command
├── show-notifications.tsx    # List view with actions
├── keyword-monitor.tsx       # Menu bar monitor with keyword filtering
└── notif-client.ts           # Core notif CLI wrapper
```

## Questions or Issues?

- Open an issue for bugs or feature requests
- Check existing issues before creating new ones
- Provide as much detail as possible

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
