# Changelog

All notable changes to the JSON Viewer Pro extension will be documented in this file.

## [1.0.2] - 2024-12-02

### Changed
- **UI Redesign**: Converted side-by-side dual panel view to tabbed interface
  - Tree View and Formatted View are now in separate tabs
  - Tree View is now the default active tab
  - Cleaner, more focused interface showing one view at a time
  - Smooth fade-in animations when switching tabs
  
### Improved
- Better use of screen space with full-width content area
- Enhanced mobile responsiveness with tab navigation
- Reduced visual clutter with simplified layout

## [1.0.1] - 2024-12-02

### Fixed
- **Scrolling issue with very long JSON**: Fixed the inability to scroll through very long JSON in the formatted view
  - Added proper height constraints to `.panel-content` with `min-height: 0` and `height: 100%`
  - Added `overflow: hidden` and `min-height: 0` to `.panel` for proper flex containment
  - Updated `.json-content` with `max-height: 100%`, `margin: 0`, and better word wrapping
  - Improved `.tree-content` scrolling with proper overflow settings
  
### Added
- Test file (`test-long-json.html`) with 100+ JSON items to test scrolling functionality
- Documentation for testing long JSON files

### Technical Details
The issue was caused by improper flex box constraints. When a flex container has `flex: 1` with `overflow: auto`, its children need:
- Parent: `min-height: 0` to allow proper shrinking
- Child: `max-height: 100%` to respect parent constraints
- Container: `overflow: hidden` to prevent content overflow beyond boundaries

## [1.0.0] - 2024-12-02

### Added
- Initial release of JSON Viewer Pro
- Context menu integration for viewing selected JSON
- Dual panel view (Formatted and Tree)
- Syntax highlighting for JSON
- Expand/collapse functionality
- Copy to clipboard feature
- Beautiful gradient UI design
- Error handling for invalid JSON
- Responsive layout
- SVG icons (16x16, 48x48, 128x128)
- Comprehensive documentation

