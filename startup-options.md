# Startup Options

## Reducing Startup Verbosity

The application now supports a quieter startup mode to reduce console output during development.

### Environment Variable

Set `SKIP_VERBOSE_STARTUP=false` to enable verbose startup logging (default behavior).
Set `SKIP_VERBOSE_STARTUP=true` or omit the variable to enable quiet startup mode.

### What gets reduced in quiet mode:

- Admin user setup messages
- Route setup confirmations
- Database initialization messages
- Component setup status messages

### What still appears:

- Server start confirmation
- Application URL
- Error messages (always shown)
- Slow API request warnings (>300ms)

### Usage Examples:

**Quiet startup (default):**
```bash
npm run dev
```

**Verbose startup:**
```bash
SKIP_VERBOSE_STARTUP=false npm run dev
```

### In Production:

The quiet mode is automatically enabled in production to reduce log noise.
Only essential startup information and errors will be displayed.