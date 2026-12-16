// @env node

export interface LanguageEntry {
  name: string
  id: string
  aliases: string[]
  extensions: string[]
  filenames: string[]
  filenamePatterns: string[]
  firstLine?: string
}

export interface GrammarMeta {
  name: string
  scopeName: string
}

export interface InjectionInput extends GrammarMeta {
  injectTo?: string[]
  embeddedIn?: string[]
}

export interface LanguageContribution {
  id: string
  aliases: string[]
  extensions?: string[]
  filenames?: string[]
  filenamePatterns?: string[]
  firstLine?: string
}

export interface GrammarContribution {
  language?: string
  scopeName: string
  path: string
  injectTo?: string[]
}

export interface Contributions {
  languages: LanguageContribution[]
  grammars: GrammarContribution[]
}

// Angular expression grammar has an injectionSelector but ships no injectTo list.
export const INJECT_TO_OVERRIDES: Record<string, string[]> = {
  'angular-expression': ['text.html.basic', 'text.html.derivative', 'text.html.derivative.ng'],
}

export function validateLanguages(entries: LanguageEntry[], grammarNames: Iterable<string>): void {
  const problems: string[] = []
  const names = new Set<string>()
  const ids = new Set<string>()
  const expected = new Set(grammarNames)

  for (const entry of entries) {
    if (!entry.name) {
      problems.push('entry without name')
      continue
    }
    if (names.has(entry.name)) problems.push(`duplicate grammar metadata: ${entry.name}`)
    names.add(entry.name)

    if (!expected.has(entry.name)) problems.push(`metadata for unknown grammar: ${entry.name}`)
    if (!entry.id) problems.push(`missing id: ${entry.name}`)
    if (ids.has(entry.id)) problems.push(`duplicate language id: ${entry.id}`)
    ids.add(entry.id)

    if (!entry.aliases?.length) problems.push(`missing aliases: ${entry.name}`)
    for (const ext of entry.extensions ?? []) {
      if (!ext.startsWith('.') || ext.length < 2)
        problems.push(`invalid extension "${ext}" in ${entry.name}`)
    }
  }

  for (const name of expected) {
    if (!names.has(name)) problems.push(`missing metadata for grammar: ${name}`)
  }

  if (problems.length) throw new Error(`Invalid languages.json:\n${problems.join('\n')}`)
}

export function buildContributions(
  entries: LanguageEntry[],
  grammars: GrammarMeta[],
): Contributions {
  const byName = new Map(grammars.map(grammar => [grammar.name, grammar]))
  const sorted = [...entries].sort((a, b) => a.name.localeCompare(b.name))
  const languages: LanguageContribution[] = []
  const grammarContributions: GrammarContribution[] = []

  for (const entry of sorted) {
    const grammar = byName.get(entry.name)
    if (!grammar) throw new Error(`missing grammar metadata: ${entry.name}`)

    const language: LanguageContribution = { id: entry.id, aliases: entry.aliases }
    if (entry.extensions.length) language.extensions = entry.extensions
    if (entry.filenames.length) language.filenames = entry.filenames
    if (entry.filenamePatterns.length) language.filenamePatterns = entry.filenamePatterns
    if (entry.firstLine) language.firstLine = entry.firstLine
    languages.push(language)

    grammarContributions.push({
      language: entry.id,
      scopeName: grammar.scopeName,
      path: `./syntaxes/${entry.name}.json`,
    })
  }

  return { languages, grammars: grammarContributions }
}

export function buildInjectionContributions(
  injections: InjectionInput[],
  languageIdByGrammar: Map<string, string>,
): GrammarContribution[] {
  const sorted = [...injections].sort((a, b) => a.name.localeCompare(b.name))
  const out: GrammarContribution[] = []

  for (const injection of sorted) {
    const path = `./syntaxes/${injection.name}.json`
    if (injection.injectTo?.length) {
      out.push({ scopeName: injection.scopeName, path, injectTo: injection.injectTo })
      continue
    }

    const host = injection.embeddedIn?.[0]
    const language = host ? languageIdByGrammar.get(host) : undefined
    if (!language) throw new Error(`cannot place injection grammar: ${injection.name}`)
    out.push({ language, scopeName: injection.scopeName, path })
  }

  return out
}
