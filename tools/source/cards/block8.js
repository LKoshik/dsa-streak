// DSA Streak flashcards, BLOCK 8: Bit Manipulation + Greedy. 27 cards (#150 to #176).
//   Bit Manipulation #150 to #162 (group "BIT"), Greedy #163 to #176 (group "GRD").
//   #149 (Introduction to Bits and Tricks) is a theory entry and is skipped on purpose.
// Same deck format as blocks 1 to 7. Pure data, no UI. Card id = sheet problem number.
// NEW templates: T12 (bit tricks), T13 (sort by a key, then take greedily), T14 (intervals), T15 (greedy reach).
// LOAD ORDER: after block7.js (it only adds new templates, it does not patch old ones).
// Conventions: bits count from 0 at the right. "k" and "N" count from 1.
// Every algorithm here was run against a brute force on thousands of random inputs; all traces come from those runs.
// Several sheet names do not say which version of the problem is meant: see the "check" note on those cards.
(function () {
  window.DSA_DECK = window.DSA_DECK || { templates: [], cards: [] };

  // ---------- new templates ----------
  window.DSA_DECK.templates.push(...[

    {
      id: "T12",
      name: "Bit tricks (XOR cancels, n & (n − 1), n & −n)",
      block: 8,
      members: [152, 153, 154, 155, 156, 157, 158, 159, 161, 162],
      useWhen: "The question is about the bits of numbers: count them, test them, find the odd one out, or list all in / out choices. A few small facts do almost all the work.",
      pseudo: [
        "x ^ x = 0,   x ^ 0 = x          // XOR cancels equal numbers, and the order does not matter",
        "n & (n - 1)                     // removes the lowest 1-bit   (power of 2 test, bit counting)",
        "n & -n                          // keeps ONLY the lowest 1-bit",
        "(n >> i) & 1                    // reads bit i;   n | (1 << i) sets it;   n & ~(1 << i) clears it"
      ],
      variants: [
        {
          label: "Count each bit place, mod k (like #158)",
          pseudo: [
            "answer = 0",
            "for bit from 0 to 31:",
            "    count = number of values that have this bit set",
            "    if count % k != 0: answer = answer | (1 << bit)     // the single value leaves a remainder"
          ]
        },
        {
          label: "Split by one place where two answers differ (like #159)",
          pseudo: [
            "x = XOR of all values                // = a ^ b, the two single values",
            "low = x & -x                         // a place where a and b are different",
            "group A = values with that bit set;  group B = the rest",
            "// equal numbers have equal bits, so every pair stays in one group. XOR each group: you get a and b"
          ]
        },
        {
          label: "Mask enumeration (like #161)",
          pseudo: [
            "for mask from 0 to (1 << n) - 1:                 // each mask is one choice of in / out",
            "    subset = [a[i] for each i where bit i of mask is 1]",
            "// only for small n (about 20 or less): there are 2^n masks"
          ]
        },
        {
          label: "XOR of a range (like #162)",
          pseudo: [
            "f(n) = XOR of 1..n  =  n, 1, n + 1, 0   for  n % 4 = 0, 1, 2, 3",
            "xor of L..R = f(R) ^ f(L - 1)              // 1..L-1 appears twice and cancels"
          ]
        }
      ],
      notes: "XOR is its own undo: a ^ b ^ b = a. That gives the swap (#155), the single number (#157, #159) and prefix XOR (#38).",
      bites: {
        python: "Python ints have no fixed size: a negative number has endless 1-bits on the left. Mask with & 0xFFFFFFFF when you need a 32-bit view.",
        java: "int has 32 bits. Use 1L << i when i can be 31 or more. >> keeps the sign, >>> fills with 0.",
        cpp: "Shifting into the sign bit, or by 32 or more, is undefined behavior on int: use unsigned or long long. == is stronger than &, so write the brackets."
      }
    },

    {
      id: "T13",
      name: "Sort by a key, then take greedily",
      block: 8,
      members: [163, 165, 167, 168, 169, 170],
      useWhen: "You choose items one by one to get the best total, and a simple rule says which item is best to take next. Sort by that rule, then go through the list once and take what fits. It works only when taking the best-looking item never blocks a better answer later.",
      pseudo: [
        "sort the items by the KEY that means 'best first'",
        "state = nothing used yet",
        "for item in sorted order:",
        "    if item fits with the state: take it;  update the state",
        "    else: skip it",
        "// the whole difficulty is the key: END time (meetings), ratio (fractional knapsack), shortest first (SJF), profit (jobs)"
      ],
      variants: [
        {
          label: "Interval scheduling: sort by END time (like #169 and #170)",
          pseudo: [
            "sort intervals by end;  lastEnd = -infinity",
            "for (s, e) in sorted intervals:",
            "    if s > lastEnd: take it;  lastEnd = e        // #170 uses s >= lastEnd and counts the skipped ones",
            "// the interval that ends first leaves the most room for the rest"
          ]
        },
        {
          label: "Two sorted lists, two pointers (like #163)",
          pseudo: [
            "sort both lists;  i = 0                          // i = the next child to make happy",
            "for each cookie c in increasing order:",
            "    if i < n and c >= g[i]: i++                  // the smallest cookie that works",
            "answer = i"
          ]
        },
        {
          label: "Fill a bag or a time slot (like #165 and #168)",
          pseudo: [
            "// #165: key = value / weight, high first. Take whole items, then a fraction of the first one that does not fit",
            "// #168: key = profit, high first. Put the job in the LATEST free slot that is <= its deadline"
          ]
        }
      ],
      notes: "Before you trust a greedy rule, test it on a tiny case that could break it (for #169: what if you sort by start time?). If the rule fails, the problem is usually DP.",
      bites: {
        python: "sorted(items, key=lambda x: x[1]) sorts by that field.",
        java: "Sort pairs with a comparator and Integer.compare. Do not use a - b: it can overflow.",
        cpp: "Sort pairs with a lambda. To compare ratios, use v1 * w2 > v2 * w1 with long long, so you avoid float errors."
      }
    },

    {
      id: "T14",
      name: "Intervals: sort by start, then merge or sweep",
      block: 8,
      members: [171, 172, 173],
      useWhen: "Questions about ranges that overlap: merge them, insert one more, or find how many are active at the same time.",
      pseudo: [
        "sort intervals by start;  result = []",
        "for (s, e) in sorted intervals:",
        "    if result is not empty and s <= result.last.end:",
        "        result.last.end = max(result.last.end, e)         // overlap: extend the last one",
        "    else:",
        "        result.add([s, e])                                // gap: start a new one"
      ],
      variants: [
        {
          label: "Already sorted: three phases (like #171)",
          pseudo: [
            "i = 0",
            "while i < n and iv[i].end < new.start: copy iv[i];  i++          // before",
            "while i < n and iv[i].start <= new.end:                          // overlapping",
            "    new = [min(new.start, iv[i].start), max(new.end, iv[i].end)];  i++",
            "add new;  copy the rest                                          // after"
          ]
        },
        {
          label: "How many at the same time: sort starts and ends separately (like #173)",
          pseudo: [
            "sort starts;  sort ends;  i = 0;  j = 0;  now = 0;  best = 0",
            "while i < n:",
            "    if starts[i] <= ends[j]: now++;  i++;  best = max(best, now)    // something begins",
            "    else:                    now--;  j++                            // something ends"
          ]
        }
      ],
      notes: "Touching ends count as overlap in #171 and #172 ([1, 2] and [2, 3] become [1, 3]). In #170 touching is NOT an overlap. Read each problem.",
      bites: {
        java: "Compare with Integer.compare(a[0], b[0]). a[0] - b[0] can overflow.",
        cpp: "sort(v.begin(), v.end()) on vector<vector<int>> sorts by the first value, then the second."
      }
    },

    {
      id: "T15",
      name: "Greedy reach: keep the farthest point or a range",
      block: 8,
      members: [166, 174, 176],
      useWhen: "You walk through an array once and keep a tiny summary of 'what is possible so far' (the farthest index, or a range of counts) instead of trying every path.",
      pseudo: [
        "far = 0                                // the farthest index we can reach so far",
        "for i from 0 to n - 1:",
        "    if i > far: return false           // nobody can bring us here",
        "    far = max(far, i + a[i])",
        "return true"
      ],
      variants: [
        {
          label: "Layers: count the jumps (like #176)",
          pseudo: [
            "jumps = 0;  end = 0;  far = 0",
            "for i from 0 to n - 2:",
            "    far = max(far, i + a[i])",
            "    if i == end: jumps++;  end = far        // we must jump to leave this layer",
            "return jumps"
          ]
        },
        {
          label: "A range of possible counts (like #174)",
          pseudo: [
            "lo = 0;  hi = 0                         // fewest and most open brackets that are possible",
            "'(' : lo++, hi++      ')' : lo--, hi--      '*' : lo--, hi++",
            "if hi < 0: return false;   lo = max(lo, 0)",
            "return lo == 0"
          ]
        }
      ],
      notes: "Each step needs only the best summary so far, so it is O(n) time and O(1) space. The proof: every index up to far is reachable (#166), and every count between lo and hi is possible (#174).",
      bites: {}
    }

  ]);

  // ---------- helpers ----------
  const F = (id, group, name, question, example, hint, signal, brute, better, time, space, trap, lines, pseudo, template, bites, check) => ({
    id, type: "full", block: 8, group, name, question, example, hint, signal, brute, better, time, space, trap,
    steps: { lines, pseudo }, template: template || null, bites: bites || {}, ...(check ? { check } : {})
  });
  const Mi = (id, group, name, question, example, idea, trap, lines, pseudo, template, bites, check) => ({
    id, type: "mini", block: 8, group, name, question, example, idea, trap, template: template || null, bites: bites || {},
    steps: { lines, pseudo }, ...(check ? { check } : {})
  });

  window.DSA_DECK.cards.push(...[

    Mi(150,
      "BIT",
      "Check if the i-th bit is Set or Not",
      "Given n and i, tell whether bit number i of n is 1. Bits are counted from the right, and the right-most bit is bit 0.",
      "n = 13 (1101), i = 2 → true;   i = 1 → false",
      "Shift n right by i places. Then the bit you want is the last bit, so look at it with & 1. Result: ((n >> i) & 1) == 1. The other way: make a mask 1 << i (a 1 only at place i) and test n & mask != 0. O(1).",
      "Counting starts at 0 from the RIGHT. Some sheets count from 1: then use i − 1. Use one & (not &&). Test with != 0: n & mask is the VALUE of that place (like 4), not always 1.",
      [
        "13 in binary is 1101. Bit 0 is the right-most.",
        "i = 2: 13 >> 2 = 3 (binary 11). Last bit: 3 & 1 = 1 → set ✓",
        "i = 1: 13 >> 1 = 6 (binary 110). Last bit: 6 & 1 = 0 → not set ✓",
        "Mask way, i = 2: mask = 1 << 2 = 4, and 13 & 4 = 4 ≠ 0 → set ✓"
      ],
      [
        "return ((n >> i) & 1) == 1",
        "// or:  mask = 1 << i;  return (n & mask) != 0"
      ],
      null,
      {
        "java": "An int shift uses only the low 5 bits of i, so 1 << 32 is 1 (not 0). Use 1L << i when i can be 32 or more.",
        "cpp": "Shifting an int by 32 or more is undefined behavior. Use 1LL << i when i can be big."
      },
      "Assumed bits count from 0 at the right. If your link counts from 1, use i − 1."),

    Mi(151,
      "BIT",
      "Check if a Number is Odd or Not",
      "Tell whether a number is odd.",
      "7 → true;   10 → false",
      "The right-most bit decides: odd numbers end in 1 (7 = 111), even numbers end in 0 (10 = 1010). So n & 1 is 1 for odd and 0 for even. O(1). It is the same as n % 2 for positive n.",
      "In Java and C++, a negative odd number gives n % 2 = −1, so n % 2 == 1 is wrong. n & 1 works for negative numbers too. Write (n & 1) == 1.",
      [
        "7 = 111: 7 & 1 = 1 → odd ✓",
        "10 = 1010: 10 & 1 = 0 → even ✓"
      ],
      [
        "return (n & 1) == 1"
      ],
      null,
      {
        "java": "−3 % 2 is −1 in Java, so use (n & 1) == 1.",
        "cpp": "−3 % 2 is −1 in C++, so use (n & 1) == 1."
      }),

    Mi(152,
      "BIT",
      "Check if a Number is Power of 2 or Not",
      "Tell whether n is a power of 2 (1, 2, 4, 8, ...).",
      "16 → true;   12 → false;   0 → false",
      "A power of 2 has exactly one 1-bit (8 = 1000). Then n − 1 turns that bit into 0 and all the bits after it into 1 (7 = 0111). So n & (n − 1) is 0. Any other number keeps at least one bit. Check n > 0 first. O(1).",
      "0 is NOT a power of 2, but 0 & (0 − 1) is 0, so check n > 0. A negative number is not a power of 2. In Java and C++ write the brackets: (n & (n − 1)) == 0, because == is stronger than &.",
      [
        "16 = 10000, 15 = 01111: 16 & 15 = 0 → true ✓",
        "12 = 1100, 11 = 1011: 12 & 11 = 8 = 1000, not 0 → false ✓",
        "0: n > 0 fails → false ✓"
      ],
      [
        "if n <= 0: return false",
        "return (n & (n - 1)) == 0       // brackets needed in Java and C++"
      ],
      "T12",
      {
        "java": "Write (n & (n - 1)) == 0 with brackets: == is stronger than &, and without them the code does not compile.",
        "cpp": "Write (n & (n - 1)) == 0 with brackets: == is stronger than &, and without them the answer is wrong."
      }),

    Mi(153,
      "BIT",
      "Count the Number of Set Bits",
      "Count how many bits of n are 1.",
      "13 (1101) → 3",
      "Kernighan's trick: n & (n − 1) removes the lowest 1-bit. Do it again and again until n is 0, and count the rounds. It runs once per 1-bit, not once per bit. O(number of set bits).",
      "Count the ROUNDS (one per removed bit). In Python a negative number never reaches 0 (it has endless 1-bits on the left), so mask it first: n & 0xFFFFFFFF. In Java and C++ there are ready tools: Integer.bitCount and __builtin_popcount.",
      [
        "13 = 1101",
        "Round 1: 13 & 12 = 12 (1100), count 1",
        "Round 2: 12 & 11 = 8 (1000), count 2",
        "Round 3: 8 & 7 = 0, count 3. n is 0 → stop. Answer 3 ✓"
      ],
      [
        "count = 0",
        "while n != 0:",
        "    n = n & (n - 1)           // removes the lowest 1-bit",
        "    count++",
        "return count"
      ],
      "T12",
      {
        "python": "For a negative n, use n & 0xFFFFFFFF first. Otherwise the loop never ends. bin(n).count('1') is the short way for n ≥ 0.",
        "java": "Integer.bitCount(n) does this for you.",
        "cpp": "__builtin_popcount(n) works on unsigned int, and __builtin_popcountll on 64-bit values."
      }),

    Mi(154,
      "BIT",
      "Set the Rightmost Unset Bit",
      "Set the right-most 0 bit of n to 1. If all bits are already 1, return n.",
      "10 (1010) → 11 (1011);   7 (111) → 7",
      "n + 1 turns the lowest 0 bit into 1 and clears the 1s below it. Now n | (n + 1) puts those 1s back, so exactly the right-most 0 becomes 1. If n + 1 is a power of 2, then all the bits of n are 1: return n. O(1).",
      "All bits set (7 = 111, 15 = 1111): n | (n + 1) would add a new bit (7 | 8 = 15), so check n & (n + 1) == 0 first. n = 0 is special: its only bit is 0, so the answer is 1.",
      [
        "10 = 1010, 10 + 1 = 1011",
        "1010 | 1011 = 1011 = 11 ✓ (the right-most 0 is now 1)",
        "7 = 111: 7 & 8 = 0 → all bits are 1 → return 7 ✓",
        "12 = 1100, 13 = 1101: 12 | 13 = 13 ✓"
      ],
      [
        "if n != 0 and (n & (n + 1)) == 0: return n     // all bits are 1",
        "return n | (n + 1)"
      ],
      "T12",
      {
        "java": "n + 1 wraps around at Integer.MAX_VALUE. Use long to be safe.",
        "cpp": "n + 1 overflows an int when n = 2147483647 (undefined behavior). Use long long or unsigned."
      },
      "Assumed the GeeksforGeeks version: if all bits are 1, return n unchanged, and 0 gives 1. Check this against your link."),

    Mi(155,
      "BIT",
      "Swap Two Numbers",
      "Swap two numbers a and b without a third variable.",
      "a = 5, b = 9 → a = 9, b = 5",
      "XOR swap: a = a ^ b, then b = a ^ b, then a = a ^ b. It works because x ^ x = 0 and x ^ 0 = x. After step 1, a holds a ^ b. Step 2 gives b = (a ^ b) ^ b = the old a. Step 3 gives a = (a ^ b) ^ old a = the old b. O(1).",
      "Never use it on the SAME place in memory (swap(arr[i], arr[j]) with i = j): the value becomes 0. A temp variable is just as fast in real code; the XOR swap is a known interview trick.",
      [
        "a = 5 (0101), b = 9 (1001)",
        "Step 1: a = 5 ^ 9 = 12 (1100)",
        "Step 2: b = 12 ^ 9 = 5 → b is the old a",
        "Step 3: a = 12 ^ 5 = 9 → a is the old b. a = 9, b = 5 ✓"
      ],
      [
        "a = a ^ b",
        "b = a ^ b       // b is now the old a",
        "a = a ^ b       // a is now the old b"
      ],
      "T12",
      {
        "python": "a, b = b, a swaps in one line, so you do not need XOR."
      }),

    Mi(156,
      "BIT",
      "Minimum Bit Flips to Convert Number",
      "Return the smallest number of single-bit flips that turn start into goal.",
      "start = 10 (1010), goal = 7 (0111) → 3",
      "A bit needs a flip exactly where start and goal are different. start ^ goal has a 1 in exactly those places. So the answer is the number of 1-bits in start ^ goal. Count them with n & (n − 1) (see #153). O(number of set bits).",
      "XOR first, then count: do not count the set bits of each number and subtract. Count the 1s of the XOR result.",
      [
        "start = 10 = 1010, goal = 7 = 0111",
        "10 ^ 7 = 13 = 1101  (1 where the bits differ)",
        "1101 has 3 ones → 3 flips ✓"
      ],
      [
        "x = start ^ goal",
        "count = 0",
        "while x != 0:",
        "    x = x & (x - 1);  count++",
        "return count"
      ],
      "T12",
      {},
      "Assumed LeetCode 2220 (start and goal are not negative). The sheet name only says 'convert number'."),

    Mi(157,
      "BIT",
      "Single Number - I",
      "Every number appears twice, except one that appears once. Find the single one.",
      "[4, 1, 2, 1, 2] → 4",
      "XOR all the numbers. x ^ x = 0 and x ^ 0 = x, and XOR does not care about the order. So every pair cancels and only the single number is left. O(n) time, O(1) space. (A hash map also works, but it needs O(n) space.)",
      "This works only when the others appear an EVEN number of times (twice). If they appear 3 times, see #158. Start the XOR from 0.",
      [
        "Start x = 0. XOR the numbers one by one:",
        "0 ^ 4 = 4,  ^ 1 = 5,  ^ 2 = 7,  ^ 1 = 6,  ^ 2 = 4",
        "The two 1s cancelled and the two 2s cancelled. Answer 4 ✓"
      ],
      [
        "x = 0",
        "for v in array: x = x ^ v",
        "return x"
      ],
      "T12"),

    F(158,
      "BIT",
      "Single Number - II",
      "Every number appears 3 times, except one that appears once. Find the single one. Numbers can be negative.",
      "[2, 2, 3, 2] → 3",
      "Count each bit place, mod 3",
      "everything appears 3 times (or k times) except one number. XOR alone does not work, because 3 equal numbers do not cancel",
      "Count every number with a hash map and return the one with count 1: O(n) time, O(n) space. Or sort and look at groups of three: O(n log n).",
      "Look at each bit place on its own. A number that appears 3 times adds 0 or 3 to the count of that place, so the count mod 3 is 0 for those numbers. Only the single number leaves a remainder. So for each of the 32 places: count how many numbers have a 1 there. If count % 3 == 1, set that place in the answer. O(32 · n) = O(n) time, O(1) space.",
      "O(32 · n)",
      "O(1)",
      "Use count % 3, not % 2 (% 2 is the #157 case). The answer can be negative. In Java and C++, place 31 is the sign bit and the int comes out right by itself. In Python numbers have no 32-bit limit, so if place 31 is set, subtract 2^32 at the end.",
      [
        "[2, 2, 3, 2] = 10, 10, 11, 10 in binary",
        "Place 0: bits [0, 0, 1, 0] → count 1, 1 % 3 = 1 → set",
        "Place 1: bits [1, 1, 1, 1] → count 4, 4 % 3 = 1 → set",
        "Place 2: bits [0, 0, 0, 0] → count 0, 0 % 3 = 0 → not set",
        "Answer = 11 in binary = 3 ✓"
      ],
      [
        "answer = 0",
        "for bit from 0 to 31:",
        "    count = 0",
        "    for v in array: count = count + ((v >> bit) & 1)",
        "    if count % 3 == 1: answer = answer | (1 << bit)",
        "return answer               // Python: if answer >= 2^31, then answer = answer - 2^32"
      ],
      "T12",
      {
        "python": "After the loop, if answer >= 2**31: answer -= 2**32. Python has no sign bit, so negative answers need this fix.",
        "java": "Use (v >> bit) & 1 and answer |= 1 << bit. The sign bit (place 31) is set correctly and the int is already right.",
        "cpp": "Build the answer in an unsigned int and cast to int at the end, so setting place 31 is safe."
      }),

    F(159,
      "BIT",
      "Single Number - III",
      "Every number appears twice, except two numbers that appear once. Find those two.",
      "[1, 2, 1, 3, 2, 5] → [3, 5]",
      "XOR all, then split into two groups with one different bit",
      "exactly TWO numbers appear once, the rest in pairs. One XOR gives only a ^ b, so you need a way to pull a and b apart",
      "Count with a hash map and return the two with count 1: O(n) time, O(n) space.",
      "XOR of everything = a ^ b (the pairs cancel). a and b are different, so a ^ b has at least one 1-bit, and at that place a and b differ. Take the lowest one: low = x & −x. Split all numbers into two groups: those with that bit set and those without. a and b land in different groups. Each pair stays together in one group, because equal numbers have equal bits. XOR each group: the pairs cancel and you get a and b. O(n) time, O(1) space.",
      "O(n)",
      "O(1)",
      "x & −x keeps only the lowest 1-bit. Do not use x & (x − 1) here: that REMOVES the lowest bit. Test (v & low) != 0, not == 1. In Java and C++, −x overflows for x = INT_MIN: use long.",
      [
        "[1, 2, 1, 3, 2, 5]: XOR of all = 6 (110), which is 3 ^ 5",
        "Lowest set bit: low = 6 & −6 = 2 (010). The answers differ at this place.",
        "Group with this bit set: [2, 3, 2] → XOR = 3",
        "Group with this bit not set: [1, 1, 5] → XOR = 5",
        "The two answers: 3 and 5 → [3, 5] ✓"
      ],
      [
        "x = 0;  for v in array: x = x ^ v              // x = a ^ b",
        "low = x & -x                                    // a place where a and b are different",
        "a = 0;  b = 0",
        "for v in array:",
        "    if (v & low) != 0: a = a ^ v",
        "    else:              b = b ^ v",
        "return [a, b]"
      ],
      "T12",
      {
        "java": "Use long x, or handle x = Integer.MIN_VALUE: -x overflows for it.",
        "cpp": "Use long long x, or handle x = INT_MIN: -x overflows (undefined behavior) for it."
      },
      "The order of the two answers may matter on your link. Sort them if it wants ascending order."),

    F(160,
      "BIT",
      "Divide two numbers without multiplication and division",
      "Divide dividend by divisor without using *, / or %. The result is cut toward 0. Keep the answer in the 32-bit range.",
      "22 / 3 → 7;   −22 / 3 → −7;   −2147483648 / −1 → 2147483647",
      "Subtract big chunks: divisor << k",
      "divide without the division operator, and a plain 'subtract one by one' loop would be too slow",
      "Subtract the divisor again and again and count: O(dividend / divisor), which can be 2 billion steps.",
      "Work with positive numbers and fix the sign at the end. Any answer is a sum of powers of 2 (7 = 4 + 2 + 1). Each round: double the divisor with a shift (chunk << 1) as long as it still fits in what is left, subtract that biggest chunk, and add its power of 2 to the answer. Repeat with the rest. There are about log n rounds, each with about log n doublings. O(log² n) time, O(1) space.",
      "O(log² n)",
      "O(1)",
      "Special case first: −2^31 / −1 = 2^31 does not fit, so return 2^31 − 1. Take absolute values in long (abs(−2^31) overflows an int). The answer is negative only when exactly ONE number is negative. Cut toward 0, do not round down.",
      [
        "22 / 3. Work with positive numbers. n = 22, answer = 0.",
        "Round 1: chunk 3 → 6 → 12 (the next, 24, is more than 22). 12 = 3 · 4. n = 22 − 12 = 10, answer = 4",
        "Round 2: chunk 3 → 6 (12 is more than 10). 6 = 3 · 2. n = 10 − 6 = 4, answer = 6",
        "Round 3: chunk 3 (6 is more than 4). 3 = 3 · 1. n = 4 − 3 = 1, answer = 7",
        "n = 1 is less than 3 → stop. 22 / 3 = 7 ✓",
        "−22 / 3: the same work gives 7, and one number is negative → −7 ✓"
      ],
      [
        "if dividend == -2^31 and divisor == -1: return 2^31 - 1",
        "negative = (dividend < 0) != (divisor < 0)",
        "n = abs(dividend);  d = abs(divisor);  answer = 0        // use long",
        "while n >= d:",
        "    chunk = d;  times = 1",
        "    while (chunk << 1) <= n: chunk = chunk << 1;  times = times << 1",
        "    n = n - chunk;  answer = answer + times",
        "return negative ? -answer : answer"
      ],
      null,
      {
        "python": "Python ints are big, so there is no overflow. Only the −2^31 / −1 case needs the clamp.",
        "java": "Convert to long before abs: Math.abs((long) dividend). Math.abs(Integer.MIN_VALUE) stays negative.",
        "cpp": "Use long long for n, d and the chunk. abs(INT_MIN) overflows an int."
      },
      "Assumed LeetCode 29: 32-bit signed numbers, cut toward 0, divisor is not 0, and the one overflow case is clamped."),

    F(161,
      "BIT",
      "Power Set Bit Manipulation",
      "Given n different numbers, return all their subsets (the power set) using bit masks.",
      "[1, 2, 3] → [], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]",
      "Count a mask from 0 to 2^n − 1. Bit i = take a[i]",
      "all subsets of a small array (n up to about 20): each item is 'in' or 'out', which is one bit",
      "Recursion: for each item, take it or skip it (the same problem as #80 and #89). It makes the same 2^n subsets.",
      "n items, each in or out, gives 2^n subsets, so there are 2^n masks: 0 to 2^n − 1. Bit i of a mask says if a[i] is in the subset. For each mask, loop i from 0 to n − 1 and add a[i] when bit i is 1. O(n · 2^n) time. No recursion.",
      "O(n · 2^n)",
      "O(1) extra  (the output is n · 2^n)",
      "2^n is 1 << n. Check bit i with (mask >> i) & 1 for EVERY i from 0 to n − 1. The order of subsets depends on how you loop, so the order here is the mask order. n must be small: the output grows very fast.",
      [
        "[1, 2, 3], n = 3, so 8 masks (0 to 7). Bit 0 is a[0], bit 1 is a[1], bit 2 is a[2].",
        "mask 000 → []",
        "mask 001 → [1]",
        "mask 010 → [2]",
        "mask 011 → [1, 2]",
        "mask 100 → [3]",
        "mask 101 → [1, 3]",
        "mask 110 → [2, 3]",
        "mask 111 → [1, 2, 3]",
        "8 subsets = 2^3 ✓"
      ],
      [
        "n = size of array;  result = []",
        "for mask from 0 to (1 << n) - 1:",
        "    subset = []",
        "    for i from 0 to n - 1:",
        "        if (mask >> i) & 1: subset.add(a[i])",
        "    result.add(subset)",
        "return result"
      ],
      "T12",
      {
        "java": "Use 1 << n only while n < 31 (it is an int). For bigger n use 1L << n.",
        "cpp": "Use 1 << n only while n < 31. For bigger n use 1LL << n."
      },
      "Assumed the order by mask value, as in the trace. #80 is the recursive form of the same problem. If your link wants another order (like sorted by size), sort the result."),

    F(162,
      "BIT",
      "XOR of numbers in a given range",
      "Return L ^ (L + 1) ^ ... ^ R (the XOR of all numbers from L to R).",
      "L = 3, R = 9 → 2",
      "XOR of 1..n repeats every 4: f(R) ^ f(L − 1)",
      "XOR of a RANGE of consecutive numbers, with big limits (a loop would be too slow)",
      "Loop from L to R and XOR everything: O(R − L).",
      "Let f(n) be the XOR of 1..n. Its value repeats every 4 numbers: n % 4 = 0 → n;  1 → 1;  2 → n + 1;  3 → 0. The XOR of L..R is f(R) ^ f(L − 1), because the numbers 1..L−1 appear in both parts and cancel. O(1).",
      "O(1)",
      "O(1)",
      "Use f(L − 1), not f(L). f(0) = 0 (0 % 4 = 0 gives n = 0), so L = 1 works too. Do not mix up the table: 0 → n, 1 → 1, 2 → n + 1, 3 → 0.",
      [
        "L = 3, R = 9. f(9): 9 % 4 = 1 → 1.   f(2): 2 % 4 = 2 → 2 + 1 = 3.",
        "f(9) ^ f(2) = 1 ^ 3 = 2 ✓",
        "Check with a loop: 3 ^ 4 ^ 5 ^ 6 ^ 7 ^ 8 ^ 9 = 2 ✓"
      ],
      [
        "f(n):                               // XOR of 1..n",
        "    if n % 4 == 0: return n",
        "    if n % 4 == 1: return 1",
        "    if n % 4 == 2: return n + 1",
        "    return 0",
        "answer = f(R) ^ f(L - 1)"
      ],
      "T12"),

    Mi(163,
      "GRD",
      "Assign Cookies",
      "Child i is happy with a cookie of size at least g[i]. Cookie j has size s[j]. Each cookie goes to one child at most. Return the largest number of happy children.",
      "g = [1, 2, 3], s = [1, 1] → 1",
      "Sort both lists. Walk through the cookies from small to big. If the cookie is big enough for the least greedy child who is still unhappy, give it and move to the next child. If not, the cookie is too small for every child left, so skip it. A small cookie goes to the child who needs the least, so big cookies stay free for big needs. O(n log n + m log m).",
      "Go from small cookies to big. Move the child pointer ONLY when a cookie is given. One cookie feeds one child, and one child gets one cookie.",
      [
        "g sorted = [1, 2, 3], s sorted = [1, 1], i = 0",
        "Cookie 1 ≥ greed 1 → child 1 is happy, i = 1",
        "Cookie 1 is too small for greed 2, skip it",
        "Answer 1 ✓",
        "Another run, g = [10, 9, 8, 7], s = [5, 6, 7, 8]:",
        "g sorted = [7, 8, 9, 10], s sorted = [5, 6, 7, 8], i = 0",
        "Cookie 5 is too small for greed 7, skip it",
        "Cookie 6 is too small for greed 7, skip it",
        "Cookie 7 ≥ greed 7 → child 1 is happy, i = 1",
        "Cookie 8 ≥ greed 8 → child 2 is happy, i = 2",
        "Answer 2 ✓"
      ],
      [
        "sort g;  sort s;  i = 0",
        "for each cookie c in s (small to big):",
        "    if i < n and c >= g[i]: i++       // this child is happy",
        "return i"
      ],
      "T13"),

    Mi(164,
      "GRD",
      "Lemonade Change",
      "Each lemonade costs 5. Customers come in order and pay with 5, 10 or 20. You start with no money. Can you give the right change to everyone?",
      "[5, 5, 5, 10, 20] → true;   [5, 5, 10, 10, 20] → false",
      "Keep only the count of 5s and 10s. A 5: keep it. A 10: give back one 5. A 20: give back 15. Prefer 10 + 5, and use 5 + 5 + 5 only if you have no 10. A 5 is more useful than a 10, because a 5 helps with both 10s and 20s, so use the 10 first. If you cannot give change, return false. O(n).",
      "For a 20, try 10 + 5 FIRST. If you spend three 5s while you still hold a 10, you may fail later. You never keep 20s: no one gets a 20 back.",
      [
        "[5, 5, 5, 10, 20]:",
        "5: keep it → fives 1, tens 0",
        "5: keep it → fives 2, tens 0",
        "5: keep it → fives 3, tens 0",
        "10: give back a 5 → fives 2, tens 1",
        "20: give back 10 + 5 → fives 1, tens 0",
        "All customers served → true ✓",
        "[5, 5, 10, 10, 20]:",
        "5: keep it → fives 1, tens 0",
        "5: keep it → fives 2, tens 0",
        "10: give back a 5 → fives 1, tens 1",
        "10: give back a 5 → fives 0, tens 2",
        "20: needs 15 back, but fives = 0, tens = 2 → false"
      ],
      [
        "five = 0;  ten = 0",
        "for bill in bills:",
        "    if bill == 5: five++",
        "    else if bill == 10:",
        "        if five == 0: return false",
        "        five--;  ten++",
        "    else:                                   // bill == 20",
        "        if ten > 0 and five > 0: ten--;  five--      // use the 10 first",
        "        else if five >= 3: five = five - 3",
        "        else: return false",
        "return true"
      ]),

    F(165,
      "GRD",
      "Fractional Knapsack",
      "n items have a value and a weight. A bag holds weight W. You may take a FRACTION of an item. Return the largest total value.",
      "(value, weight) = (60, 10), (100, 20), (120, 30), W = 50 → 240.0",
      "Sort by value / weight, best first",
      "you can break items into pieces, and you want the most value for the weight. If items cannot be broken, it is the 0/1 knapsack (DP, not greedy)",
      "Try every set of items and every fraction: exponential.",
      "The ratio value / weight tells how good each unit of weight is. Sort items by ratio, high first. Take whole items while they fit. For the first item that does not fit, take the fraction that fills the bag, and stop. Anything else would use the weight on a worse ratio. O(n log n) time, O(1) space.",
      "O(n log n)",
      "O(1)",
      "This greedy is right ONLY for fractions. With 0/1 items it is wrong. Use real division for the ratio (or compare v1 · w2 > v2 · w1 to avoid floats). Stop after the fraction: the bag is full. The answer is a double.",
      [
        "Ratios (value / weight): 60/10 = 6, 100/20 = 5, 120/30 = 4. Best first. Bag size 50.",
        "Take all of (60, 10) → bag left 40, total 60",
        "Take all of (100, 20) → bag left 20, total 160",
        "(120, 30) does not fit. Take 20/30 of it → value 20 · 4 = 80. Total 240",
        "Answer 240 ✓"
      ],
      [
        "sort items by value / weight, high first",
        "total = 0",
        "for (v, w) in items:",
        "    if w <= W: W = W - w;  total = total + v",
        "    else:",
        "        total = total + v * W / w           // a fraction fills the bag",
        "        break",
        "return total"
      ],
      "T13",
      {
        "python": "/ is float division in Python 3, so the ratio is fine.",
        "java": "Write (double) v / w. Integer division loses the fraction and the sort goes wrong.",
        "cpp": "Write (double) v / w, or compare with long long products. Integer division loses the fraction."
      },
      "Assumed the GeeksforGeeks version: items come as value and weight, and the answer is a double (often shown with 6 decimals)."),

    F(166,
      "GRD",
      "Jump Game - I",
      "a[i] is the longest jump from index i. You start at index 0. Can you reach the last index?",
      "[2, 3, 1, 1, 4] → true;   [3, 2, 1, 0, 4] → false",
      "Keep the farthest index you can reach so far",
      "'can I reach the end' with maximum jump lengths: you do not need to find the path, only the farthest reach",
      "Recursion or DP: from i try every jump length 1..a[i]. O(n²) with memory, exponential without.",
      "Walk left to right and keep far = the farthest index reachable from the indexes seen so far. If you are at index i and i > far, nobody can get you here, so return false. Else far = max(far, i + a[i]). If the loop ends, return true. Every index up to far is reachable, because you can always jump less than the maximum. O(n) time, O(1) space.",
      "O(n)",
      "O(1)",
      "Check i > far BEFORE you use a[i]. A zero is a problem only when far cannot get past it. A one-element array is always true (you are already at the end).",
      [
        "[2, 3, 1, 1, 4]: far = 0",
        "i = 0: a[i] = 2 → far = 2",
        "i = 1: a[i] = 3 → far = 4",
        "i = 2: a[i] = 1 → far = 4",
        "i = 3: a[i] = 1 → far = 4",
        "i = 4: a[i] = 4 → far = 8",
        "Finished the loop → true",
        "[3, 2, 1, 0, 4]: far = 0",
        "i = 0: a[i] = 3 → far = 3",
        "i = 1: a[i] = 2 → far = 3",
        "i = 2: a[i] = 1 → far = 3",
        "i = 3: a[i] = 0 → far = 3",
        "i = 4: 4 > far 3 → we can never stand here → false"
      ],
      [
        "far = 0",
        "for i from 0 to n - 1:",
        "    if i > far: return false            // we can never stand here",
        "    far = max(far, i + a[i])",
        "return true"
      ],
      "T15"),

    Mi(167,
      "GRD",
      "Shortest Job First",
      "n jobs have burst times (run times). All jobs arrive at time 0 and run one at a time, each to its end. Return the average waiting time, rounded down, for the best order.",
      "burst = [4, 3, 7, 1, 2] → 4",
      "Run the shortest job first. Short jobs first make the fewest other jobs wait. Sort the burst times. The waiting time of a job is the sum of the burst times before it. Add all waiting times and divide by n with integer division. O(n log n).",
      "The first job waits 0. Waiting time is the time BEFORE the job starts. Add the waiting times, not the finish times. Use integer (floor) division at the end. Use long for the total if n is big.",
      [
        "Sorted burst times: [1, 2, 3, 4, 7]",
        "Job 1 starts after 0 time units → waits 0",
        "Job 2 starts after 1 time units → waits 1",
        "Job 3 starts after 3 time units → waits 3",
        "Job 4 starts after 6 time units → waits 6",
        "Job 7 starts after 10 time units → waits 10",
        "Total waiting = 20,  20 / 5 = 4 (rounded down) ✓"
      ],
      [
        "sort burst times",
        "time = 0;  total = 0",
        "for b in sorted burst times:",
        "    total = total + time            // this job waited 'time'",
        "    time = time + b",
        "return total / n                    // integer division"
      ],
      "T13",
      {
        "java": "Use long for total and cast back at the end.",
        "cpp": "Use long long for total."
      },
      "Assumed the GeeksforGeeks version: all jobs arrive at time 0, no pre-emption, return the floor of the average waiting time."),

    F(168,
      "GRD",
      "Job sequencing Problem",
      "Each job takes 1 unit of time, has a deadline and a profit, and you do one job at a time. A job is done only if it finishes by its deadline. Return how many jobs you do and the largest total profit.",
      "(deadline, profit): (2, 100), (1, 19), (2, 27), (1, 25), (3, 15) → 3 jobs, profit 142",
      "Most profit first, in the LATEST free slot before the deadline",
      "unit-time jobs with deadlines and profits",
      "Try every subset of jobs and check if it can be scheduled: O(2^n · n log n).",
      "Sort the jobs by profit, high first. For each job, look for a free time slot starting at its deadline and going DOWN to 1. Take the latest free slot, because that keeps the early slots free for jobs with tight deadlines. If there is a free slot, do the job (add its profit). If not, skip it. O(n log n + n · maxDeadline). A union-find structure for free slots makes the search faster.",
      "O(n log n + n · D)",
      "O(D)  (D = largest deadline)",
      "Slots are numbered from 1. Search from the deadline DOWN, not from slot 1 up. Sort by profit, not by deadline. Make the slot array as big as the largest deadline (a deadline can be bigger than n).",
      [
        "Sorted by profit: [(2, 100), (2, 27), (1, 25), (1, 19), (3, 15)].  Slots 1 to 3 are free.",
        "Job (deadline 2, profit 100): latest free slot ≤ 2 is 2 → take it",
        "Job (deadline 2, profit 27): latest free slot ≤ 2 is 1 → take it",
        "Job (deadline 1, profit 25): slots 1 to 1 are all used → skip",
        "Job (deadline 1, profit 19): slots 1 to 1 are all used → skip",
        "Job (deadline 3, profit 15): latest free slot ≤ 3 is 3 → take it",
        "Slots used: [1, 2, 3] → profits [27, 100, 15]",
        "Jobs = 3, profit = 27 + 100 + 15 = 142 ✓"
      ],
      [
        "sort jobs by profit, high first",
        "slot = array of size (maxDeadline + 1), all free;  count = 0;  profit = 0",
        "for (deadline, p) in jobs:",
        "    for s from deadline down to 1:",
        "        if slot[s] is free: slot[s] = used;  count++;  profit = profit + p;  break",
        "return [count, profit]"
      ],
      "T13",
      {},
      "Assumed the GeeksforGeeks version: return [number of jobs done, total profit]. If your link wants job ids or a different order of the answers, the logic stays the same."),

    F(169,
      "GRD",
      "N meetings in one room",
      "You get the start and end time of N meetings and have one room. Return the largest number of meetings that can be held.",
      "start = [1, 3, 0, 5, 8, 5], end = [2, 4, 6, 7, 9, 9] → 4",
      "Sort by END time, take what starts after the last end",
      "max number of non-overlapping intervals (meetings, activities)",
      "Try every subset of meetings and check it: O(2^n).",
      "Pick the meeting that ENDS first: it leaves the most room for the others. Sort the meetings by end time. Keep lastEnd (the end of the last chosen meeting). Go through the list: if a meeting starts after lastEnd, take it and set lastEnd to its end. Otherwise skip it. O(n log n).",
      "O(n log n)",
      "O(n)  (to hold the sorted pairs)",
      "Sort by END time. Sorting by start time fails (one long early meeting blocks many short ones), and sorting by length fails too (a short meeting in the middle can block two others). In this version a meeting must start AFTER the last one ends (>), touching is not allowed.",
      [
        "Meetings (start, end) sorted by end: [(1, 2), (3, 4), (0, 6), (5, 7), (5, 9), (8, 9)]",
        "(1, 2): 1 > last end → take it, last end = 2",
        "(3, 4): 3 > last end → take it, last end = 4",
        "(0, 6): 0 ≤ last end 4 → skip",
        "(5, 7): 5 > last end → take it, last end = 7",
        "(5, 9): 5 ≤ last end 7 → skip",
        "(8, 9): 8 > last end → take it, last end = 9",
        "4 meetings held ✓"
      ],
      [
        "sort meetings by end time;  lastEnd = -1;  count = 0",
        "for (s, e) in sorted meetings:",
        "    if s > lastEnd: count++;  lastEnd = e",
        "return count"
      ],
      "T13",
      {},
      "Assumed the GeeksforGeeks version: a meeting cannot start at the same time the last one ends (start > lastEnd). If your link allows touching meetings, use >=."),

    F(170,
      "GRD",
      "Non-overlapping Intervals",
      "Return the smallest number of intervals to remove so that the rest do not overlap. Intervals that only touch ([1, 2] and [2, 3]) are fine.",
      "[[1, 2], [2, 3], [3, 4], [1, 3]] → 1",
      "Keep as many as you can (like #169): removed = n − kept",
      "minimum removals so no intervals overlap = n minus the biggest non-overlapping set",
      "Try every subset of intervals: O(2^n).",
      "Keeping the most intervals is the same as #169. Sort by END time. Keep the first interval. For the next ones: if start >= lastEnd, keep it (lastEnd = its end). Otherwise it overlaps: count one removal. When two intervals overlap, we drop the one that ends later, which is what this loop does, because the kept one has the smaller end. O(n log n).",
      "O(n log n)",
      "O(1)  (besides sorting)",
      "Touching is allowed here: use start >= lastEnd (in #169 it was a strict >). Sort by END. Count the removals, not the kept ones (or return n − kept).",
      [
        "Sorted by end: [[1, 2], [1, 3], [2, 3], [3, 4]]",
        "[1, 2]: start 1 ≥ last end → keep, last end = 2",
        "[1, 3]: start 1 < last end 2 → overlap, remove it",
        "[2, 3]: start 2 ≥ last end → keep, last end = 3",
        "[3, 4]: start 3 ≥ last end → keep, last end = 4",
        "Removed 1 ✓"
      ],
      [
        "sort intervals by end;  lastEnd = -infinity;  removed = 0",
        "for (s, e) in sorted intervals:",
        "    if s >= lastEnd: lastEnd = e         // keep it",
        "    else: removed++                       // overlap: remove this one (it ends later)",
        "return removed"
      ],
      "T13",
      {
        "java": "Sort with Arrays.sort(a, (x, y) -> Integer.compare(x[1], y[1])). Do not use x[1] - y[1]: it can overflow.",
        "cpp": "Sort with a lambda that compares the END values."
      },
      "Assumed LeetCode 435: intervals that only touch do not overlap."),

    F(171,
      "GRD",
      "Insert Interval",
      "The intervals are sorted by start and do not overlap. Insert newInterval and merge if needed. Return the new list.",
      "[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], new = [4, 8] → [[1, 2], [3, 10], [12, 16]]",
      "Three parts: before, overlapping, after",
      "insert into a SORTED list of non-overlapping intervals (so no sort is needed)",
      "Add the new interval, sort everything and merge as in #172: O(n log n).",
      "The list is already sorted, so one pass with 3 phases is enough. 1) Copy all intervals that END before the new one starts. 2) Merge all intervals that START at or before the end of the new one: new.start = min of starts, new.end = max of ends. Add the merged interval. 3) Copy the rest. O(n) time and O(n) for the answer.",
      "O(n)",
      "O(n)  (the answer)",
      "Phase 1 test is end < new.start (strict: touching ends must merge, so [1, 2] and [2, 3] overlap). Phase 2 test is start <= new.end. Take the min of starts and the max of ends. Add the merged interval only ONCE, after phase 2.",
      [
        "new = [4, 8]",
        "Phase 1: [1, 2] ends at 2 < 4 → copy it",
        "Next [3, 5] ends at 5, not before 4 → phase 1 is over",
        "Phase 2: [3, 5] starts at 3 ≤ current end → merge, merged = [3, 8]",
        "Phase 2: [6, 7] starts at 6 ≤ current end → merge, merged = [3, 8]",
        "Phase 2: [8, 10] starts at 8 ≤ current end → merge, merged = [3, 10]",
        "Next [12, 16] starts at 12 > 10 → stop merging. Add [3, 10]",
        "Phase 3: copy the rest [[12, 16]]",
        "Result [[1, 2], [3, 10], [12, 16]] ✓"
      ],
      [
        "result = [];  i = 0",
        "while i < n and iv[i].end < new.start:         // phase 1: before",
        "    result.add(iv[i]);  i++",
        "while i < n and iv[i].start <= new.end:        // phase 2: overlapping",
        "    new.start = min(new.start, iv[i].start)",
        "    new.end = max(new.end, iv[i].end);  i++",
        "result.add(new)",
        "while i < n: result.add(iv[i]);  i++           // phase 3: after",
        "return result"
      ],
      "T14"),

    F(172,
      "GRD",
      "Merge Intervals",
      "Merge all overlapping intervals and return the non-overlapping ones.",
      "[[1, 3], [2, 6], [8, 10], [15, 18]] → [[1, 6], [8, 10], [15, 18]]",
      "Sort by start, then extend the last merged interval",
      "merge overlapping ranges / intervals",
      "Compare every interval with every other one and merge until nothing changes: O(n²).",
      "Sort by start. Now an interval can only overlap the LAST interval in the result. If its start <= last end, merge: last end = max(last end, its end). Otherwise add it as a new interval. O(n log n).",
      "O(n log n)",
      "O(n)  (the answer)",
      "Take the MAX of the ends: [1, 10] and [2, 5] must stay [1, 10]. Touching intervals ([1, 4] and [4, 5]) merge, so use <=. The input is NOT sorted, so sort first.",
      [
        "Input (not sorted): [[8, 10], [1, 3], [15, 18], [2, 6]]",
        "Sorted by start: [[1, 3], [2, 6], [8, 10], [15, 18]]",
        "[1, 3]: first interval → result = [[1, 3]]",
        "[2, 6]: 2 ≤ last end → merge, result = [[1, 6]]",
        "[8, 10]: 8 > last end → new interval, result = [[1, 6], [8, 10]]",
        "[15, 18]: 15 > last end → new interval, result = [[1, 6], [8, 10], [15, 18]]",
        "Result [[1, 6], [8, 10], [15, 18]] ✓"
      ],
      [
        "sort intervals by start;  result = []",
        "for (s, e) in sorted intervals:",
        "    if result is not empty and s <= result.last.end:",
        "        result.last.end = max(result.last.end, e)      // overlap: extend the last one",
        "    else:",
        "        result.add([s, e])                             // gap: start a new one",
        "return result"
      ],
      "T14",
      {
        "python": "intervals.sort() sorts by start, then by end.",
        "java": "Arrays.sort(a, (x, y) -> Integer.compare(x[0], y[0])). Do not use x[0] - y[0]: it can overflow.",
        "cpp": "sort(v.begin(), v.end()) sorts vector<int> pairs by the first value, then the second."
      }),

    F(173,
      "GRD",
      "Minimum number of platforms required for a railway",
      "Arrival and departure times of N trains are given. Find the smallest number of platforms so that no train has to wait.",
      "arr = [900, 940, 950, 1100, 1500, 1800], dep = [910, 1200, 1120, 1130, 1900, 2000] → 3",
      "Sort arrivals and departures SEPARATELY, then sweep",
      "the largest number of intervals that are active at the same time",
      "For every train count how many trains are at the station when it arrives: O(n²).",
      "We only need to know how many trains are at the station at any moment. Sort the arrival times and sort the departure times, each on its own (which train leaves does not matter, only the count). Use two pointers like a merge. If the next event is an arrival (arr[i] <= dep[j]), one more platform is used: count++ and update the max. Otherwise a train leaves: count--. O(n log n).",
      "O(n log n)",
      "O(1)  (besides sorting)",
      "Sort the two arrays separately, NOT together as pairs. A train that arrives at the same time as another leaves still needs its own platform, so use <= (not <). Update the max after each arrival.",
      [
        "Sorted arrivals [900, 940, 950, 1100, 1500, 1800]",
        "Sorted departures [910, 1120, 1130, 1200, 1900, 2000]",
        "Train arrives at 900 → platforms in use 1",
        "A train leaves at 910 → platforms in use 0",
        "Train arrives at 940 → platforms in use 1",
        "Train arrives at 950 → platforms in use 2",
        "Train arrives at 1100 → platforms in use 3",
        "A train leaves at 1120 → platforms in use 2",
        "A train leaves at 1130 → platforms in use 1",
        "A train leaves at 1200 → platforms in use 0",
        "Train arrives at 1500 → platforms in use 1",
        "Train arrives at 1800 → platforms in use 2",
        "The most platforms in use at one time: 3 ✓"
      ],
      [
        "sort arrivals;  sort departures",
        "i = 0;  j = 0;  now = 0;  best = 0",
        "while i < n:",
        "    if arrival[i] <= departure[j]:      // the next event is an arrival",
        "        now++;  i++;  best = max(best, now)",
        "    else:                               // a train leaves first",
        "        now--;  j++",
        "return best"
      ],
      "T14",
      {},
      "Assumed that a train arriving at the same time as another leaves still needs its own platform (arr <= dep). If your version lets the platform be reused in the same minute, change <= to <."),

    F(174,
      "GRD",
      "Valid Parenthesis Checker",
      "A string has '(', ')' and '*'. A '*' can be '(' or ')' or an empty string. Is the string valid?",
      "\"(*))\" → true;   \"*(\" → false;   \")(\" → false",
      "Keep the lowest and highest possible number of open brackets",
      "a wildcard with 3 choices: do not try every choice, keep a RANGE of possible values",
      "Try all 3 choices for every '*': O(3^n). Or DP over (position, open count): O(n²).",
      "Keep lo = the fewest and hi = the most open '(' that are possible so far. '(' : lo + 1 and hi + 1. ')' : lo − 1 and hi − 1. '*' : lo − 1 (it acts as ')') and hi + 1 (it acts as '('). If hi < 0, there are too many ')' even when every * is '(': return false. If lo < 0, set lo = 0 (the open count cannot be negative, and we can leave the * empty). At the end, the string is valid if lo == 0. Every number between lo and hi is possible, so a range is enough. O(n) time, O(1) space.",
      "O(n)",
      "O(1)",
      "Reset lo to 0 when it goes below 0 (never negative). Check hi < 0 right away, inside the loop. At the end test lo == 0, not hi == 0.",
      [
        "lo = 0, hi = 0.  \"(*))\":",
        "'(': lo = 1, hi = 1",
        "'*': lo = 0, hi = 2",
        "')': lo = 0 (it was -1, set to 0), hi = 1",
        "')': lo = 0 (it was -1, set to 0), hi = 0",
        "End: lo = 0 → 0 is possible → true",
        "\"*(\":",
        "'*': lo = 0 (it was -1, set to 0), hi = 1",
        "'(': lo = 1, hi = 2",
        "End: lo = 1 → 0 is not possible → false",
        "\")(\":",
        "')': hi = -1 < 0 → too many ')' even if every * is '(' → false"
      ],
      [
        "lo = 0;  hi = 0",
        "for ch in s:",
        "    if ch == '(':   lo++;  hi++",
        "    else if ch == ')': lo--;  hi--",
        "    else:           lo--;  hi++            // '*'",
        "    if hi < 0: return false",
        "    lo = max(lo, 0)",
        "return lo == 0"
      ],
      "T15",
      {},
      "The sheet name does not say '*'. In the Greedy 'Hard' part this is LeetCode 678 (Valid Parenthesis String), and I assumed that. If your link has only '(' and ')', the same code works (it never gets a '*')."),

    F(175,
      "GRD",
      "Candy",
      "Children stand in a line with ratings. Each child gets at least 1 candy. A child with a higher rating than a neighbor must get more candies than that neighbor. Return the smallest total number of candies.",
      "ratings = [1, 0, 2] → 5   (2, 1, 2)",
      "Two passes: left to right, then right to left, take the max",
      "each child depends on BOTH neighbors: fix one side at a time",
      "Start with 1 each and keep fixing every broken pair until nothing changes: O(n²) in the worst case.",
      "Start with 1 candy for everyone. Pass 1, left to right: if rating[i] > rating[i − 1], then candy[i] = candy[i − 1] + 1. This fixes every left neighbor. Pass 2, right to left: if rating[i] > rating[i + 1], then candy[i] = max(candy[i], candy[i + 1] + 1). This fixes every right neighbor and keeps what pass 1 gave. The answer is the sum. O(n) time, O(n) space.",
      "O(n)",
      "O(n)",
      "Use MAX in pass 2: pass 1 may already need more than candy[i + 1] + 1. Only a STRICTLY higher rating needs more candies; equal ratings need no relation ([1, 2, 2] needs 4). Start every child at 1.",
      [
        "ratings = [1, 0, 2], candy = [1, 1, 1]",
        "Left to right: rating 0 is not more than 1, rating 2 > 0 → candy = [1, 1, 2]",
        "Right to left:",
        "i = 1: rating 0 is not more than 2 → no change",
        "i = 0: rating 1 > 0 → candy[0] = max(1, 1 + 1) = 2",
        "candy = [2, 1, 2], total = 5 ✓"
      ],
      [
        "n = number of children;  candy = array of n ones",
        "for i from 1 to n - 1:                         // left to right",
        "    if rating[i] > rating[i-1]: candy[i] = candy[i-1] + 1",
        "for i from n - 2 down to 0:                    // right to left",
        "    if rating[i] > rating[i+1]: candy[i] = max(candy[i], candy[i+1] + 1)",
        "return sum of candy"
      ]),

    F(176,
      "GRD",
      "Jump Game II",
      "a[i] is the longest jump from index i. The last index can always be reached. Return the smallest number of jumps to reach it.",
      "[2, 3, 1, 1, 4] → 2",
      "Think in layers (like BFS): one jump = one layer",
      "the MINIMUM number of jumps with maximum jump lengths: greedy by farthest reach",
      "DP: d[j] = the best d[i] + 1 over all i that can reach j: O(n²).",
      "Think in layers. The current jump reaches every index up to end. While you walk inside this layer, keep far = the farthest index you could reach with ONE more jump. When i reaches end, you must jump: jumps++ and end = far (the next layer). O(n) time, O(1) space.",
      "O(n)",
      "O(1)",
      "Loop i only up to n − 2: when you reach the last index you are done, so no extra jump. Update far BEFORE you test i == end. Count the jump exactly when i == end. This needs a reachable end (guaranteed here).",
      [
        "[2, 3, 1, 1, 4]: jumps = 0, end = 0, far = 0",
        "i = 0: far = 2. i == end → jump 1, end = 2",
        "i = 1: far = 4",
        "i = 2: far = 4. i == end → jump 2, end = 4",
        "i = 3: far = 4",
        "The loop stops before the last index. jumps = 2 ✓"
      ],
      [
        "jumps = 0;  end = 0;  far = 0",
        "for i from 0 to n - 2:",
        "    far = max(far, i + a[i])",
        "    if i == end:                      // we must jump to go past this layer",
        "        jumps++;  end = far",
        "return jumps"
      ],
      "T15",
      {},
      "Assumed LeetCode 45: the last index is always reachable. A one-element array gives 0.")

  ]);
})();
