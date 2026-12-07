import type { Lesson, Realm } from './types';
import { bossLesson, trialRound, ultimateTrial } from './helpers';

// =============================================================================
// REALM 9 — THE TOOLSMITH'S LIBRARY
// The tier between "knows the syntax" and "can build something real":
// imports, statistics, JSON, dates, regular expressions, iterator/function
// toolkits, sorting with keys, and one report that combines all of them.
// Every lesson is graded through a real entrypoint against hidden cases.
// =============================================================================

const realm9Lessons: Lesson[] = [
  {
    id: 'r9-1',
    realmId: 9,
    order: 1,
    title: 'Module import bay',
    chip: 'Modules',
    icon: 'cpu',
    scene: 'math',
    difficulty: 2,
    minutes: 6,
    statement:
      'The standard library is a workshop of tested tools; import brings one of them into your file instead of rebuilding it.',
    example: {
      call: 'summarize([2, 4, 6])',
      result: '{"count": 3, "total": 12, "mean": 4.0, "spread": 1.63}',
    },
    task:
      'Write summarize(values) that returns a dict with count, total, mean and population standard deviation, using the statistics module. Return zeros for an empty list.',
    prompt:
      'Write summarize(values) that returns a dict with count, total, mean and population standard deviation, using the statistics module. Return zeros for an empty list.',
    toybox: [
      'An import hands your program a tested toolbox instead of making you forge every tool.',
      'statistics.mean and statistics.pstdev are reads: they never change the list you pass in.',
    ],
    underHood: [
      'import binds the whole module to one name; from statistics import mean binds a single function. Modules are cached in sys.modules, so a second import costs almost nothing.',
      'statistics.mean sums the values and divides by the count. pstdev measures spread over the whole population; stdev divides by n - 1 for a sample instead.',
      'Round only at the edge of a program. Rounding stored values hides small errors that grow when you add them up later.',
    ],
    starter: `import statistics


def summarize(values: list) -> dict:
    """Return count, total, mean and population spread for values."""
    pass
`,
    solution: `import statistics


def summarize(values: list) -> dict:
    if not values:
        return {"count": 0, "total": 0, "mean": 0.0, "spread": 0.0}
    return {
        "count": len(values),
        "total": sum(values),
        "mean": round(statistics.mean(values), 2),
        "spread": round(statistics.pstdev(values), 2),
    }


print(summarize([2, 4, 6]))`,
    expectedOutput: "{'count': 3, 'total': 12, 'mean': 4, 'spread': 1.63}",
    entrypoint: 'summarize',
    constructs: [{ id: 'import_stats', label: 'Import the statistics module', construct: 'import' }],
    tests: [
      {
        id: 't1',
        description: 'Three even values',
        args: [[2, 4, 6]],
        expected: { count: 3, total: 12, mean: 4.0, spread: 1.63 },
        hidden: false,
      },
      {
        id: 't2',
        description: 'Four values with a fractional mean',
        args: [[1, 2, 3, 4]],
        expected: { count: 4, total: 10, mean: 2.5, spread: 1.12 },
        hidden: false,
      },
      {
        id: 't3',
        description: 'Single value has no spread',
        args: [[10]],
        expected: { count: 1, total: 10, mean: 10.0, spread: 0.0 },
        hidden: true,
      },
      {
        id: 't4',
        description: 'Empty list returns zeros',
        args: [[]],
        expected: { count: 0, total: 0, mean: 0.0, spread: 0.0 },
        hidden: true,
      },
      {
        id: 't5',
        description: 'Negative values cancel out',
        args: [[-2, 2]],
        expected: { count: 2, total: 0, mean: 0.0, spread: 2.0 },
        hidden: true,
      },
    ],
    goals: [
      {
        id: 'g1',
        label: 'Import the statistics module',
        hint: 'import statistics',
        pattern: 'import\\s+statistics',
      },
      {
        id: 'g2',
        label: 'Let statistics compute the mean',
        hint: 'statistics.mean(values)',
        pattern: 'statistics\\.mean',
      },
      {
        id: 'g3',
        label: 'Return a summary dict',
        hint: 'return {"count": …, "total": …, …}',
        pattern: 'return\\s*\\{',
      },
    ],
    requirements: [
      { label: 'statistics is imported', kind: 'pattern', value: 'import\\s+statistics' },
      { label: 'Spread comes from statistics.pstdev', kind: 'pattern', value: 'statistics\\.pstdev' },
      {
        label: 'The summary reports the correct values',
        kind: 'output',
        value: "{'count': 3, 'total': 12, 'mean': 4, 'spread': 1.63}",
      },
    ],
    hint: 'Guard the empty list first, then build the dict. pstdev is the population standard deviation; stdev would divide by n - 1 instead.',
    xp: 140,
    coins: 60,
    starLines: 13,
    pythonic: 'statistics\\.(mean|pstdev)',
    exerciseType: 'code',
    tieredHints: {
      concept:
        'import gives your file access to a module namespace. statistics.mean and statistics.pstdev are pure functions over a sequence of numbers.',
      approach:
        'Return the zeroed dict for an empty list. Otherwise collect len, sum, round(mean, 2) and round(pstdev, 2) into a dict.',
      skeleton: `import statistics


def summarize(values: list) -> dict:
    if not values:
        return {"count": 0, "total": 0, "mean": 0.0, "spread": 0.0}
    # build and return the dict
`,
    },
  },
  {
    id: 'r9-2',
    realmId: 9,
    order: 2,
    title: 'JSON settings merge',
    chip: 'JSON',
    icon: 'layers',
    scene: 'dicts',
    difficulty: 3,
    minutes: 7,
    statement:
      'Configuration arrives as JSON text, so it must be parsed before you can read a single key — and it can be malformed.',
    example: {
      call: 'load_settings(\'{"port": 8080}\', {"port": 3000, "host": "local"})',
      result: '{"host": "local", "port": 8080}',
    },
    task:
      'Write load_settings(raw, defaults) that parses raw JSON, overlays it on a copy of defaults, and returns defaults unchanged when the text is invalid or is not a JSON object.',
    prompt:
      'Write load_settings(raw, defaults) that parses raw JSON, overlays it on a copy of defaults, and returns defaults unchanged when the text is invalid or is not a JSON object.',
    toybox: [
      'json.loads turns text into Python values: objects become dicts, arrays become lists.',
      'Your defaults must survive a bad file, so copy them before merging and never mutate the caller dict.',
    ],
    underHood: [
      'json.loads raises json.JSONDecodeError, which is a subclass of ValueError. Catching ValueError also catches a raw type mismatch.',
      'dict.update overwrites only the keys present in the loaded object, which is exactly the merge behaviour configuration needs.',
      'Never trust file contents: a truncated download or a stray comma should fall back to defaults instead of crashing the program.',
    ],
    starter: `import json


def load_settings(raw: str, defaults: dict) -> dict:
    """Parse raw JSON and overlay it on a copy of defaults."""
    pass
`,
    solution: `import json


def load_settings(raw: str, defaults: dict) -> dict:
    merged = dict(defaults)
    try:
        loaded = json.loads(raw)
    except (ValueError, TypeError):
        return merged
    if isinstance(loaded, dict):
        merged.update(loaded)
    return merged


print(json.dumps(load_settings('{"port": 8080}', {"port": 3000, "host": "local"}), sort_keys=True))`,
    expectedOutput: '{"host": "local", "port": 8080}',
    entrypoint: 'load_settings',
    tests: [
      {
        id: 't1',
        description: 'Override one key and keep the rest',
        args: ['{"port": 8080}', { port: 3000, host: 'local' }],
        expected: { port: 8080, host: 'local' },
        hidden: false,
      },
      {
        id: 't2',
        description: 'Boolean values arrive as Python bools',
        args: ['{"debug": true}', { debug: false }],
        expected: { debug: true },
        hidden: false,
      },
      {
        id: 't3',
        description: 'Malformed JSON falls back to defaults',
        args: ['{"port": 8080', { port: 3000 }],
        expected: { port: 3000 },
        hidden: true,
      },
      {
        id: 't4',
        description: 'A JSON array is not a settings object',
        args: ['[1, 2, 3]', { mode: 'safe' }],
        expected: { mode: 'safe' },
        hidden: true,
      },
      {
        id: 't5',
        description: 'Empty object changes nothing',
        args: ['{}', { retries: 2 }],
        expected: { retries: 2 },
        hidden: true,
      },
    ],
    goals: [
      {
        id: 'g1',
        label: 'Import the json module',
        hint: 'import json',
        pattern: 'import\\s+json',
      },
      {
        id: 'g2',
        label: 'Parse the text with json.loads',
        hint: 'json.loads(raw)',
        pattern: 'json\\.loads',
      },
      {
        id: 'g3',
        label: 'Merge into a copy of the defaults',
        hint: 'merged = dict(defaults) then merged.update(loaded)',
        pattern: 'merged\\.update',
      },
    ],
    requirements: [
      { label: 'json.loads parses the raw text', kind: 'pattern', value: 'json\\.loads' },
      { label: 'A copy of defaults is updated', kind: 'pattern', value: 'merged\\.update' },
      {
        label: 'Valid JSON overrides the default port',
        kind: 'output',
        value: '{"host": "local", "port": 8080}',
      },
    ],
    hint: 'Start with merged = dict(defaults) so the caller is not mutated. Catch ValueError from json.loads, and only call update when the result is a dict.',
    xp: 150,
    coins: 65,
    starLines: 13,
    pythonic: 'json\\.loads',
    exerciseType: 'code',
    tieredHints: {
      concept:
        'json.loads maps JSON text to Python: object to dict, array to list, true/false to bool, null to None. Invalid text raises ValueError.',
      approach:
        'Copy defaults, then try to parse. On failure return the copy. If parsing produced a dict, update the copy with it and return.',
      skeleton: `import json


def load_settings(raw: str, defaults: dict) -> dict:
    merged = dict(defaults)
    try:
        # parse and merge
        pass
    except (ValueError, TypeError):
        return merged
`,
    },
    predictQuestion: {
      id: 'pq-r9-2',
      focus: 'types',
      question: 'What does this program print?',
      codeSnippet: `import json

text = '{"ok": true}'
data = json.loads(text)
print(type(data).__name__)
print(type(text).__name__)`,
      answer: 'dict\nstr',
      explanation:
        'json.loads returns Python objects, so the JSON object becomes a dict and true becomes True. The original text is still a str; parsing never edits it.',
    },
  },
  {
    id: 'r9-3',
    realmId: 9,
    order: 3,
    title: 'Deadline arithmetic',
    chip: 'Dates',
    icon: 'orbit',
    scene: 'math',
    difficulty: 3,
    minutes: 6,
    statement:
      'Dates are not strings once you need arithmetic: subtracting date objects gives a timedelta you can read as whole days.',
    example: {
      call: 'days_left("2026-04-10", "2026-03-01")',
      result: '40',
    },
    task:
      'Write days_left(deadline, today) that parses two ISO dates with date.fromisoformat and returns how many days remain. Past dates come back negative.',
    prompt:
      'Write days_left(deadline, today) that parses two ISO dates with date.fromisoformat and returns how many days remain. Past dates come back negative.',
    toybox: [
      'date.fromisoformat reads the same YYYY-MM-DD text a database or form gives you.',
      'Subtracting one date from another yields a timedelta, and .days is the whole-day count.',
    ],
    underHood: [
      'date.fromisoformat accepts exactly YYYY-MM-DD; datetime.fromisoformat also accepts a time and an optional offset.',
      'A timedelta stores days, seconds and microseconds. .days floors toward negative infinity for negative spans, which is why a one-day-late deadline reports -1 rather than 0.',
      'Never do date maths by slicing month strings: leap years and month lengths make it wrong. Let the standard library count.',
    ],
    starter: `from datetime import date


def days_left(deadline: str, today: str) -> int:
    """Return whole days from today to deadline (negative when overdue)."""
    pass
`,
    solution: `from datetime import date


def days_left(deadline: str, today: str) -> int:
    end = date.fromisoformat(deadline)
    start = date.fromisoformat(today)
    return (end - start).days


print(days_left("2026-04-10", "2026-03-01"))`,
    expectedOutput: '40',
    entrypoint: 'days_left',
    tests: [
      {
        id: 't1',
        description: 'Deadline next month',
        args: ['2026-04-10', '2026-03-01'],
        expected: 40,
        hidden: false,
      },
      {
        id: 't2',
        description: 'Deadline is today',
        args: ['2026-03-01', '2026-03-01'],
        expected: 0,
        hidden: false,
      },
      {
        id: 't3',
        description: 'Overdue deadline is negative',
        args: ['2026-01-01', '2026-01-10'],
        expected: -9,
        hidden: true,
      },
      {
        id: 't4',
        description: 'Leap day is counted',
        args: ['2024-03-01', '2024-02-28'],
        expected: 2,
        hidden: true,
      },
      {
        id: 't5',
        description: 'Across a year boundary',
        args: ['2027-01-01', '2026-12-25'],
        expected: 7,
        hidden: true,
      },
    ],
    goals: [
      {
        id: 'g1',
        label: 'Import date from datetime',
        hint: 'from datetime import date',
        pattern: 'from\\s+datetime\\s+import\\s+date',
      },
      {
        id: 'g2',
        label: 'Parse both ISO strings',
        hint: 'date.fromisoformat(deadline)',
        pattern: 'fromisoformat',
      },
      {
        id: 'g3',
        label: 'Return the timedelta in days',
        hint: 'return (end - start).days',
        pattern: '\\).days|\\.days',
      },
    ],
    requirements: [
      { label: 'date is imported', kind: 'pattern', value: 'from\\s+datetime\\s+import' },
      { label: 'Both strings are parsed as ISO dates', kind: 'pattern', value: 'fromisoformat' },
      { label: 'The remaining days are printed', kind: 'output', value: '40' },
    ],
    hint: 'Subtract the two date objects, then read .days from the timedelta. Do not subtract string slices.',
    xp: 150,
    coins: 65,
    starLines: 8,
    pythonic: 'fromisoformat',
    exerciseType: 'code',
    tieredHints: {
      concept:
        'datetime.date represents a calendar day. Subtracting dates produces a timedelta, and timedelta.days is the signed number of whole days.',
      approach:
        'Parse both arguments with date.fromisoformat, subtract start from end, and return the .days attribute.',
      skeleton: `from datetime import date


def days_left(deadline: str, today: str) -> int:
    end = date.fromisoformat(deadline)
    start = date.fromisoformat(today)
    return ...
`,
    },
  },
  {
    id: 'r9-4',
    realmId: 9,
    order: 4,
    title: 'Pattern harvest',
    chip: 'Regular expressions',
    icon: 'zap',
    scene: 'strings',
    difficulty: 4,
    minutes: 7,
    statement:
      'A regular expression describes the shape of text, so one pattern finds every email in a paragraph without splitting it by hand.',
    example: {
      call: 'extract_emails("ping ops@pyodyssey.dev, then dev@lab.io.")',
      result: "['ops@pyodyssey.dev', 'dev@lab.io']",
    },
    task:
      'Write extract_emails(text) that returns every email address found in the text, in order, using a compiled regular expression.',
    prompt:
      'Write extract_emails(text) that returns every email address found in the text, in order, using a compiled regular expression.',
    toybox: [
      'A regex is a stencil laid over text: the stencil only lets matching shapes through.',
      'Compile the pattern once at module level so repeated calls reuse the same machine.',
    ],
    underHood: [
      're.compile builds a pattern object; findall scans the whole string and returns non-overlapping matches in order.',
      'Character classes such as [A-Za-z0-9._%+-] describe one allowed character. The + repeats it one or more times, and \\. matches a literal dot.',
      'findall returns capture groups instead of whole matches when the pattern contains groups. Use a non-capturing group (?:...) when you need grouping without changing the result.',
    ],
    starter: `import re

EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}")


def extract_emails(text: str) -> list:
    """Return every email address in text, in order."""
    pass
`,
    solution: `import re

EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}")


def extract_emails(text: str) -> list:
    return EMAIL.findall(text)


print(extract_emails("ping ops@pyodyssey.dev, then dev@lab.io."))`,
    expectedOutput: "['ops@pyodyssey.dev', 'dev@lab.io']",
    entrypoint: 'extract_emails',
    tests: [
      {
        id: 't1',
        description: 'Two addresses in one sentence',
        args: ['ping ops@pyodyssey.dev, then dev@lab.io.'],
        expected: ['ops@pyodyssey.dev', 'dev@lab.io'],
        hidden: false,
      },
      {
        id: 't2',
        description: 'Single address',
        args: ['contact: ada@math.org'],
        expected: ['ada@math.org'],
        hidden: false,
      },
      {
        id: 't3',
        description: 'No address returns an empty list',
        args: ['no one here'],
        expected: [],
        hidden: true,
      },
      {
        id: 't4',
        description: 'Subdomain and country code',
        args: ['ops@mail.co.uk wrote in'],
        expected: ['ops@mail.co.uk'],
        hidden: true,
      },
      {
        id: 't5',
        description: 'Dots and plus signs in the local part',
        args: ['first.last+tag@example.com'],
        expected: ['first.last+tag@example.com'],
        hidden: true,
      },
    ],
    goals: [
      {
        id: 'g1',
        label: 'Import the re module',
        hint: 'import re',
        pattern: 'import\\s+re',
      },
      {
        id: 'g2',
        label: 'Compile the pattern once',
        hint: 'EMAIL = re.compile(...)',
        pattern: 're\\.compile',
      },
      {
        id: 'g3',
        label: 'Return every match',
        hint: 'return EMAIL.findall(text)',
        pattern: 'EMAIL\\.findall',
      },
    ],
    requirements: [
      { label: 're is imported', kind: 'pattern', value: 'import\\s+re' },
      { label: 'The pattern is compiled', kind: 'pattern', value: 're\\.compile' },
      {
        label: 'Both addresses are returned in order',
        kind: 'output',
        value: "['ops@pyodyssey.dev', 'dev@lab.io']",
      },
    ],
    hint: 'findall scans the whole string. Keep the pattern in a module-level constant so it is compiled once.',
    xp: 160,
    coins: 70,
    starLines: 7,
    pythonic: 're\\.compile',
    exerciseType: 'code',
    tieredHints: {
      concept:
        'A regular expression matches text by shape. re.compile returns a reusable pattern object, and findall returns all non-overlapping matches.',
      approach:
        'Compile [chars]+@[chars]+\\.[letters]{2,} once, then return pattern.findall(text) from the function.',
      skeleton: `import re

EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}")


def extract_emails(text: str) -> list:
    return ...
`,
    },
  },
  {
    id: 'r9-5',
    realmId: 9,
    order: 5,
    title: 'Iterator toolkit',
    chip: 'itertools & functools',
    icon: 'refresh',
    scene: 'loops',
    difficulty: 4,
    minutes: 8,
    statement:
      'itertools and functools turn loops you would write by hand into named, tested tools.',
    example: {
      call: 'running_totals([1, 2, 3])',
      result: '[1, 3, 6]',
    },
    task:
      'Write three tools: running_totals(numbers) using accumulate, product_of(numbers) using functools.reduce, and first_seen(items) that keeps the first occurrence order.',
    prompt:
      'Write three tools: running_totals(numbers) using accumulate, product_of(numbers) using functools.reduce, and first_seen(items) that keeps the first occurrence order.',
    toybox: [
      'accumulate walks a sequence and keeps a running total for you.',
      'functools.reduce folds a whole list into one value; dict.fromkeys removes duplicates while keeping order.',
    ],
    underHood: [
      'Both accumulate and reduce return iterators or single values, so wrap accumulate in list() when you need to index or print it.',
      'dict.fromkeys(items) relies on dict insertion order, which Python guarantees since 3.7. A set would lose the original order.',
      'functools.reduce with an explicit initial value (1 for products) keeps the empty case well defined instead of raising TypeError.',
    ],
    starter: `from functools import reduce
from itertools import accumulate


def running_totals(numbers: list) -> list:
    """Return the cumulative total after each number."""
    pass


def product_of(numbers: list) -> int:
    """Return the product of every number, or 1 for an empty list."""
    pass


def first_seen(items: list) -> list:
    """Return items with duplicates removed, in first-seen order."""
    pass
`,
    solution: `from functools import reduce
from itertools import accumulate


def running_totals(numbers: list) -> list:
    return list(accumulate(numbers))


def product_of(numbers: list) -> int:
    return reduce(lambda a, b: a * b, numbers, 1)


def first_seen(items: list) -> list:
    return list(dict.fromkeys(items))


print(running_totals([1, 2, 3]))`,
    expectedOutput: '[1, 3, 6]',
    entrypoint: 'running_totals',
    tests: [
      {
        id: 't1',
        description: 'Running totals of three numbers',
        entrypoint: 'running_totals',
        args: [[1, 2, 3]],
        expected: [1, 3, 6],
        hidden: false,
      },
      {
        id: 't2',
        description: 'Product of three numbers',
        entrypoint: 'product_of',
        args: [[2, 3, 4]],
        expected: 24,
        hidden: false,
      },
      {
        id: 't3',
        description: 'First occurrence order is kept',
        entrypoint: 'first_seen',
        args: [['a', 'b', 'a', 'c', 'b']],
        expected: ['a', 'b', 'c'],
        hidden: true,
      },
      {
        id: 't4',
        description: 'Empty running totals',
        entrypoint: 'running_totals',
        args: [[]],
        expected: [],
        hidden: true,
      },
      {
        id: 't5',
        description: 'Empty product is one',
        entrypoint: 'product_of',
        args: [[]],
        expected: 1,
        hidden: true,
      },
    ],
    goals: [
      {
        id: 'g1',
        label: 'Use accumulate for the running totals',
        hint: 'list(accumulate(numbers))',
        pattern: 'accumulate\\s*\\(\\s*numbers',
      },
      {
        id: 'g2',
        label: 'Use reduce for the product',
        hint: 'reduce(lambda a, b: a * b, numbers, 1)',
        pattern: 'reduce\\s*\\(',
      },
      {
        id: 'g3',
        label: 'Deduplicate with dict.fromkeys',
        hint: 'list(dict.fromkeys(items))',
        pattern: 'dict\\.fromkeys',
      },
    ],
    requirements: [
      { label: 'accumulate produces the running totals', kind: 'pattern', value: 'accumulate' },
      { label: 'reduce folds the product', kind: 'pattern', value: 'reduce\\s*\\(' },
      { label: 'Running totals print correctly', kind: 'output', value: '[1, 3, 6]' },
    ],
    hint: 'accumulate yields values lazily, so wrap it in list(). Give reduce an initial value of 1 so an empty list returns 1.',
    xp: 165,
    coins: 70,
    starLines: 11,
    pythonic: '(accumulate|reduce|fromkeys)',
    exerciseType: 'code',
    tieredHints: {
      concept:
        'accumulate produces a running reduction, while reduce collapses an iterable to a single value. dict.fromkeys preserves insertion order while removing repeats.',
      approach:
        'Return list(accumulate(numbers)); fold with reduce(lambda a, b: a * b, numbers, 1); deduplicate with list(dict.fromkeys(items)).',
      skeleton: `from functools import reduce
from itertools import accumulate


def running_totals(numbers: list) -> list:
    return list(...)


def product_of(numbers: list) -> int:
    return reduce(..., numbers, 1)


def first_seen(items: list) -> list:
    return list(...)
`,
    },
  },
  {
    id: 'r9-6',
    realmId: 9,
    order: 6,
    title: 'Leaderboard ordering',
    chip: 'Sorting & keys',
    icon: 'trophy',
    scene: 'lists',
    difficulty: 4,
    minutes: 7,
    statement:
      'sorted() compares whole items, but real rankings compare named fields in a chosen order.',
    example: {
      call: 'rank_players(players)',
      result: "['ada', 'linus', 'guido']",
    },
    task:
      'Write rank_players(players) that sorts a list of dicts by score descending, then by name ascending, and returns only the names.',
    prompt:
      'Write rank_players(players) that sorts a list of dicts by score descending, then by name ascending, and returns only the names.',
    toybox: [
      'A sort key is the value Python compares; the item itself never has to be comparable.',
      'Negating the score flips that field to descending while the name still sorts ascending.',
    ],
    underHood: [
      'sorted is stable: equal keys keep their original relative order. That is why a second sort can layer on a first one.',
      'A key function runs once per item, which is cheaper than a comparison function called many times.',
      'operator.itemgetter supports one key only; for mixed directions a tuple key with a negated number is clearer than two passes.',
    ],
    starter: `def rank_players(players: list) -> list:
    """Return player names ordered by score desc, then name asc."""
    pass
`,
    solution: `def rank_players(players: list) -> list:
    ordered = sorted(players, key=lambda p: (-p["score"], p["name"]))
    return [p["name"] for p in ordered]


print(rank_players([{"name": "ada", "score": 90}, {"name": "linus", "score": 90}, {"name": "guido", "score": 70}]))`,
    expectedOutput: "['ada', 'linus', 'guido']",
    entrypoint: 'rank_players',
    tests: [
      {
        id: 't1',
        description: 'Tie on score breaks by name',
        args: [
          [
            { name: 'ada', score: 90 },
            { name: 'linus', score: 90 },
            { name: 'guido', score: 70 },
          ],
        ],
        expected: ['ada', 'linus', 'guido'],
        hidden: false,
      },
      {
        id: 't2',
        description: 'Highest score first',
        args: [
          [
            { name: 'low', score: 1 },
            { name: 'high', score: 99 },
          ],
        ],
        expected: ['high', 'low'],
        hidden: false,
      },
      {
        id: 't3',
        description: 'Empty leaderboard',
        args: [[]],
        expected: [],
        hidden: true,
      },
      {
        id: 't4',
        description: 'Negative scores still order correctly',
        args: [
          [
            { name: 'b', score: -5 },
            { name: 'a', score: -1 },
          ],
        ],
        expected: ['a', 'b'],
        hidden: true,
      },
      {
        id: 't5',
        description: 'Three-way tie sorts by name',
        args: [
          [
            { name: 'cara', score: 10 },
            { name: 'abe', score: 10 },
            { name: 'bea', score: 10 },
          ],
        ],
        expected: ['abe', 'bea', 'cara'],
        hidden: true,
      },
    ],
    goals: [
      {
        id: 'g1',
        label: 'Sort with the built-in sorted()',
        hint: 'sorted(players, key=...)',
        pattern: 'sorted\\s*\\(',
      },
      {
        id: 'g2',
        label: 'Use a key lambda over the fields',
        hint: 'key=lambda p: (-p["score"], p["name"])',
        pattern: 'key\\s*=\\s*lambda',
      },
      {
        id: 'g3',
        label: 'Return names in sorted order',
        hint: '[p["name"] for p in ordered]',
        pattern: 'for\\s+p\\s+in\\s+ordered',
      },
    ],
    requirements: [
      { label: 'The list is sorted with a key function', kind: 'pattern', value: 'sorted\\s*\\([\\s\\S]*key\\s*=' },
      { label: 'Ties fall back to the name field', kind: 'pattern', value: 'p\\["name"\\]' },
      {
        label: 'The names print in ranking order',
        kind: 'output',
        value: "['ada', 'linus', 'guido']",
      },
    ],
    hint: 'A tuple key compares left to right: (-score, name) gives descending score and ascending name in one pass.',
    xp: 165,
    coins: 70,
    starLines: 6,
    pythonic: 'sorted\\s*\\(.*key\\s*=',
    exerciseType: 'code',
    tieredHints: {
      concept:
        'sorted(iterable, key=fn) compares the values a key function returns. Tuples compare element by element, so a tuple key can encode several rules.',
      approach:
        'Sort with key=lambda p: (-p["score"], p["name"]) so the score descends and the name ascends, then extract the names.',
      skeleton: `def rank_players(players: list) -> list:
    ordered = sorted(players, key=...)
    return [...]
`,
    },
  },

  {
    id: 'r9-7',
    realmId: 9,
    order: 7,
    title: 'Typed contracts',
    chip: 'Type hints',
    icon: 'sparkles',
    scene: 'functions',
    difficulty: 3,
    minutes: 7,
    statement:
      'Annotations are labels on a function signature: they record what goes in and what comes out, without changing what Python accepts.',
    example: {
      call: 'total_cost([10, 20])',
      result: '30.0',
    },
    task:
      'Write total_cost(prices: list[float], discount: float | None = None) -> float. Sum the prices, apply discount as a fraction when it is given, and round the result to 2 decimals.',
    prompt:
      'Write total_cost(prices: list[float], discount: float | None = None) -> float. Sum the prices, apply discount as a fraction when it is given, and round the result to 2 decimals.',
    toybox: [
      'An annotation is a label, not a guard: Python records it and keeps running.',
      'list[float] and float | None describe the shape of the data for people, editors and type checkers.',
    ],
    underHood: [
      'Annotations are stored at runtime in total_cost.__annotations__; nothing is enforced when the function is called. A wrong type fails later, at the line that uses it.',
      'float | None is the 3.10+ spelling of Optional[float]: a union object that reads as a float or nothing.',
      'Type checkers such as mypy read those same annotations and report mismatches before the code runs, which is where most of their value comes from.',
    ],
    starter: `def total_cost(prices: list[float], discount: float | None = None) -> float:
    """Return the summed prices with an optional fractional discount."""
    pass


print(total_cost([10, 20]))`,
    solution: `def total_cost(prices: list[float], discount: float | None = None) -> float:
    total = sum(prices)
    if discount is None:
        return float(total)
    return round(total * (1 - discount), 2)


print(total_cost([10, 20]))`,
    expectedOutput: '30.0',
    entrypoint: 'total_cost',
    constructs: [
      { id: 'has_annotation', label: 'Annotate the signature', construct: 'annotation' },
    ],
    tests: [
      { id: 't1', description: 'No discount', args: [[10, 20]], expected: 30.0, hidden: false },
      { id: 't2', description: 'Ten percent off', args: [[100], 0.1], expected: 90.0, hidden: false },
      { id: 't3', description: 'Empty cart', args: [[]], expected: 0.0, hidden: true },
      { id: 't4', description: 'Half price', args: [[5], 0.5], expected: 2.5, hidden: true },
      { id: 't5', description: 'Full discount clears the total', args: [[2.5, 2.5], 1.0], expected: 0.0, hidden: true },
    ],
    goals: [
      {
        id: 'g1',
        label: 'Name the function with an annotated signature',
        hint: 'def total_cost(prices: list[float], ...) -> float:',
        pattern: 'def\\s+total_cost\\s*\\(',
      },
      {
        id: 'g2',
        label: 'Mark the discount as optional',
        hint: 'discount: float | None = None',
        pattern: 'discount\\s*:\\s*float\\s*\\|\\s*None',
      },
      {
        id: 'g3',
        label: 'Declare the returned type',
        hint: 'End the signature with -> float.',
        pattern: '->\\s*float',
      },
    ],
    requirements: [
      {
        label: 'The parameters carry annotations',
        kind: 'pattern',
        value: 'def\\s+total_cost\\s*\\([^)]*prices\\s*:\\s*list\\s*\\[\\s*float\\s*\\]',
      },
      { label: 'The return type is annotated', kind: 'pattern', value: '->\\s*float' },
      { label: 'The undiscounted total prints', kind: 'output', value: '30.0' },
    ],
    hint: 'Annotate the parameters and the return, then guard the None case before multiplying by (1 - discount).',
    xp: 170,
    coins: 70,
    starLines: 8,
    pythonic: '->\\s*float',
    exerciseType: 'code',
    tieredHints: {
      concept:
        'A signature like def total_cost(prices: list[float], discount: float | None = None) -> float labels each value. Python stores those labels in __annotations__ and does not enforce them at call time.',
      approach:
        'Sum the prices first. When no discount is supplied, hand back the total as a float; otherwise scale the total by one minus the discount and round it to two decimals.',
      skeleton: `def total_cost(prices: list[float], discount: float | None = None) -> float:
    total = ...
    if discount is None:
        return ...
    return round(..., 2)
`,
    },
    predictQuestion: {
      id: 'pq-r9-7',
      focus: 'types',
      question: 'What does this program print?',
      codeSnippet: 'def double(value: int) -> int:\n    return value * 2\n\n\nprint(double("3"))',
      answer: '33',
      explanation:
        'Annotations are labels, not checks. Python multiplies the string "3" by 2, which repeats it, so the call returns "33". A type checker would flag the argument before the program ran.',
    },
  },
];

const realm9Boss = bossLesson(
  9,
  {
    title: 'Mini-Project: Telemetry Report',
    chip: 'MINI-PROJECT',
    icon: 'layers',
    difficulty: 5,
    minutes: 12,
    statement:
      'A report is where separate tools meet: JSON parsing, a regex for severity, datetime for ordering, and a dict for the summary.',
    example: {
      call: 'build_report(lines)',
      result: '{"earliest": "08:05", "levels": {"ERROR": 1, "INFO": 1}, "total": 2}',
    },
    task:
      'Write build_report(lines) that parses newline-free JSON log records, counts bracketed levels such as [ERROR], and reports the total plus the earliest timestamp as HH:MM.',
    prompt:
      'Build a telemetry report from JSON log records.\n1. Each line is JSON text with an "at" ISO timestamp and a "message".\n2. Skip lines that are not valid JSON.\n3. Count each bracketed level such as [INFO] or [ERROR] found at the start of the message.\n4. Return {"total", "levels", "earliest"} where earliest is the first timestamp as HH:MM, or "" when there are no records.\n\nExamples:\nbuild_report([]) -> {"total": 0, "levels": {}, "earliest": ""}\nbuild_report([\'{"at": "2026-01-02T09:30:00", "message": "[INFO] boot"}\']) -> {"total": 1, "levels": {"INFO": 1}, "earliest": "09:30"}',
    toybox: [
      'Each tool handles one shape of problem: json for structure, re for pattern, datetime for time.',
      'A report is the composition: parse, classify, order, summarise.',
    ],
    underHood: [
      'One try around json.loads per line keeps a single corrupt record from killing the whole report.',
      'Counter is a dict subclass for counting; converting it to dict keeps the return value plain and predictable.',
      'min() on datetimes compares chronologically, while strftime("%H:%M") drops the date when only the clock time matters.',
    ],
    starter: `import json
import re
from collections import Counter
from datetime import datetime

TAG = re.compile(r"\\[([A-Z]+)\\]")


def build_report(lines: list) -> dict:
    """Summarise JSON log lines into total, levels and earliest HH:MM."""
    pass
`,
    solution: `import json
import re
from collections import Counter
from datetime import datetime

TAG = re.compile(r"\\[([A-Z]+)\\]")


def build_report(lines: list) -> dict:
    levels = Counter()
    stamps = []
    for line in lines:
        try:
            record = json.loads(line)
        except (ValueError, TypeError):
            continue
        found = TAG.search(record.get("message", ""))
        if found:
            levels[found.group(1)] += 1
        stamps.append(datetime.fromisoformat(record["at"]))
    earliest = min(stamps).strftime("%H:%M") if stamps else ""
    return {"total": len(stamps), "levels": dict(sorted(levels.items())), "earliest": earliest}


print(json.dumps(build_report(['{"at": "2026-01-02T09:30:00", "message": "[INFO] boot"}', '{"at": "2026-01-02T08:05:00", "message": "[ERROR] disk"}']), sort_keys=True))`,
    expectedOutput: '{"earliest": "08:05", "levels": {"ERROR": 1, "INFO": 1}, "total": 2}',
    exerciseType: 'project',
    isProject: true,
    entrypoint: 'build_report',
    constructs: [
      { id: 'guarded_parse', label: 'Guard json.loads with try/except', construct: 'try' },
    ],
    tests: [
      {
        id: 't1',
        description: 'Two records with different levels',
        args: [
          [
            '{"at": "2026-01-02T09:30:00", "message": "[INFO] boot"}',
            '{"at": "2026-01-02T08:05:00", "message": "[ERROR] disk"}',
          ],
        ],
        expected: { total: 2, levels: { ERROR: 1, INFO: 1 }, earliest: '08:05' },
        hidden: false,
      },
      {
        id: 't2',
        description: 'Empty report',
        args: [[]],
        expected: { total: 0, levels: {}, earliest: '' },
        hidden: false,
      },
      {
        id: 't3',
        description: 'Malformed line is skipped',
        args: [
          [
            '{"at": "2026-01-02T10:00:00", "message": "[WARN] slow"}',
            'not json at all',
          ],
        ],
        expected: { total: 1, levels: { WARN: 1 }, earliest: '10:00' },
        hidden: true,
      },
      {
        id: 't4',
        description: 'Repeated level is counted',
        args: [
          [
            '{"at": "2026-01-02T10:00:00", "message": "[ERROR] one"}',
            '{"at": "2026-01-02T11:00:00", "message": "[ERROR] two"}',
            '{"at": "2026-01-02T12:00:00", "message": "[INFO] three"}',
          ],
        ],
        expected: { total: 3, levels: { ERROR: 2, INFO: 1 }, earliest: '10:00' },
        hidden: true,
      },
      {
        id: 't5',
        description: 'A message without a level still counts in the total',
        args: [['{"at": "2026-01-02T07:15:00", "message": "plain note"}']],
        expected: { total: 1, levels: {}, earliest: '07:15' },
        hidden: true,
      },
    ],
    goals: [
      {
        id: 'g1',
        label: 'Parse each line with json.loads',
        hint: 'record = json.loads(line)',
        pattern: 'json\\.loads',
      },
      {
        id: 'g2',
        label: 'Find the bracketed level',
        hint: 'TAG.search(record.get("message", ""))',
        pattern: 'TAG\\.search',
      },
      {
        id: 'g3',
        label: 'Report the earliest timestamp',
        hint: 'min(stamps).strftime("%H:%M")',
        pattern: 'min\\s*\\(\\s*stamps\\s*\\)',
      },
    ],
    requirements: [
      { label: 'JSON is parsed with a guard', kind: 'pattern', value: 'json\\.loads' },
      { label: 'Levels are counted from the regex match', kind: 'pattern', value: 'levels\\[' },
      {
        label: 'The combined report is correct',
        kind: 'output',
        value: '{"earliest": "08:05", "levels": {"ERROR": 1, "INFO": 1}, "total": 2}',
      },
    ],
    hint: 'Collect timestamps while you count levels, then compute the earliest after the loop so the empty case stays simple.',
    tieredHints: {
      concept:
        'Compose tools: json.loads for structure, a compiled regex for the level tag, datetime for ordering, and a Counter for tallies.',
      approach:
        'Loop the lines, parse each inside try/except, count a match, collect the parsed timestamp. After the loop, pick the minimum timestamp and format it, or return an empty string.',
      skeleton: `import json
import re
from collections import Counter
from datetime import datetime

TAG = re.compile(r"\\[([A-Z]+)\\]")


def build_report(lines: list) -> dict:
    levels = Counter()
    stamps = []
    # parse, count, collect
    return {"total": ..., "levels": ..., "earliest": ...}
`,
    },
    predictQuestion: {
      id: 'pq-r9-boss',
      focus: 'types',
      question: 'What does this program print?',
      codeSnippet: `import json

a = json.loads("{}")
b = json.loads("[]")
print(len(a), len(b), type(a).__name__, type(b).__name__)`,
      answer: '0 0 dict list',
      explanation:
        'An empty JSON object becomes an empty dict and an empty array becomes an empty list. Their lengths are both zero, but the types differ, which is why load_settings checks isinstance(loaded, dict).',
    },
    xp: 400,
    coins: 400,
    starLines: 24,
    pythonic: 'json\\.loads',
  },
  null,
  'strings',
  8,
);

const realm9Trial = ultimateTrial(
  9,
  9,
  {
    title: "The Librarian's Seal",
    badgeName: 'Standard Library Seal',
    badgeIcon: 'orbit',
    intro:
      'Three waves drawn from the shelf itself: JSON metrics, hashtag frequency, and a schedule ordered by real dates. No new syntax — only the tools you now carry.',
    concepts: [
      'Imports',
      'statistics',
      'json',
      'datetime',
      'regular expressions',
      'sorting with keys',
    ],
    rounds: [
      trialRound({
        id: 'r9-trial-1',
        title: 'Wave 1 · Metrics Seal',
        focus: 'json parsing and statistics',
        prompt:
          'parse_metrics(text) receives a JSON array of numbers and returns count, max and mean. Invalid text or an empty array returns {}.',
        starter:
          'import json\nimport statistics\n\n\ndef parse_metrics(text: str) -> dict:\n    """Summarise a JSON array of numbers."""\n    pass\n',
        solution:
          'import json\nimport statistics\n\n\ndef parse_metrics(text: str) -> dict:\n    try:\n        values = json.loads(text)\n    except (ValueError, TypeError):\n        return {}\n    if not isinstance(values, list) or not values:\n        return {}\n    return {"count": len(values), "max": max(values), "mean": round(statistics.mean(values), 2)}\n\n\nprint(json.dumps(parse_metrics("[2, 4, 6]"), sort_keys=True))',
        expectedOutput: '{"count": 3, "max": 6, "mean": 4}',
        entrypoint: 'parse_metrics',
        tests: [
          { id: 't1', description: 'Three numbers', args: ['[2, 4, 6]'], expected: { count: 3, max: 6, mean: 4.0 }, hidden: false },
          { id: 't2', description: 'Broken JSON', args: ['[2, 4'], expected: {}, hidden: false },
          { id: 't3', description: 'Empty array', args: ['[]'], expected: {}, hidden: true },
          { id: 't4', description: 'Single number', args: ['[5]'], expected: { count: 1, max: 5, mean: 5.0 }, hidden: true },
          { id: 't5', description: 'Negative numbers', args: ['[-4, -2]'], expected: { count: 2, max: -2, mean: -3.0 }, hidden: true },
        ],
        hint: 'Parse inside try/except, then reject anything that is not a non-empty list.',
        scene: 'math',
        patterns: [
          { label: 'Parse the JSON text', hint: 'json.loads(text)', pattern: 'json\\.loads' },
          { label: 'Use statistics.mean', hint: 'statistics.mean(values)', pattern: 'statistics\\.mean' },
          { label: 'Guard the empty or invalid case', hint: 'return {} when invalid', pattern: 'return\\s*\\{\\s*\\}' },
        ],
      }),
      trialRound({
        id: 'r9-trial-2',
        title: 'Wave 2 · Tag Frequency',
        focus: 'regular expressions and dict counting',
        prompt:
          'tag_counts(text) counts hashtags case-insensitively, ignores the #, and returns the counts keyed by lowercase tag in alphabetical order.',
        starter:
          'import re\n\n\ndef tag_counts(text: str) -> dict:\n    """Count hashtags, keyed by lowercase tag."""\n    pass\n',
        solution:
          'import re\n\n\ndef tag_counts(text: str) -> dict:\n    counts = {}\n    for tag in re.findall(r"#(\\w+)", text.lower()):\n        counts[tag] = counts.get(tag, 0) + 1\n    return dict(sorted(counts.items()))\n\n\nprint(tag_counts("Ship #Python and #python, plus #SQL"))',
        expectedOutput: "{'python': 2, 'sql': 1}",
        entrypoint: 'tag_counts',
        tests: [
          {
            id: 't1',
            description: 'Case is folded',
            args: ['Ship #Python and #python, plus #SQL'],
            expected: { python: 2, sql: 1 },
            hidden: false,
          },
          {
            id: 't2',
            description: 'No tags',
            args: ['nothing tagged'],
            expected: {},
            hidden: false,
          },
          {
            id: 't3',
            description: 'Digits and underscores survive',
            args: ['#py_3 and #py3'],
            expected: { py3: 1, py_3: 1 },
            hidden: true,
          },
          {
            id: 't4',
            description: 'Repeated tag counted twice',
            args: ['#go #go #go'],
            expected: { go: 3 },
            hidden: true,
          },
        ],
        hint: 'Lowercase the text before findall, then accumulate counts with counts.get(tag, 0) + 1.',
        scene: 'strings',
        patterns: [
          { label: 'Find hashtags with a regex', hint: 're.findall(r"#(\\w+)", …)', pattern: 're\\.findall' },
          { label: 'Fold case before matching', hint: 'text.lower()', pattern: 'text\\.lower' },
          { label: 'Return counts in tag order', hint: 'dict(sorted(counts.items()))', pattern: 'sorted\\s*\\(' },
        ],
      }),
      trialRound({
        id: 'r9-trial-3',
        title: 'Wave 3 · Schedule Seal',
        focus: 'datetime parsing and sorting',
        prompt:
          'schedule(events) sorts records by their "at" ISO timestamp and returns "HH:MM title" strings in that order.',
        starter:
          'from datetime import datetime\n\n\ndef schedule(events: list) -> list:\n    """Return "HH:MM title" strings ordered by timestamp."""\n    pass\n',
        solution:
          'from datetime import datetime\n\n\ndef schedule(events: list) -> list:\n    ordered = sorted(events, key=lambda e: datetime.fromisoformat(e["at"]))\n    slots = []\n    for event in ordered:\n        stamp = datetime.fromisoformat(event["at"]).strftime("%H:%M")\n        slots.append(f"{stamp} {event[\'title\']}")\n    return slots\n\n\nprint(schedule([{"at": "2026-01-02T14:05:00", "title": "deploy"}, {"at": "2026-01-02T09:00:00", "title": "standup"}]))',
        expectedOutput: "['09:00 standup', '14:05 deploy']",
        entrypoint: 'schedule',
        tests: [
          {
            id: 't1',
            description: 'Out-of-order events are sorted',
            args: [
              [
                { at: '2026-01-02T14:05:00', title: 'deploy' },
                { at: '2026-01-02T09:00:00', title: 'standup' },
              ],
            ],
            expected: ['09:00 standup', '14:05 deploy'],
            hidden: false,
          },
          {
            id: 't2',
            description: 'Single event',
            args: [[{ at: '2026-03-04T23:59:00', title: 'late' }]],
            expected: ['23:59 late'],
            hidden: false,
          },
          {
            id: 't3',
            description: 'No events',
            args: [[]],
            expected: [],
            hidden: true,
          },
          {
            id: 't4',
            description: 'Order crosses a day boundary',
            args: [
              [
                { at: '2026-01-03T00:01:00', title: 'after' },
                { at: '2026-01-02T23:59:00', title: 'before' },
              ],
            ],
            expected: ['23:59 before', '00:01 after'],
            hidden: true,
          },
        ],
        hint: 'Sort by the parsed datetime, not by the raw string. Then format each parsed value with strftime("%H:%M").',
        scene: 'loops',
        patterns: [
          { label: 'Parse ISO timestamps', hint: 'datetime.fromisoformat(e["at"])', pattern: 'fromisoformat' },
          { label: 'Sort with a datetime key', hint: 'sorted(events, key=lambda e: …)', pattern: 'sorted\\s*\\(' },
          { label: 'Format the clock time', hint: 'strftime("%H:%M")', pattern: 'strftime' },
        ],
      }),
    ],
  },
  500,
  350,
);

export const realm9: Realm = {
  id: 9,
  key: 'stdlib',
  name: "Toolsmith's Library",
  subtitle: 'The Real World Shelf',
  icon: 'orbit',
  color: '#FF7A18',
  accent: '#F4A261',
  tagline: 'Ship something real with the standard library.',
  lore: 'Imports, JSON, dates, patterns, and iterators: the tools every working Python file uses.',
  unlockXp: 7500,
  lessons: [...realm9Lessons, realm9Boss, realm9Trial],
};
