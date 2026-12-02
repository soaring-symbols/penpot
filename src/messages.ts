// Messages between the plugin's UI (ui.ts) and its main thread (plugin.ts)

export type Theme = 'light' | 'dark'

export interface Settings {
    /** Width and height of an inserted mark, in pixels. */
    size: number
    /** Six-digit hex color that mono marks are painted with. */
    monoColor: string
}

export const DEFAULT_SETTINGS: Settings = { size: 64, monoColor: '#000000' }

export const SIZES = [16, 24, 32, 48, 64, 96, 128, 256]

const HEX = /^#[0-9a-f]{6}$/i

// Saved settings over the defaults, keeping only values the plugin offers
export const parseSettings = (saved: unknown): Settings => {
    const value = (saved ?? {}) as Partial<Settings>

    return {
        size: SIZES.includes(Number(value.size))
            ? Number(value.size)
            : DEFAULT_SETTINGS.size,
        monoColor:
            typeof value.monoColor === 'string' && HEX.test(value.monoColor)
                ? value.monoColor
                : DEFAULT_SETTINGS.monoColor,
    }
}

// The theme Penpot opens the UI with. Penpot adds it to the URL itself, and
// for a version 2 manifest moves the whole query into the hash
// (`/#/?theme=dark`), so it is looked for there as well as in the query
export const themeFromUrl = (url: string): Theme | undefined => {
    const { search, hash } = new URL(url)
    const query = hash.includes('?') ? hash.slice(hash.indexOf('?')) : ''
    for (const params of [search, query]) {
        const theme = new URLSearchParams(params).get('theme')
        if (theme === 'light' || theme === 'dark') return theme
    }

    return undefined
}

/** What an inserted mark carries from the UI. */
export interface MarkPayload {
    /** The SVG source, already tinted when mono. */
    svg: string
    name: string
    size: number
}

export type UIMessage =
    | { type: 'ready' }
    // Asks for Penpot's theme again, after the system's changed
    | { type: 'theme' }
    | { type: 'insert'; mark: MarkPayload }
    | { type: 'settings'; settings: Settings }

export type MainMessage =
    | { type: 'init'; settings: Settings; theme: Theme }
    | { type: 'theme'; theme: Theme }
    | { type: 'error'; message: string }
