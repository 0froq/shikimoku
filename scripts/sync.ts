// @env node
import { execFileSync } from 'node:child_process'
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual } from 'node:util'
import { grammars, injections } from 'tm-grammars'
import {
  INJECT_TO_OVERRIDES,
  buildContributions,
  buildInjectionContributions,
  validateLanguages,
  type GrammarContribution,
  type InjectionInput,
  type LanguageEntry,
} from './lib.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const checkOnly = process.argv.includes('--check')
const grammarDir = fileURLToPath(new URL('./grammars/', import.meta.resolve('tm-grammars')))
const packagePath = join(root, 'package.json')
const languagesPath = join(root, 'languages.json')
const syntaxesDir = join(root, 'syntaxes')

interface PackageJson {
  contributes?: unknown
  [key: string]: unknown
}

interface UpstreamGrammarJson {
  injectTo?: string[]
}

function expectedNames(): string[] {
  return [...grammars.map(grammar => grammar.name), ...injections.map(injection => injection.name)]
}

function buildExpectedContributes(entries: LanguageEntry[]): unknown {
  validateLanguages(
    entries,
    grammars.map(grammar => grammar.name),
  )
  const contributions = buildContributions(entries, grammars)
  const idByGrammar = new Map(entries.map(entry => [entry.name, entry.id]))

  const injectionInputs: InjectionInput[] = injections.map(injection => {
    const json = JSON.parse(
      readFileSync(join(grammarDir, `${injection.name}.json`), 'utf8'),
    ) as UpstreamGrammarJson
    return {
      name: injection.name,
      scopeName: injection.scopeName,
      injectTo: json.injectTo ?? INJECT_TO_OVERRIDES[injection.name],
      embeddedIn: injection.embeddedIn,
    }
  })

  const injectionContributions: GrammarContribution[] = buildInjectionContributions(
    injectionInputs,
    idByGrammar,
  )
  return {
    languages: contributions.languages,
    grammars: [...contributions.grammars, ...injectionContributions],
  }
}

function reportCheck(problems: string[]): void {
  for (const problem of problems) process.stderr.write(`  ${problem}\n`)
  process.stderr.write(
    `shikimoku: ${problems.length} generated file(s) out of date. Run \`pnpm sync\`.\n`,
  )
  process.exit(1)
}

function runCheck(expectedContributes: unknown, expectedFiles: string[]): void {
  const problems: string[] = []
  const pkg = JSON.parse(readFileSync(packagePath, 'utf8')) as PackageJson
  if (!isDeepStrictEqual(pkg.contributes, expectedContributes)) {
    problems.push('package.json contributes differs from languages.json and tm-grammars')
  }

  const onDisk = existsSync(syntaxesDir) ? readdirSync(syntaxesDir).sort() : []
  const expectedSet = new Set(expectedFiles)
  for (const name of expectedFiles) {
    if (!onDisk.includes(name)) {
      problems.push(`missing syntaxes/${name}`)
      continue
    }
    const upstream = readFileSync(join(grammarDir, name))
    const local = readFileSync(join(syntaxesDir, name))
    if (!upstream.equals(local)) problems.push(`syntaxes/${name} differs from tm-grammars`)
  }
  for (const name of onDisk) {
    if (!expectedSet.has(name)) problems.push(`unexpected syntaxes/${name}`)
  }

  const notice = readFileSync(join(grammarDir, '..', 'NOTICE'))
  const localNotice = join(root, 'THIRD_PARTY_NOTICES.md')
  if (!existsSync(localNotice) || !notice.equals(readFileSync(localNotice))) {
    problems.push('THIRD_PARTY_NOTICES.md differs from tm-grammars NOTICE')
  }

  if (problems.length) reportCheck(problems)
  process.stdout.write('shikimoku: generated files are up to date\n')
}

function runWrite(expectedContributes: unknown, expectedFiles: string[]): void {
  const pkg = JSON.parse(readFileSync(packagePath, 'utf8')) as PackageJson
  pkg.contributes = expectedContributes
  writeFileSync(packagePath, `${JSON.stringify(pkg, null, 2)}\n`)

  rmSync(syntaxesDir, { recursive: true, force: true })
  mkdirSync(syntaxesDir, { recursive: true })
  for (const name of expectedFiles) {
    copyFileSync(join(grammarDir, name), join(syntaxesDir, name))
  }
  copyFileSync(join(grammarDir, '..', 'NOTICE'), join(root, 'THIRD_PARTY_NOTICES.md'))

  execFileSync('vp', ['fmt', 'package.json'], { cwd: root, stdio: 'inherit' })
  process.stdout.write(
    `shikimoku: wrote ${grammars.length} grammars, ${injections.length} injection grammars, ${expectedFiles.length} files\n`,
  )
}

const entries = JSON.parse(readFileSync(languagesPath, 'utf8')) as LanguageEntry[]
const expectedContributes = buildExpectedContributes(entries)
const expectedFiles = expectedNames()
  .map(name => `${name}.json`)
  .sort()

if (checkOnly) {
  runCheck(expectedContributes, expectedFiles)
} else {
  runWrite(expectedContributes, expectedFiles)
}
