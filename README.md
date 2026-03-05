# Notification Center for Raycast

Interact with macOS Notification Center directly from Raycast using the [notif](https://github.com/airbnb/notif) CLI tool.

## Features

- 📋 **List Notifications**: View all notifications in a searchable list
- 🖱️ **Click Notifications**: Open notifications with a single click
- 🗑️ **Dismiss Notifications**: Clear individual or grouped notifications
- 📦 **Group Management**: Expand and collapse notification groups
- 🔔 **Monitor Mode**: Get alerts for new notifications with auto-open option
- 🔍 **Keyword Monitor**: Menu bar icon that filters notifications by keywords
- ⚙️ **Configurable**: Set custom paths and behavior preferences

## Prerequisites

You need to install the [notif](https://github.com/airbnb/notif) CLI tool first:

```bash
# Using Homebrew
brew install notif

# Or download from releases
# https://github.com/airbnb/notif/releases
```

Make sure `notif` is in your PATH or configure the absolute path in Raycast settings.

## Installation

### From Raycast Store

Search for "Notification Center" in the Raycast Store and install it.

### Manual Installation

1. Clone this repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Build the extension:
   ```bash
   npm run build
   ```
4. Import the extension into Raycast

## Commands

### List Notifications

Quickly list all notifications. If only one notification exists and auto-open is enabled, it will be opened automatically.

**Shortcut**: Assign a hotkey in Raycast settings for quick access

### Show Notifications

Opens a detailed list view with the following actions:

- **Enter**: Open notification (click action)
- **⌘D**: Dismiss notification
- **⌘E**: Expand group
- **⌘L**: Collapse group
- **⌘R**: Refresh list
- **⌘C**: Copy notification text

### Monitor Notifications

Background command that monitors for new notifications. When a new notification arrives:

- Shows an alert with notification details
- Auto-clicks after 3 seconds (dismissible)
- Can be configured to run at intervals

### Keyword Monitor

Menu bar extra that continuously monitors notifications with keyword filtering:

- Displays a menu bar icon showing matched notification count
- Filters notifications by configured keywords (case-insensitive)
- Click menu bar icon to view and interact with matched notifications
- Quick access to configure keywords
- Optional auto-open for keyword-matched notifications

## Configuration

### notif Binary Path

Default: `notif` (uses PATH)

Set the path to the notif binary. Options:

- `notif` - Uses system PATH
- `/usr/local/bin/notif` - Absolute path
- `~/bin/notif` - Home directory path

### Auto Open Single Notification

When enabled, automatically opens the notification if only one exists in the notification center.

### Keywords for Monitoring

Comma-separated list of keywords to filter notifications (case-insensitive). Examples:
- `urgent, important, error`
- `meeting, calendar, reminder`

### Auto Open Keyword Matched Notification

When enabled, automatically opens notifications that match configured keywords.

## Development

### Setup

```bash
npm install
npm run dev
```

### Debugging

View logs in real-time:

```bash
npm run logs
```

Or use Raycast's built-in developer console:

1. Open Raycast
2. Search for "Developer: Show Console"
3. Select "Notification Center" extension

### Testing

```bash
# Test notif command
npm run test:notif

# Build extension
npm run build

# Lint code
npm run lint

# Fix linting issues
npm run fix-lint
```

## Troubleshooting

### notif command not found

Make sure notif is installed and in your PATH:

```bash
which notif
```

If notif is not in PATH, set the absolute path in Raycast settings.

### Permission Denied

Ensure notif has execute permissions:

```bash
chmod +x /path/to/notif
```

### No Notifications Showing

1. Check if notifications exist in Notification Center
2. Verify notif works from terminal: `notif list`
3. Check extension logs for errors

## License

MIT

## Credits

Built with [Raycast API](https://developers.raycast.com/)

Uses [notif](https://github.com/airbnb/notif) by Airbnb
