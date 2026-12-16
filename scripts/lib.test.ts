import { describe, expect, it } from 'vite-plus/test'
import {
  buildContributions,
  buildInjectionContributions,
  validateLanguages,
  type LanguageEntry,
} from './lib.ts'

const entry: LanguageEntry = {
  name: 'demo',
  id: 'demo',
  aliases: ['Demo'],
  extensions: ['.demo'],
  filenames: [],
  filenamePatterns: [],
}

describe('validateLanguages', () => {
  it('accepts complete metadata', () => {
    expect(() => validateLanguages([entry], ['demo'])).not.toThrow()
  })

  it('rejects missing and duplicate metadata', () => {
    expect(() => validateLanguages([entry], ['demo', 'other'])).toThrow(
      /missing metadata for grammar: other/,
    )
    expect(() => validateLanguages([entry, { ...entry, id: 'other' }], ['demo'])).toThrow(
      /duplicate grammar metadata: demo/,
    )
    expect(() => validateLanguages([entry, { ...entry }], ['demo'])).toThrow(
      /duplicate language id: demo/,
    )
  })

  it('rejects invalid extensions', () => {
    expect(() => validateLanguages([{ ...entry, extensions: ['demo'] }], ['demo'])).toThrow(
      /invalid extension/,
    )
  })
})

describe('buildContributions', () => {
  it('maps grammars to language ids and paths', () => {
    const contributions = buildContributions([entry], [{ name: 'demo', scopeName: 'source.demo' }])
    expect(contributions).toEqual({
      languages: [{ id: 'demo', aliases: ['Demo'], extensions: ['.demo'] }],
      grammars: [{ language: 'demo', scopeName: 'source.demo', path: './syntaxes/demo.json' }],
    })
  })
})

describe('buildInjectionContributions', () => {
  it('places injected grammars by injectTo and by host language', () => {
    const out = buildInjectionContributions(
      [
        { name: 'inject', scopeName: 'inline.demo', injectTo: ['source.demo'] },
        { name: 'host', scopeName: 'source.demo.macro', embeddedIn: ['demo'] },
      ],
      new Map([['demo', 'demo']]),
    )
    expect(out).toEqual([
      { language: 'demo', scopeName: 'source.demo.macro', path: './syntaxes/host.json' },
      { scopeName: 'inline.demo', path: './syntaxes/inject.json', injectTo: ['source.demo'] },
    ])
  })
})
