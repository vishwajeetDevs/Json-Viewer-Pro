# JSON Viewer Pro - Chrome Extension

A beautiful and intuitive Chrome extension that allows you to view JSON data in a formatted and tree view with expand/collapse functionality.

## Features

✨ **Tabbed View Interface**
- **Tree View** (Default): Interactive hierarchical view with expand/collapse nodes
- **Formatted View**: Syntax-highlighted JSON with proper indentation
- Easy tab switching between views

🎯 **Context Menu Integration**
- Right-click on selected JSON text to open the viewer
- Works on any webpage

🔍 **Interactive Controls**
- Expand All / Collapse All buttons for tree view
- Individual node expand/collapse in tree view
- Copy JSON to clipboard

🎨 **Beautiful UI**
- Modern gradient design with tab navigation
- Smooth tab switching animations
- Responsive layout
- Optimized for long JSON files with proper scrolling

## Installation

### Method 1: Load Unpacked Extension (Developer Mode)

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select the `my-json-viewer` folder
5. The extension is now installed and ready to use!

### Method 2: Pack and Install

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode**
3. Click **Pack extension**
4. Select the `my-json-viewer` folder
5. Install the generated `.crx` file

## How to Use

1. **Select JSON Text**: Highlight any JSON text on a webpage
2. **Right-Click**: Open the context menu
3. **Click "View JSON"**: The JSON Viewer window will open
4. **Explore**: Use the two panels to view your JSON data

### Controls

- **Tree View Tab**: Opens the interactive tree view (default)
- **Formatted View Tab**: Opens the syntax-highlighted formatted view
- **Expand All**: Expand all nodes in the tree view
- **Collapse All**: Collapse all nodes (except root)
- **Copy JSON**: Copy the formatted JSON to your clipboard

## File Structure

```
my-json-viewer/
├── manifest.json          # Extension configuration
├── background.js          # Service worker for context menu
├── viewer.html            # Main viewer interface
├── viewer.css             # Styles for the viewer
├── viewer.js              # JSON parsing and rendering logic
├── popup.html             # Extension popup with instructions
├── icons/                 # Extension icons
│   ├── icon16.svg
│   ├── icon48.svg
│   └── icon128.svg
└── README.md             # This file
```

## Technical Details

### Manifest Version
- Uses Manifest V3 (latest Chrome extension format)

### Permissions
- `contextMenus`: Add right-click context menu option
- `storage`: Store selected JSON data temporarily

### Browser Compatibility
- Chrome 88+
- Microsoft Edge 88+
- Any Chromium-based browser that supports Manifest V3

## Development

### Modifying the Extension

1. Make your changes to the source files
2. Go to `chrome://extensions/`
3. Click the **Reload** button on the extension card
4. Test your changes

### Key Components

**background.js**
- Handles context menu creation and click events
- Stores selected JSON data in local storage

**viewer.js**
- Parses JSON data
- Renders both formatted and tree views
- Manages expand/collapse state
- Implements syntax highlighting

**viewer.css**
- Defines the visual style
- Implements responsive design
- Provides syntax highlighting colors

## Example JSON

Try selecting and viewing this JSON:

```json
{
  "name": "John Doe",
  "age": 30,
  "email": "john@example.com",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "zip": "10001"
  },
  "hobbies": ["reading", "gaming", "coding"],
  "isActive": true,
  "balance": 1234.56
}
```

## Testing

A test file (`test-long-json.html`) is included to test the extension with very long JSON data:

1. Open `test-long-json.html` in Chrome
2. Select all the JSON text (Ctrl+A or Cmd+A)
3. Right-click and select "View JSON"
4. Test the scrolling functionality with 100+ JSON items

## Troubleshooting

### Extension doesn't appear in context menu
- Make sure you've selected valid text before right-clicking
- Try reloading the extension in `chrome://extensions/`

### "Invalid JSON" error
- Ensure the selected text is valid JSON format
- Check for missing quotes, brackets, or commas

### Viewer window doesn't open
- Check if pop-ups are blocked for Chrome
- Verify the extension has the necessary permissions

### Cannot scroll through long JSON
- This has been fixed in the latest version
- Make sure to reload the extension after updating
- Both formatted and tree views now properly handle very long JSON files

## Future Enhancements

- [ ] Search functionality within JSON
- [ ] Export to different formats (CSV, XML)
- [ ] Dark/Light theme toggle
- [ ] JSON validation and error highlighting
- [ ] Diff view for comparing two JSON objects

## License

MIT License - feel free to use and modify as needed!

## Contributing

Contributions are welcome! Feel free to submit issues and pull requests.

---

Made with ❤️ for better JSON viewing experience!

