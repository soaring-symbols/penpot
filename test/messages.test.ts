import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
    DEFAULT_SETTINGS,
    parseSettings,
    SIZES,
    themeFromUrl,
} from '../src/messages.ts'

describe('parseSettings', () => {
    it('gives the defaults for nothing saved', () => {
        assert.deepEqual(parseSettings(null), DEFAULT_SETTINGS)
        assert.deepEqual(parseSettings(undefined), DEFAULT_SETTINGS)
    })

    it('keeps a size the plugin offers and a hex color', () => {
        assert.deepEqual(
            parseSettings({ size: SIZES[0], monoColor: '#1a2b3c' }),
            {
                size: SIZES[0],
                monoColor: '#1a2b3c',
            },
        )
    })

    it('drops values the plugin does not offer', () => {
        assert.deepEqual(
            parseSettings({ size: 65, monoColor: 'red' }),
            DEFAULT_SETTINGS,
        )
    })
})

describe('themeFromUrl', () => {
    const BASE = 'https://penpot.soaringsymbols.org/'

    it('reads the theme from the hash, where Penpot moves the query', () => {
        assert.equal(themeFromUrl(`${BASE}#/?theme=dark`), 'dark')
    })

    it('reads the theme from the query', () => {
        assert.equal(themeFromUrl(`${BASE}?theme=light`), 'light')
    })

    it('ignores anything but light and dark', () => {
        assert.equal(themeFromUrl(`${BASE}#/?theme=system`), undefined)
        assert.equal(themeFromUrl(BASE), undefined)
    })
})
