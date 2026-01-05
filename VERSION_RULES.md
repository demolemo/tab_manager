# Version and Description Management Rules

## Semantic Versioning

This extension follows [Semantic Versioning](https://semver.org/): `MAJOR.MINOR.PATCH`

### When to bump versions:

- **PATCH (1.0.x)**: Bug fixes, performance improvements, minor tweaks
  - No new features
  - No breaking changes
  - Example: `1.0.0` → `1.0.1`

- **MINOR (1.x.0)**: New features, enhancements
  - Backward compatible
  - New functionality added
  - Example: `1.0.0` → `1.1.0`

- **MAJOR (x.0.0)**: Breaking changes
  - Incompatible API changes
  - Removed features
  - Major refactoring that affects users
  - Example: `1.5.0` → `2.0.0`

## Description Update Rules

### Format:
The description should follow this pattern:
```
[Primary action] and [export capability with supported formats]
```

### Current description:
```
Auto-close inactive tabs and export them to markdown, JSON, or CSV
```

### Rules for updating:

1. **When adding export formats:**
   - Add format to comma-separated list
   - Keep formats in logical order (most common first, or alphabetical)
   - Example: Adding XML → "...export them to markdown, JSON, CSV, or XML"

2. **When adding major features:**
   - Prepend to description with comma separation
   - Keep under 132 characters (Chrome Web Store limit)
   - Example: "Auto-close inactive tabs, sync across devices, and export to..."

3. **When removing features:**
   - Remove from description
   - Bump MAJOR version
   - Update immediately

## Agent Instructions

When making changes to the extension:

### After adding a feature:
```
1. Update manifest.json version (MINOR bump)
2. Update description if feature is user-facing
3. Document change in git commit message
```

### After fixing a bug:
```
1. Update manifest.json version (PATCH bump)
2. Description usually stays the same
3. Document fix in git commit message
```

### After breaking change:
```
1. Update manifest.json version (MAJOR bump)
2. Update description to reflect removed/changed features
3. Add detailed migration notes in commit message
```

## Checklist

Before committing version changes:

- [ ] Version number follows semantic versioning
- [ ] Description accurately reflects current features
- [ ] Description is under 132 characters
- [ ] manifest.json is valid JSON
- [ ] Version bump matches change type (patch/minor/major)
- [ ] All new features mentioned in description (if user-facing)

## Version History

| Version | Date | Change Type | Description |
|---------|------|-------------|-------------|
| 1.1.0 | 2026-01-06 | MINOR | Added JSON and CSV export formats with timestamps |
| 1.0.0 | - | MAJOR | Initial release with markdown export |

## Examples

### Good version bumps:
- ✅ Added export formats → `1.0.0` → `1.1.0` (MINOR)
- ✅ Fixed export bug → `1.1.0` → `1.1.1` (PATCH)
- ✅ Removed whitelist feature → `1.1.0` → `2.0.0` (MAJOR)

### Bad version bumps:
- ❌ Added export formats → `1.0.0` → `1.0.1` (should be MINOR)
- ❌ Breaking API change → `1.0.0` → `1.1.0` (should be MAJOR)
- ❌ Typo fix → `1.0.0` → `2.0.0` (should be PATCH)

## Quick Reference

**Current Version**: 1.1.0
**Current Description**: "Auto-close inactive tabs and export them to markdown, JSON, or CSV"
**Last Updated**: 2026-01-06

### Common scenarios:

| Change | Version Bump | Update Description? |
|--------|--------------|---------------------|
| Add export format | MINOR | Yes |
| Fix export bug | PATCH | No |
| Add new UI setting | MINOR | Maybe (if major) |
| Improve performance | PATCH | No |
| Remove feature | MAJOR | Yes |
| Change data format | MAJOR | Yes |
| Update dependencies | PATCH | No |
| Add documentation | None | No |
