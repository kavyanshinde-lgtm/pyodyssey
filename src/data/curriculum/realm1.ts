import type { Lesson, Realm } from './types';
import { bossLesson, trialRound, ultimateTrial } from './helpers';

const realm1Lessons: Lesson[] = [
  {
    id: 'r1-1',
    realmId: 1,
    order: 1,
    title: 'The Megaphone',
    chip: 'print()',
    icon: 'code',
    scene: 'primitives',
    difficulty: 1,
    minutes: 4,
    prompt:
      'The console hands your program one line of text. Read it with input() and print it back exactly, on one line. Example: input "Hello, PyOdyssey!" -> stdout Hello, PyOdyssey!',
    statement:
      'print() shows text on the screen. input() catches one line arriving from the console, so the program prints back whatever it was given.',
    example: {
      call: 'input()',
      result: '"Hello, PyOdyssey!"',
    },
    task:
      'Read the line with input(), store it in a variable named line, then print that variable. The line changes between runs, so never type the greeting yourself.',
    toybox: [
      'print() is a megaphone for your computer.',
      'input() is the ear that catches the line arriving from the console.',
    ],
    underHood: [
      'print writes to sys.stdout, a buffered TextIOWrapper around file descriptor 1. The text object it receives is immutable and heap-allocated.',
      'input() reads one line from sys.stdin, drops the trailing newline and returns a str. This console is pre-fed, so every run stays deterministic.',
      'Because stdout is buffered, output can sit in memory until a newline or a flush. That is why print(..., end="") can appear to lag inside long loops.',
    ],
    starter: `# One line arrives from the console.
line = input()
# Print it back exactly as it arrived.
`,
    solution: `line = input()
print(line)
`,
    expectedOutput: 'Hello, PyOdyssey!',
    stdin: ['Hello, PyOdyssey!'],
    tests: [
      {
        id: 't1',
        description: 'Echoes the greeting',
        stdin: ['Hello, PyOdyssey!'],
        expectedOutput: 'Hello, PyOdyssey!',
        hidden: false,
      },
      {
        id: 't2',
        description: 'Echoes a line it has never seen',
        stdin: ['Nova reporting in'],
        expectedOutput: 'Nova reporting in',
        hidden: true,
      },
      {
        id: 't3',
        description: 'Digits arrive as text',
        stdin: ['12 34'],
        expectedOutput: '12 34',
        hidden: true,
      },
    ],
    goals: [
      {
        id: 'g1',
        label: 'Read the line from the console',
        hint: 'Call input() with empty brackets.',
        pattern: 'input\\s*\\(\\s*\\)',
      },
      {
        id: 'g2',
        label: 'Store the line in a variable',
        hint: 'Put line on the left of the equals sign.',
        pattern: 'line\\s*=\\s*input\\s*\\(',
      },
      {
        id: 'g3',
        label: 'Print the line by name',
        hint: 'print(line) — no quotes around the name.',
        pattern: 'print\\s*\\(\\s*line\\s*\\)',
      },
    ],
    requirements: [
      { label: 'input() reads one line', kind: 'pattern', value: 'input\\s*\\(' },
      { label: 'The line is printed by name', kind: 'pattern', value: 'print\\s*\\(\\s*line\\s*\\)' },
      { label: 'The line reaches the terminal', kind: 'output', value: 'Hello, PyOdyssey!' },
    ],
    hint: 'input() hands you the line. Put that variable inside print() so whatever arrives is exactly what appears.',
    xp: 40,
    coins: 20,
    starLines: 3,
    pythonic: 'print\\s*\\(\\s*line\\s*\\)',
    exerciseType: 'code',
    tieredHints: {
      concept:
        'print() writes text to the screen. input() waits for one line from the console and hands it to your program as a string.',
      approach:
        'Catch the incoming line, keep it under a short name, then hand that name to the megaphone so the text comes from the console instead of your typing.',
      skeleton: `line = input()
print(...)
`,
    },
    predictQuestion: {
      id: 'pq-r1-1',
      focus: 'types',
      question: 'What does this program print to standard output?',
      codeSnippet: 'print("3" + "4")\nprint(3 + 4)',
      answer: '34\n7',
      explanation:
        'Quoted digits are strings, so "+" concatenates them into "34". Unquoted digits are integers, producing the arithmetic sum 7.',
    },
  },
  {
    id: 'r1-2',
    realmId: 1,
    order: 2,
    title: 'Labeled Toy Chest',
    chip: 'variables',
    icon: 'box',
    scene: 'primitives',
    difficulty: 1,
    minutes: 4,
    prompt:
      'Two lines arrive from the console: a hero name, then a level. Read them into hero and level, then print the name and the level on separate lines. Example: input "Nova", "7" -> stdout Nova then 7',
    statement: 'Variables store values under a name so they can be reused. Each input() call catches the next line waiting in the console.',
    example: {
      call: 'print(hero)',
      result: 'Nova',
    },
    task:
      'Read the first line into hero and the second into level, then print hero and print level. The console sends new values every run, so store what arrives instead of typing it.',
    toybox: [
      'A variable is a named toy chest.',
      'Put something inside once, then call the chest by name whenever you need it.',
    ],
    underHood: [
      'A Python name is not a box. It is a key in the frame locals bound to a PyObject pointer, and the string itself lives on the heap.',
      'Rebinding a name increments the new object refcount and decrements the old one. At zero, CPython frees the previous object.',
      'Name lookup is an average O(1) dict lookup, then a fast local slot in compiled code. Variables can point at any object because Python is dynamically typed.',
    ],
    starter: `# Two lines arrive: a hero name, then a level.
hero = input()
level = input()
# Print the name, then the level.
`,
    solution: `hero = input()
level = input()
print(hero)
print(level)
`,
    expectedOutput: 'Nova\n7',
    stdin: ['Nova', '7'],
    tests: [
      {
        id: 't1',
        description: 'Prints Nova then 7',
        stdin: ['Nova', '7'],
        expectedOutput: 'Nova\n7',
        hidden: false,
      },
      {
        id: 't2',
        description: 'Prints a different pilot and level',
        stdin: ['Aria', '12'],
        expectedOutput: 'Aria\n12',
        hidden: true,
      },
      {
        id: 't3',
        description: 'Keeps the incoming order',
        stdin: ['Pixel', '3'],
        expectedOutput: 'Pixel\n3',
        hidden: true,
      },
    ],
    goals: [
      {
        id: 'g1',
        label: 'Read the hero name',
        hint: 'Bind the first input() call to hero.',
        pattern: 'hero\\s*=\\s*input\\s*\\(',
      },
      {
        id: 'g2',
        label: 'Read the level into its own variable',
        hint: 'Bind the second input() call to level.',
        pattern: 'level\\s*=\\s*input\\s*\\(',
      },
      {
        id: 'g3',
        label: 'Print both chests in order',
        hint: 'Print hero first, then level.',
        pattern: 'print\\s*\\(\\s*hero\\s*\\)[\\s\\S]*print\\s*\\(\\s*level\\s*\\)',
      },
    ],
    requirements: [
      { label: 'hero is bound to the first line', kind: 'pattern', value: 'hero\\s*=\\s*input\\s*\\(' },
      { label: 'level is bound to the second line', kind: 'pattern', value: 'level\\s*=\\s*input\\s*\\(' },
      { label: 'Both values reach the terminal', kind: 'output', value: 'Nova\n7' },
    ],
    hint: 'Each input() takes the next line. Store the first in hero, the second in level, then print each variable by name.',
    xp: 50,
    coins: 25,
    starLines: 5,
    pythonic: 'print\\s*\\(\\s*level\\s*\\)',
    exerciseType: 'code',
    tieredHints: {
      concept:
        'A variable binds a name to a value. Every input() call consumes the next line waiting in the console, so two calls give you two different values.',
      approach:
        'Catch the name first, then the level underneath it, and show each stored value on its own line.',
      skeleton: `hero = input()
level = ...
print(hero)
print(...)
`,
    },
    predictQuestion: {
      id: 'pq-r1-2',
      focus: 'scope',
      question: 'What is printed after variable reassignment?',
      codeSnippet: 'hero = "Nova"\nhero = "Pixel"\nprint(hero)',
      answer: 'Pixel',
      explanation: 'Variables point to objects. Reassigning hero makes it refer to the new string "Pixel".',
    },
  },
  {
    id: 'r1-3',
    realmId: 1,
    order: 3,
    title: 'Glowing Text Scroll',
    chip: 'strings',
    icon: 'code',
    scene: 'strings',
    difficulty: 1,
    minutes: 4,
    prompt:
      'Read a word from the console into hero, then print its uppercase copy using .upper(). Example: input "nova" -> stdout NOVA',
    statement: 'The .upper() method returns a new uppercase copy of a string; the original stays exactly as it was.',
    example: {
      call: 'print(hero.upper())',
      result: 'NOVA',
    },
    task:
      'Read the word into hero, then print hero.upper(). The console sends a different word each run, so the uppercase copy has to come from the method.',
    toybox: [
      'A string is a glowing scroll of letters.',
      'You cannot scribble on the scroll, but you can print a bright new copy with .upper().',
    ],
    underHood: [
      'str is an immutable sequence of Unicode code points. CPython stores ASCII-only strings compactly, which cuts memory roughly fourfold.',
      's.upper() allocates a brand-new string and leaves the original untouched. That immutability makes strings safely shareable and hashable.',
      'len(s) is O(1) because the length sits in the object header. Repeated concatenation in a loop can degrade to O(n squared).',
    ],
    starter: `# Read the word, then print its uppercase copy.
hero = input()
print(hero)
`,
    solution: `hero = input()
print(hero.upper())
`,
    expectedOutput: 'NOVA',
    stdin: ['nova'],
    tests: [
      {
        id: 't1',
        description: 'nova becomes NOVA',
        stdin: ['nova'],
        expectedOutput: 'NOVA',
        hidden: false,
      },
      {
        id: 't2',
        description: 'A different word is folded too',
        stdin: ['pilot'],
        expectedOutput: 'PILOT',
        hidden: true,
      },
      {
        id: 't3',
        description: 'Digits and dashes survive untouched',
        stdin: ['Nova-7'],
        expectedOutput: 'NOVA-7',
        hidden: true,
      },
    ],
    goals: [
      {
        id: 'g1',
        label: 'Read the word into hero',
        hint: 'Bind input() to hero.',
        pattern: 'hero\\s*=\\s*input\\s*\\(',
      },
      {
        id: 'g2',
        label: 'Use the .upper() method',
        hint: 'Strings carry tools called methods, like .upper().',
        pattern: '\\.\\s*upper\\s*\\(',
      },
      {
        id: 'g3',
        label: 'Print the transformed scroll',
        hint: 'print(hero.upper())',
        pattern: 'print\\s*\\(\\s*hero\\s*\\.\\s*upper\\s*\\(\\s*\\)\\s*\\)',
      },
    ],
    requirements: [
      { label: 'The .upper() method is used', kind: 'pattern', value: '\\.\\s*upper\\s*\\(' },
      { label: 'The uppercase copy is printed', kind: 'output', value: 'NOVA' },
      { label: 'The source text is never typed in caps', kind: 'forbid', value: '["\']NOVA["\']' },
    ],
    hint: 'Strings can transform themselves. Read the word, then print the copy the method hands back.',
    xp: 55,
    coins: 25,
    starLines: 3,
    pythonic: '\\.\\s*upper\\s*\\(',
    exerciseType: 'code',
    tieredHints: {
      concept:
        'Methods are functions attached to objects. Calling .upper() on a string returns a new string with every letter converted to uppercase.',
      approach:
        'Catch the word from the console, then show the uppercase copy the method returns instead of the original.',
      skeleton: `hero = input()
print(hero....())
`,
    },
    predictQuestion: {
      id: 'pq-r1-3',
      focus: 'mutation',
      question: 'What is printed after calling .upper() without reassigning?',
      codeSnippet: 'msg = "hello"\nmsg.upper()\nprint(msg)',
      options: ['hello', 'HELLO', 'None', 'Error'],
      answer: 'hello',
      explanation: 'Strings in Python are immutable. msg.upper() returns a new string but does NOT alter msg unless reassigned.',
    },
  },
  {
    id: 'r1-4',
    realmId: 1,
    order: 4,
    title: 'Magic Name Tag',
    chip: 'f-strings',
    icon: 'code',
    scene: 'strings',
    difficulty: 2,
    minutes: 5,
    prompt:
      'Read a name, then a level, from the console. Print "Pilot <name> is level <level>" with one f-string. Example: input "Nova", "7" -> stdout Pilot Nova is level 7',
    statement: 'An f-string embeds variables directly inside string quotes using curly braces.',
    example: {
      call: 'print(f"Pilot {name} is level {level}")',
      result: 'Pilot Nova is level 7',
    },
    task:
      'Read name, then level, then print one f-string that places {name} and {level} inside the tag. Both values change between runs.',
    toybox: [
      'An f-string is a magic name tag.',
      'Put an f before the quotes, then drop variables inside curly braces and they appear on the tag.',
    ],
    underHood: [
      'f-strings compile into bytecode that evaluates each {expression} and joins it with the surrounding constants. They are not a runtime format() call.',
      'The FORMAT_VALUE opcode calls __format__ on each object. Debug syntax f"{value=}" even emits the literal name and equals sign at compile time.',
      'Parsing happens once, at compile time. Prefer f-strings over repeated concatenation, which allocates intermediate strings.',
    ],
    starter: `name = input()
level = input()
# Add f before the quote, then use {name} and {level} in the text.
print("Pilot ... is level ...")
`,
    solution: `name = input()
level = input()
print(f"Pilot {name} is level {level}")
`,
    expectedOutput: 'Pilot Nova is level 7',
    stdin: ['Nova', '7'],
    tests: [
      {
        id: 't1',
        description: 'Nova at level 7',
        stdin: ['Nova', '7'],
        expectedOutput: 'Pilot Nova is level 7',
        hidden: false,
      },
      {
        id: 't2',
        description: 'A different pilot and level',
        stdin: ['Aria', '12'],
        expectedOutput: 'Pilot Aria is level 12',
        hidden: true,
      },
      {
        id: 't3',
        description: 'The tag follows the incoming values',
        stdin: ['Pixel', '3'],
        expectedOutput: 'Pilot Pixel is level 3',
        hidden: true,
      },
    ],
    goals: [
      {
        id: 'g1',
        label: 'Use an f-string',
        hint: 'Put f directly before the opening quote.',
        pattern: 'f["\']',
      },
      {
        id: 'g2',
        label: 'Drop name into curly braces',
        hint: 'Inside the string, write {name}.',
        pattern: '\\{\\s*name\\s*\\}',
      },
      {
        id: 'g3',
        label: 'Drop level into curly braces',
        hint: 'Inside the string, write {level}.',
        pattern: '\\{\\s*level\\s*\\}',
      },
    ],
    requirements: [
      { label: 'An f-string is used', kind: 'pattern', value: 'f["\'].*\\{' },
      { label: 'Both variables are interpolated', kind: 'pattern', value: '\\{\\s*name\\s*\\}.*\\{\\s*level\\s*\\}' },
      { label: 'The full tag is printed', kind: 'output', value: 'Pilot Nova is level 7' },
    ],
    hint: 'Read both values, then let the f-string fill in {name} and {level}. The tag must follow whatever arrives.',
    xp: 65,
    coins: 30,
    starLines: 4,
    pythonic: 'f["\']',
    exerciseType: 'code',
    tieredHints: {
      concept:
        'An f-string evaluates the names inside curly braces at runtime and joins them with the surrounding text into one new string.',
      approach:
        'Catch the name, then the level, and build the whole tag with a single f-string so the console values slot into place.',
      skeleton: `name = input()
level = input()
print(f"Pilot {...} is level {...}")
`,
    },
    predictQuestion: {
      id: 'pq-r1-4',
      focus: 'logic',
      question: 'What is printed by this f-string evaluation?',
      codeSnippet: 'x = 3\ny = 4\nprint(f"{x} * {y} = {x * y}")',
      answer: '3 * 4 = 12',
      explanation: 'Expressions inside {} in f-strings are evaluated at runtime, while text outside is printed verbatim.',
    },
  },
  {
    id: 'r1-5',
    realmId: 1,
    order: 5,
    title: 'Weighted Math Blocks',
    chip: 'def',
    icon: 'code',
    scene: 'math',
    difficulty: 2,
    minutes: 6,
    prompt: 'Write a function add_boost(level, boost) that returns level + boost, then print add_boost(7, 3). Examples: add_boost(7, 3) -> 10, stdout -> 10',
    statement: 'A function is a named block of code you write once and reuse. def names it, the brackets list its inputs, and return hands the answer back to whoever called it.',
    example: {
      call: 'add_boost(7, 3)',
      result: '10',
    },
    task: 'Write def add_boost(level, boost) whose body is return level + boost. Then print add_boost(7, 3). Read the starter line by line: def names it, the colon opens the body, return gives the answer.',
    toybox: [
      'A function is a machine you build from weighted blocks.',
      'Build it once with def, feed it numbers, and return sends the result back out.',
    ],
    underHood: [
      'Calling a function pushes a new frame that holds its locals. Arguments bind the parameter names (level, boost) inside that frame; the frame pops when return runs.',
      'The annotations level: int and -> int are stored in __annotations__ and never enforced at runtime. They are documentation, not checks.',
      'A function without return hands back None. return is not print: it ends the call and passes a value back to the caller.',
    ],
    starter: '# def names the function, the colon opens its body, return hands the answer back.\ndef add_boost(level: int, boost: int) -> int:\n    """Return level plus boost."""\n    pass\n\nprint(add_boost(7, 3))\n',
    solution: 'def add_boost(level: int, boost: int) -> int:\n    return level + boost\n\nprint(add_boost(7, 3))',
    expectedOutput: '10',
    entrypoint: 'add_boost',
    tests: [
      { id: 't1', description: '7 plus 3', args: [7, 3], expected: 10, hidden: false },
      { id: 't2', description: '1 plus 2', args: [1, 2], expected: 3, hidden: false },
      { id: 't3', description: 'Zero boost', args: [0, 0], expected: 0, hidden: true },
      { id: 't4', description: 'Negative boost', args: [-5, 5], expected: 0, hidden: true },
      { id: 't5', description: 'Large level', args: [100, 1], expected: 101, hidden: true },
    ],
    exerciseType: 'code',
    tieredHints: {
      concept: 'def creates a function. Its brackets list parameters, which are names for the values you pass in. return sends a value back to the caller.',
      approach: 'Inside add_boost, return the sum of the two parameters. Then call the function from a print().',
      skeleton: 'def add_boost(level: int, boost: int) -> int:\n    return level + ...\n\nprint(add_boost(7, 3))',
      solution: 'def add_boost(level: int, boost: int) -> int:\n    return level + boost\n\nprint(add_boost(7, 3))',
    },
    predictQuestion: {
      id: 'pq-r1-5',
      focus: 'types',
      question: 'What is printed when a function forgets to return a value?',
      codeSnippet: 'def add_boost(level, boost):\n    total = level + boost\n\nprint(add_boost(7, 3))',
      answer: 'None',
      explanation: 'Without a return statement, Python hands back None. Computing total is not enough; return is what sends the value to the caller.',
    },
    goals: [
      {
        id: 'g1',
        label: 'Name the function with def',
        hint: 'Start the line with def, then the function name and brackets.',
        pattern: '\\bdef\\s+add_boost\\s*\\(',
      },
      {
        id: 'g2',
        label: 'Hand the answer back with return',
        hint: 'Inside the body, write return followed by the sum.',
        pattern: '\\breturn\\b',
      },
      {
        id: 'g3',
        label: 'Add the two parameters',
        hint: 'level + boost adds whatever numbers were passed in.',
        pattern: 'level\\s*\\+\\s*boost',
      },
    ],
    requirements: [
      { label: 'The function is defined', kind: 'pattern', value: '\\bdef\\s+add_boost\\s*\\(' },
      { label: 'A return statement is used', kind: 'pattern', value: '\\breturn\\b' },
      { label: '10 is printed', kind: 'output', value: '10' },
    ],
    hint: 'level + boost adds the two inputs. return sends that total back, so print(add_boost(7, 3)) prints 10.',
    xp: 65,
    coins: 30,
    starLines: 5,
  },
  {
    id: 'r1-6',
    realmId: 1,
    order: 6,
    title: 'The Listening Tube',
    chip: 'input()',
    icon: 'terminal',
    scene: 'input',
    difficulty: 2,
    minutes: 5,
    prompt: 'Prompt for a name using input("Pilot name: ") and print the formatted welcome message "Welcome, <name>!". Example: input "Nova" -> stdout "Welcome, Nova!".',
    statement:
      'The input() function pauses execution and reads a line from standard input as text. Earlier lessons read a bare line; the argument you pass here is a prompt printed before it waits.',
    example: {
      call: 'input("Pilot name: ")',
      result: '"Welcome, Nova!"',
    },
    task: 'Prompt for a name using input("Pilot name: ") and print the message "Welcome, <name>!".',
    toybox: [
      'input() is a listening tube.',
      'Whatever someone types tumbles through it, and your program catches it as text.',
    ],
    underHood: [
      'input(prompt) writes the prompt to stdout, flushes it, then awaits a line from stdin. The trailing newline is stripped and a str is returned.',
      'In this toybox the stdin tube is pre-fed so runs stay deterministic. In a real process, blocking input() suspends the thread until file descriptor 0 is ready.',
      'Every value returned by input is a string. Convert with int() or float() before arithmetic; the conversion can raise ValueError.',
    ],
    starter: '# The tube is listening.\nname = input("Pilot name: ")\n# Welcome them.\n',
    solution: 'name = input("Pilot name: ")\nprint(f"Welcome, {name}!")',
    expectedOutput: 'Welcome, Nova!',
    tests: [
      { id: 't1', description: 'Greeting with Nova', stdin: ['Nova'], expectedOutput: 'Welcome, Nova!', hidden: false },
      { id: 't2', description: 'Greeting with Aria', stdin: ['Aria'], expectedOutput: 'Welcome, Aria!', hidden: true },
    ],
    exerciseType: 'code',
    tieredHints: {
      concept: 'input() pauses execution and reads a line from standard input, returning it as a string.',
      approach: 'Take the captured name variable and interpolate it inside an f-string: f"Welcome, {name}!".',
      skeleton: 'name = input("Pilot name: ")\nprint(f"Welcome, {...}!")',
      solution: 'name = input("Pilot name: ")\nprint(f"Welcome, {name}!")',
    },
    predictQuestion: {
      id: 'pq-r1-6',
      focus: 'types',
      question: 'What is the type of the value returned by input()?',
      codeSnippet: 'val = input()\nprint(type(val) == str)',
      options: ['True', 'False', 'None', 'Error'],
      answer: 'True',
      explanation: 'input() always returns a string (str), even if the user types numbers. Arithmetic requires explicit int() or float() conversion.',
    },
    goals: [
      {
        id: 'g1',
        label: 'Catch the input value',
        hint: 'name = input("Pilot name: ")',
        pattern: 'input\\s*\\(',
      },
      {
        id: 'g2',
        label: 'Store the answer in name',
        hint: 'Assign the input() result to name.',
        pattern: 'name\\s*=\\s*input\\s*\\(',
      },
      {
        id: 'g3',
        label: 'Welcome the pilot',
        hint: 'Use an f-string: f"Welcome, {name}!"',
        pattern: 'Welcome,\\s*\\{\\s*name\\s*\\}',
      },
    ],
    requirements: [
      { label: 'input() reads the pipe', kind: 'pattern', value: 'input\\s*\\(' },
      { label: 'The welcome message is printed', kind: 'output', value: 'Welcome, Nova!' },
      { label: 'The name is interpolated, not glued', kind: 'pattern', value: 'f["\'].*\\{\\s*name\\s*\\}' },
    ],
    hint: 'input() gives you a string. Put that variable inside an f-string to build the welcome.',
    xp: 70,
    coins: 30,
    starLines: 2,
    stdin: ['Nova'],
    pythonic: 'f["\']',
  },
  {
    id: 'r1-7',
    realmId: 1,
    order: 7,
    title: 'The Shrink Ray',
    chip: 'typecasting',
    icon: 'sparkles',
    scene: 'primitives',
    difficulty: 2,
    minutes: 5,
    prompt: 'Convert the string "12" to an integer using int(), add 8, and print the calculated integer result. Example: int("12") + 8 -> 20.',
    statement: 'The int() function converts a string of digits into a real integer.',
    example: {
      call: 'shrink_ray("12", 8)',
      result: '20',
    },
    task: 'Define shrink_ray(text, boost=8) that converts text with int() and adds boost. Then cast text = "12" and print(int(text) + 8).',
    toybox: [
      'Typecasting is a shape-shifting ray.',
      'It turns one kind of thing into another, like text "12" into the number 12.',
    ],
    underHood: [
      'int("12") parses the Unicode string, producing a new PyLong. It does not mutate the string. Invalid digits raise ValueError with a readable message.',
      'Python is strongly typed: "12" + 8 raises TypeError. Conversions are explicit, which prevents silent data corruption.',
      'bool is a subclass of int; True == 1. int() truncates floats toward zero, while round() uses banker\'s rounding at exact halves.',
    ],
    starter: 'def shrink_ray(text: str, boost: int = 8) -> int:\n    """Cast text to int and add boost."""\n    pass\n\ntext = "12"\nprint(int(text) + 8)\n',
    solution: 'def shrink_ray(text: str, boost: int = 8) -> int:\n    return int(text) + boost\n\ntext = "12"\nprint(int(text) + 8)',
    expectedOutput: '20',
    entrypoint: 'shrink_ray',
    tests: [
      { id: 't1', description: 'Converts 12 and adds 8', args: ['12', 8], expected: 20, hidden: false },
      { id: 't2', description: 'Converts 5 and adds 10', args: ['5', 10], expected: 15, hidden: false },
      { id: 't3', description: 'Zero values', args: ['0', 0], expected: 0, hidden: true },
      { id: 't4', description: 'Large values', args: ['100', 25], expected: 125, hidden: true },
      { id: 't5', description: 'Negative values', args: ['-4', 10], expected: 6, hidden: true },
    ],
    exerciseType: 'code',
    tieredHints: {
      concept: 'Python does not allow adding strings and numbers directly. int(string) converts string digits to an integer.',
      approach: 'Convert text to an integer with int() and add the boost value, then print the result.',
      skeleton: 'def shrink_ray(text: str, boost: int = 8) -> int:\n    return int(...) + ...\n\ntext = "12"\nprint(int(text) + 8)',
      solution: 'def shrink_ray(text: str, boost: int = 8) -> int:\n    return int(text) + boost\n\ntext = "12"\nprint(int(text) + 8)',
    },
    predictQuestion: {
      id: 'pq-r1-7',
      focus: 'types',
      question: 'What is printed when adding converted strings vs raw strings?',
      codeSnippet: 'a = "10"\nb = "20"\nprint(int(a) + int(b))\nprint(a + b)',
      answer: '30\n1020',
      explanation: 'int(a) + int(b) performs numeric addition: 10 + 20 = 30. Raw strings a + b concatenate characters: "1020".',
    },
    goals: [
      {
        id: 'g1',
        label: 'Call int() on the text',
        hint: 'int(text) turns the scroll into a number.',
        pattern: 'int\\s*\\(\\s*text\\s*\\)',
      },
      {
        id: 'g2',
        label: 'Add 8 to the number',
        hint: 'Use number + 8.',
        pattern: '\\+\\s*8',
      },
      {
        id: 'g3',
        label: 'Print the final value',
        hint: 'Wrap the whole expression in print().',
        pattern: 'print\\s*\\([^\\n]*\\+\\s*8',
      },
    ],
    requirements: [
      { label: 'int() conversion is present', kind: 'pattern', value: 'int\\s*\\(' },
      { label: 'Arithmetic happens after conversion', kind: 'pattern', value: '\\+\\s*8' },
      { label: '20 is printed', kind: 'output', value: '20' },
    ],
    hint: 'Cast first, then do math: int(text) + 8. Python will not add text and numbers.',
    xp: 75,
    coins: 35,
    starLines: 5,
  },
];

const realm1Boss = bossLesson(
  1,
  {
    title: 'Mini-Project: Hero Card Generator',
    chip: 'MINI-PROJECT',
    icon: 'code',
    difficulty: 5,
    minutes: 8,
    prompt:
      'Build a hero card generator with two cooperating functions:\n1. compute_power(level: int, boost: int = 0) -> int: returns level * 10 + boost.\n2. format_card(name: str, level: int, power: int) -> str: returns f"{name} | LEVEL {level} | POWER {power}".\nThen print format_card("Nova", 7, compute_power(7)).\n\nExamples:\ncompute_power(7) -> 70\ncompute_power(5, 15) -> 65\nformat_card("Nova", 7, 70) -> "Nova | LEVEL 7 | POWER 70"',
    statement: 'A mini-project combines multiple modular functions to solve a complete problem.',
    example: {
      call: 'format_card("Nova", 7, compute_power(7))',
      result: '"Nova | LEVEL 7 | POWER 70"',
    },
    task: 'Build compute_power(level, boost=0) and format_card(name, level, power), then print the card for Nova.',
    toybox: [
      'A mini-project combines multiple modular functions to solve a complete problem.',
      'Define each function with clear inputs and outputs, then connect them together.',
    ],
    underHood: [
      'Multi-function architecture promotes modularity and testability. Each function has a single responsibility.',
      'Default arguments (boost=0) are evaluated once at function definition time. Integers are immutable, so default 0 is completely safe.',
      'Testing tests both individual unit behavior and end-to-end integration.',
    ],
    starter:
      'def compute_power(level: int, boost: int = 0) -> int:\n    """Calculate power from level and boost."""\n    pass\n\ndef format_card(name: str, level: int, power: int) -> str:\n    """Format card status string."""\n    pass\n\nname = "Nova"\nlevel = 7\npower = compute_power(level)\nprint(format_card(name, level, power))\n',
    solution:
      'def compute_power(level: int, boost: int = 0) -> int:\n    return level * 10 + boost\n\ndef format_card(name: str, level: int, power: int) -> str:\n    return f"{name} | LEVEL {level} | POWER {power}"\n\nname = "Nova"\nlevel = 7\npower = compute_power(level)\nprint(format_card(name, level, power))',
    expectedOutput: 'Nova | LEVEL 7 | POWER 70',
    exerciseType: 'project',
    isProject: true,
    constructs: [
      { id: 'has_def', label: 'Define both functions', construct: 'def' },
      { id: 'has_fstring', label: 'Format string using an f-string', construct: 'fstring' },
    ],
    tests: [
      { id: 't1', description: 'compute_power standard', entrypoint: 'compute_power', args: [7], expected: 70, hidden: false },
      { id: 't2', description: 'compute_power with boost', entrypoint: 'compute_power', args: [5, 15], expected: 65, hidden: false },
      { id: 't3', description: 'compute_power zero level', entrypoint: 'compute_power', args: [0], expected: 0, hidden: true },
      { id: 't4', description: 'format_card standard', entrypoint: 'format_card', args: ['Nova', 7, 70], expected: 'Nova | LEVEL 7 | POWER 70', hidden: false },
      { id: 't5', description: 'format_card alternative pilot', entrypoint: 'format_card', args: ['Aria', 12, 120], expected: 'Aria | LEVEL 12 | POWER 120', hidden: true },
      { id: 't6', description: 'Integration stdout', expectedOutput: 'Nova | LEVEL 7 | POWER 70', hidden: true },
    ],
    tieredHints: {
      concept: 'Functions encapsulate reusable tasks. One function calculates the math, and the second formats the display.',
      approach: 'In compute_power, compute and return the level scaled by 10 plus boost. In format_card, format the name, level, and power separated by vertical bars.',
      skeleton: 'def compute_power(level: int, boost: int = 0) -> int:\n    return level * 10 + boost\n\ndef format_card(name: str, level: int, power: int) -> str:\n    return f"{name} | LEVEL {level} | POWER {power}"',
      solution: 'def compute_power(level: int, boost: int = 0) -> int:\n    return level * 10 + boost\n\ndef format_card(name: str, level: int, power: int) -> str:\n    return f"{name} | LEVEL {level} | POWER {power}"\n\nname = "Nova"\nlevel = 7\npower = compute_power(level)\nprint(format_card(name, level, power))',
    },
    predictQuestion: {
      id: 'pq-r1-boss',
      focus: 'scope',
      question: 'What is the output of this function call with default arguments?',
      codeSnippet: 'def power(lvl, boost=5):\n    return lvl * 10 + boost\n\nprint(power(3))\nprint(power(3, 20))',
      answer: '35\n50',
      explanation: 'When boost is omitted, default 5 is used: 3*10 + 5 = 35. When supplied as 20, 3*10 + 20 = 50.',
    },
    goals: [
      {
        id: 'g1',
        label: 'Define compute_power',
        hint: 'def compute_power(level, boost=0):',
        pattern: 'def\\s+compute_power',
      },
      {
        id: 'g2',
        label: 'Define format_card',
        hint: 'def format_card(name, level, power):',
        pattern: 'def\\s+format_card',
      },
      {
        id: 'g3',
        label: 'Print the formatted hero card',
        hint: 'print(format_card(name, level, power))',
        pattern: 'print\\s*\\(\\s*format_card',
      },
    ],
    requirements: [
      {
        label: 'compute_power function defined',
        kind: 'pattern',
        value: 'def\\s+compute_power',
      },
      {
        label: 'format_card function defined',
        kind: 'pattern',
        value: 'def\\s+format_card',
      },
      {
        label: 'Boss line is printed exactly',
        kind: 'output',
        value: 'Nova | LEVEL 7 | POWER 70',
      },
    ],
    hint: 'Define both functions, then call format_card with name, level, and power.',
    xp: 180,
    coins: 120,
    starLines: 10,
    pythonic: 'f["\']',
  },
  {
    name: 'Glitch Gremlin',
    epithet: 'Devourer of Semicolons',
    portrait: 'gremlin',
    maxHp: 100,
    color: '#FF2A85',
    accent: '#00F5D4',
    taunt: 'Your syntax is crunchy. I LIKE CRUNCHY.',
    lootName: 'Glitch Crown',
    lootIcon: 'crown',
  },
  'primitives',
  8,
);

const realm1Trial = ultimateTrial(
  1,
  9,
  {
    title: 'The Toybox Gauntlet',
    badgeName: 'Toybox Seal',
    badgeIcon: 'box',
    intro:
      'Three waves. Variables, strings, maths, input, and typecasting. Prove the toybox is fully wired before you leave.',
    concepts: ['Variables & binding', 'Strings & .upper()', 'f-strings', 'Arithmetic, // and %', 'input()', 'Typecasting'],
    rounds: [
      trialRound({
        id: 'r1-trial-1',
        title: 'Wave 1 · Signal Recall',
        focus: 'Variables, strings, and multiplication',
        prompt:
          'Bind hero to "Nova" and level to 7. Print hero.upper(), then print level * 10.',
        starter:
          'def format_signal(hero: str = "Nova", level: int = 7) -> list:\n    # return [hero.upper(), level * 10]\n    pass\n\nhero = "Nova"\nlevel = 7\nprint(hero.upper())\nprint(level * 10)\n',
        solution: 'def format_signal(hero: str = "Nova", level: int = 7) -> list:\n    return [hero.upper(), level * 10]\n\nhero = "Nova"\nlevel = 7\nprint(hero.upper())\nprint(level * 10)',
        expectedOutput: 'NOVA\n70',
        entrypoint: 'format_signal',
        tests: [
          { id: 't1', description: 'Nova level 7', args: ['Nova', 7], expected: ['NOVA', 70], hidden: false },
          { id: 't2', description: 'Echo level 3', args: ['Echo', 3], expected: ['ECHO', 30], hidden: false },
          { id: 't3', description: 'Orion level 0', args: ['Orion', 0], expected: ['ORION', 0], hidden: true },
        ],
        hint: 'Strings have .upper(). Numbers use *. Keep the two print calls on separate lines.',
        scene: 'strings',
        patterns: [
          { label: 'Bind hero to "Nova"', hint: 'hero = "Nova"', pattern: 'hero\\s*=\\s*["\']Nova["\']' },
          { label: 'Use .upper() on hero', hint: 'hero.upper()', pattern: 'hero\\s*\\.\\s*upper\\s*\\(' },
          { label: 'Multiply level by 10', hint: 'level * 10', pattern: 'level\\s*\\*\\s*10' },
        ],
      }),
      trialRound({
        id: 'r1-trial-2',
        title: 'Wave 2 · Listening & Sharing',
        focus: 'input(), floor division, and modulo',
        prompt:
          'Read a pilot name from the input pipe. Split 7 apples between 2 friends. Print one line: Nova gets 3 each, 1 left',
        starter:
          'def split_apples(name: str = "Nova", apples: int = 7, friends: int = 2) -> str:\n    pass\n\nname = input("Name: ")\napples = 7\nfriends = 2\nprint(split_apples(name, apples, friends))\n',
        solution:
          'def split_apples(name: str = "Nova", apples: int = 7, friends: int = 2) -> str:\n    return f"{name} gets {apples // friends} each, {apples % friends} left"\n\nname = input("Name: ")\napples = 7\nfriends = 2\nprint(split_apples(name, apples, friends))',
        expectedOutput: 'Nova gets 3 each, 1 left',
        entrypoint: 'split_apples',
        tests: [
          { id: 't1', description: 'Nova 7 apples 2 friends', args: ['Nova', 7, 2], expected: 'Nova gets 3 each, 1 left', hidden: false },
          { id: 't2', description: 'Echo 10 apples 3 friends', args: ['Echo', 10, 3], expected: 'Echo gets 3 each, 1 left', hidden: false },
          { id: 't3', description: 'Aster 8 apples 4 friends', args: ['Aster', 8, 4], expected: 'Aster gets 2 each, 0 left', hidden: true },
          { id: 't4', description: 'Orion 5 apples 2 friends', args: ['Orion', 5, 2], expected: 'Orion gets 2 each, 1 left', hidden: true },
        ],
        hint: 'Whole shares use //. Leftovers use %. Drop both into the f-string.',
        scene: 'input',
        stdin: ['Nova'],
        patterns: [
          { label: 'Catch input()', hint: 'name = input("Name: ")', pattern: 'name\\s*=\\s*input\\s*\\(' },
          { label: 'Use floor division //', hint: 'apples // friends', pattern: 'apples\\s*//\\s*friends' },
          { label: 'Use modulo %', hint: 'apples % friends', pattern: 'apples\\s*%\\s*friends' },
        ],
      }),
      trialRound({
        id: 'r1-trial-3',
        title: 'Wave 3 · Shrink Ray Finale',
        focus: 'Typecasting and the final name tag',
        prompt:
          'Cast age_text to an integer. Multiply age by 5. Print PILOT 12 · POWER 60 using an f-string.',
        starter:
          'def format_pilot(age_text: str = "12") -> str:\n    pass\n\nage_text = "12"\nprint(format_pilot(age_text))\n',
        solution:
          'def format_pilot(age_text: str = "12") -> str:\n    age = int(age_text)\n    power = age * 5\n    return f"PILOT {age_text} · POWER {power}"\n\nage_text = "12"\nprint(format_pilot(age_text))',
        expectedOutput: 'PILOT 12 · POWER 60',
        entrypoint: 'format_pilot',
        tests: [
          { id: 't1', description: 'Age 12', args: ['12'], expected: 'PILOT 12 · POWER 60', hidden: false },
          { id: 't2', description: 'Age 20', args: ['20'], expected: 'PILOT 20 · POWER 100', hidden: false },
          { id: 't3', description: 'Age 0', args: ['0'], expected: 'PILOT 0 · POWER 0', hidden: true },
          { id: 't4', description: 'Age 9', args: ['9'], expected: 'PILOT 9 · POWER 45', hidden: true },
        ],
        hint: 'int(age_text) makes a number. Then age * 5. The f-string interpolates both values.',
        scene: 'primitives',
        patterns: [
          { label: 'Cast with int()', hint: 'age = int(age_text)', pattern: 'int\\s*\\(\\s*age_text\\s*\\)' },
          { label: 'Compute power from age', hint: 'power = age * 5', pattern: 'power\\s*=\\s*age\\s*\\*\\s*5' },
          { label: 'Interpolate both values', hint: 'f"PILOT {age_text} · POWER {power}"', pattern: 'f["\'][^"\']*\\{age_text\\}[^"\']*\\{power\\}' },
        ],
      }),
    ],
  },
  320,
  220,
);

export const realm1: Realm = {
  id: 1,
  key: 'toybox',
  name: 'The Toybox',
  subtitle: 'First Sparks',
  icon: 'box',
  color: '#00F5D4',
  accent: '#FF2A85',
  tagline: 'Make the machine speak.',
  lore: 'A warm workshop of crates, scrolls, and one very loud megaphone.',
  unlockXp: 0,
  lessons: [...realm1Lessons, realm1Boss, realm1Trial],
};
