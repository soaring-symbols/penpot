// The plugin's main thread: it owns the document. The UI (ui.ts), served
// next to this file, finds the marks and sends their SVG here to be placed
// on the canvas. Penpot shows no notifications for plugins, so errors go
// back to the UI to show.
import type { Board } from '@penpot/plugin-types'
import {
    type MainMessage,
    type MarkPayload,
    parseSettings,
    type Settings,
    type UIMessage,
} from './messages'

const SETTINGS_KEY = 'settings'

// Relative to manifest.json: the UI's page, told the theme to start with
// (Penpot adds it too, and for a version 2 manifest moves it into the hash)
penpot.ui.open('Soaring Symbols', `./?theme=${penpot.theme}`, {
    width: 360,
    height: 560,
})

const post = (message: MainMessage) => penpot.ui.sendMessage(message)

// Kept by Penpot for the plugin (the allow:localstorage permission), as
// JSON; anything unreadable gives the defaults
const loadSettings = (): Settings => {
    try {
        return parseSettings(
            JSON.parse(penpot.localStorage.getItem(SETTINGS_KEY)),
        )
    } catch {
        return parseSettings(undefined)
    }
}

// A single selected board takes the new mark; otherwise it goes on the
// page, at the center of the view
const selectedBoard = (): Board | undefined => {
    const selection = penpot.selection
    if (selection.length !== 1) return undefined
    const [shape] = selection

    return penpot.utils.types.isBoard(shape) ? shape : undefined
}

const insert = (mark: MarkPayload) => {
    const shape = penpot.createShapeFromSvg(mark.svg)
    if (!shape) throw new Error('Penpot could not read the SVG')
    shape.name = mark.name
    // Marks are square (a 64 or 24 viewBox), and resizing a group scales
    // what it holds
    shape.resize(mark.size, mark.size)

    const board = selectedBoard()
    if (board) {
        board.appendChild(shape)
        // A flex or grid layout places the child itself; anywhere else,
        // center it in the board
        if (!board.flex && !board.grid) {
            shape.x = Math.round(board.x + (board.width - shape.width) / 2)
            shape.y = Math.round(board.y + (board.height - shape.height) / 2)
        }
    } else {
        const { x, y } = penpot.viewport.center
        shape.x = Math.round(x - shape.width / 2)
        shape.y = Math.round(y - shape.height / 2)
    }
    penpot.selection = [shape]
}

const isMarkPayload = (data: unknown): data is MarkPayload => {
    const mark = data as MarkPayload | undefined

    return (
        typeof mark?.svg === 'string' &&
        typeof mark.name === 'string' &&
        typeof mark.size === 'number' &&
        mark.size > 0
    )
}

penpot.ui.onMessage<UIMessage>((message) => {
    switch (message.type) {
        case 'ready':
            post({
                type: 'init',
                settings: loadSettings(),
                theme: penpot.theme,
            })
            break
        case 'theme':
            post({ type: 'theme', theme: penpot.theme })
            break
        case 'insert':
            if (!isMarkPayload(message.mark)) break
            try {
                insert(message.mark)
            } catch (error) {
                post({
                    type: 'error',
                    message: `Couldn't insert ${message.mark.name}: ${String(error)}`,
                })
            }
            break
        case 'settings':
            penpot.localStorage.setItem(
                SETTINGS_KEY,
                JSON.stringify(parseSettings(message.settings)),
            )
            break
    }
})

// A theme picked in Penpot. Penpot following the system's theme fires no
// event when the system's changes, so the UI asks again then (ui.ts), and
// penpot.theme, read each time, is the one Penpot shows
penpot.on('themechange', (theme) => post({ type: 'theme', theme }))
