// DSA Streak flashcards, BLOCK 10: Stack conversions #198-203, Monotonic stack #204-210, Stack FAQs #211-220. 23 cards.
// Same deck format as blocks 1 to 8. Pure data, no UI. Card id = sheet problem number.
// Every algorithm here was run against a brute force; all traces come from those runs.
(function () {
  window.DSA_DECK = window.DSA_DECK || { templates: [], cards: [] };

  // ---------- small patches to templates that live in other blocks ----------
  const T = (id) => window.DSA_DECK.templates.find((t) => t.id === id);
  const addMembers = (id, ...ms) => {
    const t = T(id);
    if (!t) return;
    ms.forEach((m) => { if (!t.members.includes(m)) t.members.push(m); });
  };
  const addVariant = (id, variant) => {
    const t = T(id);
    if (!t) return;
    t.variants = t.variants || [];
    if (!t.variants.some((v) => v.label === variant.label)) t.variants.push(variant);
  };

  addMembers("T8", 220);
  addVariant("T8", {
    "label": "Count per element, not a total (greater elements to the right)",
    "pseudo": [
      "mergesort(indexes sorted by value):",
      "    split into L and R; sort both",
      "    j = 0",
      "    for i in L:    // L is sorted by value",
      "        while j < size of R and value[R[j]] <= value[i]: j++",
      "        count[i] += size of R - j    // items of R are to the right and bigger",
      "    merge L and R by value"
    ]
  });

  // ---------- new templates ----------
  window.DSA_DECK.templates.push(...[

    {
      "id": "T19",
      "name": "Expression conversion: a stack of operators or a stack of strings",
      "block": 10,
      "members": [
        198,
        199,
        200,
        201,
        202,
        203
      ],
      "useWhen": "Convert between infix, prefix and postfix. Source is infix → stack of OPERATORS. Source is prefix or postfix → stack of STRINGS.",
      "pseudo": [
        "stack = []",
        "for token in tokens:    // postfix source: left to right;  prefix source: right to left",
        "    if token is an operand: push token",
        "    else:",
        "        // postfix source: right = pop(); left = pop()",
        "        // prefix source:  left = pop(); right = pop()",
        "        push build(token, left, right)    // (left op right)  or  left right op  or  op left right",
        "return top"
      ],
      "variants": [
        {
          "label": "Infix to postfix: operators wait on the stack",
          "pseudo": [
            "// prec: ^ 3, * and / 2, + and - 1",
            "for ch in expression:",
            "    if ch is an operand: out += ch",
            "    else if ch == \"(\": push ch",
            "    else if ch == \")\":",
            "        while top != \"(\": out += pop()",
            "        pop()",
            "    else:",
            "        while stack not empty and top != \"(\" and (prec(top) > prec(ch) or (prec(top) == prec(ch) and ch != \"^\")):",
            "            out += pop()",
            "        push ch",
            "while stack not empty: out += pop()"
          ]
        },
        {
          "label": "Infix to prefix: reverse, swap brackets, do postfix, reverse",
          "pseudo": [
            "s = reverse(expression) with \"(\" and \")\" swapped",
            "run infix to postfix on s, but pop on equal precedence ONLY when ch == \"^\"",
            "return reverse(result)"
          ]
        }
      ],
      "notes": "Infix, prefix and postfix are three walks of the same expression tree: infix = inorder, prefix = preorder, postfix = postorder. Only infix needs brackets and precedence. In prefix and postfix the order of the tokens already tells what runs first.",
      "bites": {
        "java": "Do not add char values with +: 'a' + '+' is an int in Java. Keep pieces as String or use StringBuilder.append.",
        "cpp": "Do not add char values with +: 'a' + '+' is an int in C++. Start from std::string(1, c) or use push_back."
      }
    },

    {
      "id": "T20",
      "name": "Monotonic stack (nearest bigger or smaller, one side)",
      "block": 10,
      "members": [
        204,
        205,
        209,
        210,
        212,
        216
      ],
      "useWhen": "For each element find the nearest bigger or smaller element on one side; or throw away digits to get a small number; or keep a window maximum.",
      "pseudo": [
        "stack = []    // kept sorted, for example decreasing from bottom to top",
        "for each x (from the right for 'next', from the left for 'previous'):",
        "    while stack not empty and top is not better than x:",
        "        pop",
        "    answer for x = top if stack not empty else none",
        "    push x"
      ],
      "variants": [
        {
          "label": "Pop and answer (scan from the left)",
          "pseudo": [
            "for i from 0 to n - 1:",
            "    while stack not empty and a[top] < a[i]:",
            "        ans[pop()] = a[i]    // a[i] is the next greater of the popped index",
            "    push i",
            "// indexes still in the stack have no next greater"
          ]
        },
        {
          "label": "Circular array: go over 2n positions",
          "pseudo": [
            "for i from 2n - 1 down to 0:",
            "    x = a[i % n]",
            "    while stack not empty and top <= x: pop",
            "    if i < n: ans[i] = top if stack not empty else -1",
            "    push x"
          ]
        },
        {
          "label": "Remove k digits: pop while the top digit is bigger",
          "pseudo": [
            "for d in digits:",
            "    while k > 0 and stack not empty and top > d: pop; k--",
            "    push d",
            "remove k more from the END",
            "strip leading zeros; empty → \"0\""
          ]
        },
        {
          "label": "Window maximum: a deque of indexes",
          "pseudo": [
            "for i from 0 to n - 1:",
            "    while deque not empty and front <= i - k: pop front",
            "    while deque not empty and a[back] <= a[i]: pop back",
            "    push i at the back",
            "    if i >= k - 1: ans.add(a[front])"
          ]
        },
        {
          "label": "Distance to the previous bigger (span)",
          "pseudo": [
            "for i from 0 to n - 1:",
            "    while stack not empty and a[top] <= a[i]: pop",
            "    prev = top if stack not empty else -1",
            "    span[i] = i - prev",
            "    push i"
          ]
        }
      ],
      "notes": "Why it works: an element that is dominated (the new one is closer and at least as good) can never be an answer again, so we drop it at once. Each element is pushed once and popped once: O(n) in total, even with a while loop inside the for loop. Choose the pop test from the question: next GREATER → pop while top <= x; next SMALLER → pop while top >= x. Store indexes when you need distances or window limits.",
      "bites": {}
    },

    {
      "id": "T21",
      "name": "Span of each element: previous smaller and next smaller",
      "block": 10,
      "members": [
        207,
        208,
        214,
        215
      ],
      "useWhen": "Sum or best over ALL subarrays of a min or max; or a rectangle where one bar is the lowest.",
      "pseudo": [
        "left[i] = index of the previous element that is smaller (strict), -1 if none",
        "right[i] = index of the next element that is smaller or equal, n if none",
        "// a[i] is the min of every subarray that starts in (left[i], i] and ends in [i, right[i])",
        "count[i] = (i - left[i]) * (right[i] - i)",
        "answer = sum of a[i] * count[i]"
      ],
      "variants": [
        {
          "label": "Histogram: area where bar i is the lowest",
          "pseudo": [
            "width = right[i] - left[i] - 1",
            "area = h[i] * width",
            "// one stack pass: compute the width at the moment a bar is popped",
            "best = max of all areas"
          ]
        },
        {
          "label": "Ranges: sum of max minus sum of min",
          "pseudo": [
            "total = sumOfMax(a) - sumOfMin(a)",
            "sumOfMax(a) = - sumOfMin(a with every element negated)"
          ]
        },
        {
          "label": "Matrix of 0 and 1: every row is the bottom of a histogram",
          "pseudo": [
            "h = [0] * columns",
            "for each row:",
            "    for j: h[j] = h[j] + 1 if cell == \"1\" else 0",
            "    best = max(best, largestRectangle(h))"
          ]
        }
      ],
      "notes": "Turn 'for all subarrays' into 'for each element, in how many subarrays is it the answer'. For equal values use one strict and one non-strict side. Both strict counts a subarray twice, both non-strict counts it zero times. In the histogram problem ties do not matter, because the area only uses the width.",
      "bites": {
        "java": "count * value does not fit in int: use long.",
        "cpp": "count * value does not fit in int: use long long."
      }
    }

  ]);

  // ---------- helpers ----------
  const F = (id, group, name, question, example, hint, signal, brute, better, time, space, trap, lines, pseudo, template, bites, check) => ({
    id, type: "full", block: 10, group, name, question, example, hint, signal, brute, better, time, space, trap,
    steps: { lines, pseudo }, template: template || null, bites: bites || {}, ...(check ? { check } : {})
  });
  const Mi = (id, group, name, question, example, idea, trap, lines, pseudo, template, bites, check) => ({
    id, type: "mini", block: 10, group, name, question, example, idea, trap, template: template || null, bites: bites || {},
    steps: { lines, pseudo }, ...(check ? { check } : {})
  });

  window.DSA_DECK.cards.push(...[

    F(198,
      "CNV",
      "Infix to Postfix Conversion",
      "Convert an infix expression (letters, + - * / ^ and brackets) to postfix: each operator comes after its two operands. a+b becomes ab+.",
      "a+b*c → abc*+;   a-b-c → ab-c-;   a^b^c → abc^^",
      "Operators wait on a stack; pop the stronger ones first",
      "infix to postfix / reverse polish; precedence and brackets",
      "Build the expression tree with a recursive parser (split at the weakest operator outside brackets), then print it in postorder. The split search costs O(n) per level: O(n²) in the worst case.",
      "Operands go straight to the output, because their order never changes. An operator must wait until its right operand is finished, so it waits on a stack. When a new operator comes, every operator on the stack that must run first is popped to the output: a higher precedence, or an equal precedence that goes left to right. A '(' stays on the stack as a wall. A ')' pops everything back to the '('. At the end pop all. Each token is pushed once and popped once: O(n).",
      "O(n)",
      "O(n)",
      "Equal precedence: pop for left-to-right operators (a-b-c → ab-c-), but do NOT pop for ^, because ^ goes right to left (a^b^c → abc^^). Never pop past '('. Do not put brackets in the output. Compare with the operator on TOP of the stack, not with the bottom.",
      [
        "read '(': out = -, stack = (",
        "read 'a': out = a, stack = (",
        "read '+': out = a, stack = (+",
        "read 'b': out = ab, stack = (+",
        "read ')': out = ab+, stack = -",
        "read '*': out = ab+, stack = *",
        "read 'c': out = ab+c, stack = *",
        "end: pop all → ab+c* ✓"
      ],
      [
        "// prec: ^ 3, * and / 2, + and - 1",
        "stack = []; out = \"\"",
        "for ch in expression:",
        "    if ch is an operand: out += ch",
        "    else if ch == \"(\": push ch",
        "    else if ch == \")\":",
        "        while top != \"(\": out += pop()",
        "        pop()    // throw the \"(\" away",
        "    else:    // operator",
        "        while stack not empty and top != \"(\" and (prec(top) > prec(ch) or (prec(top) == prec(ch) and ch != \"^\")):",
        "            out += pop()",
        "        push ch",
        "while stack not empty: out += pop()",
        "return out"
      ],
      "T19",
      {
        "java": "Do not add char values with +: 'a' + '+' is an int in Java. Keep pieces as String or use StringBuilder.append.",
        "cpp": "Do not add char values with +: 'a' + '+' is an int in C++. Start from std::string(1, c) or use push_back."
      },
      "Assumed the GeeksforGeeks / Striver version: operands are single letters or digits, operators are + - * / ^, ^ goes right to left, no spaces."),

    F(199,
      "CNV",
      "Infix to Prefix Conversion",
      "Convert an infix expression to prefix: each operator comes before its two operands. a+b becomes +ab.",
      "a+b*c → +a*bc;   a-b-c → --abc;   a^b^c → ^a^bc",
      "Reverse, swap brackets, do postfix, reverse back",
      "infix to prefix",
      "Build the expression tree and print it in preorder: O(n²) in the worst case, like #198.",
      "Prefix is the mirror of postfix. Reverse the infix string, so right operands come first, and swap '(' with ')'. Run the infix to postfix loop of #198 on it. Then reverse the output. One rule changes: after the reversal, operators that went left to right (a-b-c) now go right to left, so they must NOT pop on equal precedence. The operator ^ now goes left to right, so it DOES pop on equal precedence. O(n).",
      "O(n)",
      "O(n)",
      "Swap the brackets when you reverse, or the brackets point the wrong way. The equal-precedence rule is the OPPOSITE of #198: pop only if the top is strictly stronger, except for ^. If you copy the rule of #198, a-b-c gives -a-bc instead of --abc.",
      [
        "reverse and swap brackets: c*b+a",
        "read 'c': out = c, stack = -",
        "read '*': out = c, stack = *",
        "read 'b': out = cb, stack = *",
        "read '+': out = cb*, stack = +",
        "read 'a': out = cb*a, stack = +",
        "end: pop all → cb*a+",
        "reverse the result → +a*bc ✓"
      ],
      [
        "s = reverse(expression), with \"(\" and \")\" swapped",
        "out = \"\"; stack = []",
        "for ch in s:",
        "    if ch is an operand: out += ch",
        "    else if ch == \"(\": push ch",
        "    else if ch == \")\":",
        "        while top != \"(\": out += pop()",
        "        pop()",
        "    else:",
        "        // equal precedence: pop ONLY when ch == \"^\"",
        "        while stack not empty and top != \"(\" and (prec(top) > prec(ch) or (prec(top) == prec(ch) and ch == \"^\")):",
        "            out += pop()",
        "        push ch",
        "while stack not empty: out += pop()",
        "return reverse(out)"
      ],
      "T19",
      {
        "java": "Do not add char values with +: 'a' + '+' is an int in Java. Keep pieces as String or use StringBuilder.append.",
        "cpp": "Do not add char values with +: 'a' + '+' is an int in C++. Start from std::string(1, c) or use push_back."
      },
      "Assumed the GeeksforGeeks / Striver version: operands are single letters or digits, operators are + - * / ^, ^ goes right to left, no spaces. Same rules as #198."),

    Mi(200,
      "CNV",
      "Prefix to Infix Conversion",
      "Convert a prefix expression to a fully bracketed infix expression.",
      "+a*bc → (a+(b*c))",
      "Read the string from right to left. An operand goes on a stack. An operator takes the top two items: the FIRST one popped is its left operand, the second one is its right operand. Join them as (left op right) and push the result. At the end one item is left. O(n).",
      "The order of the two pops matters. When you read from the right, the first pop is the LEFT operand. If you swap them, a-b becomes b-a.",
      [
        "read c: push → [c]",
        "read b: push → [c, b]",
        "read *: pop b, then pop c → push (b*c) → [(b*c)]",
        "read a: push → [(b*c), a]",
        "read +: pop a, then pop (b*c) → push (a+(b*c)) → [(a+(b*c))] ✓"
      ],
      [
        "stack = []",
        "for ch in prefix from right to left:",
        "    if ch is an operand: push ch",
        "    else:",
        "        left = pop(); right = pop()",
        "        push \"(\" + left + ch + right + \")\"",
        "return pop()"
      ],
      "T19",
      {},
      "Assumed full brackets around every operator, like (a+(b*c)). The shortest bracket form is not asked."),

    Mi(201,
      "CNV",
      "Prefix to Postfix Conversion",
      "Convert a prefix expression to postfix.",
      "+a*bc → abc*+",
      "Same loop as #200: read from right to left, operands on the stack. An operator pops left first, then right, and pushes left + right + operator. No brackets are needed, because the order of the tokens says everything. O(n).",
      "Pop left first, then right. If you push right + left + operator, the operands swap (a-b becomes ba-). Do not reverse the final string.",
      [
        "read c: push → [c]",
        "read b: push → [c, b]",
        "read *: pop b, then pop c → push bc* → [bc*]",
        "read a: push → [bc*, a]",
        "read +: pop a, then pop bc* → push abc*+ → [abc*+] ✓"
      ],
      [
        "stack = []",
        "for ch in prefix from right to left:",
        "    if ch is an operand: push ch",
        "    else:",
        "        left = pop(); right = pop()",
        "        push left + right + ch",
        "return pop()"
      ],
      "T19"),

    Mi(202,
      "CNV",
      "Postfix to Infix Conversion",
      "Convert a postfix expression to a fully bracketed infix expression.",
      "abc*+ → (a+(b*c))",
      "Read from left to right. An operand goes on a stack. An operator takes the top two items: now the FIRST one popped is the RIGHT operand, because it was pushed last. Join them as (left op right) and push the result. O(n).",
      "This is the opposite of #200: reading from the left, the first pop is the RIGHT operand. If you pop left first, a-b becomes b-a.",
      [
        "read a: push → [a]",
        "read b: push → [a, b]",
        "read c: push → [a, b, c]",
        "read *: pop b, then pop c → push (b*c) → [a, (b*c)]",
        "read +: pop a, then pop (b*c) → push (a+(b*c)) → [(a+(b*c))] ✓"
      ],
      [
        "stack = []",
        "for ch in postfix from left to right:",
        "    if ch is an operand: push ch",
        "    else:",
        "        right = pop(); left = pop()",
        "        push \"(\" + left + ch + right + \")\"",
        "return pop()"
      ],
      "T19",
      {},
      "Assumed full brackets around every operator, like (a+(b*c))."),

    Mi(203,
      "CNV",
      "Postfix to Prefix Conversion",
      "Convert a postfix expression to prefix.",
      "abc*+ → +a*bc",
      "Read from left to right. An operator pops right first, then left, and pushes operator + left + right. The operator moves in front of its two operands, that is all. O(n).",
      "Pop right first, then left (as in #202). If you push the operator in the middle you get infix, not prefix.",
      [
        "read a: push → [a]",
        "read b: push → [a, b]",
        "read c: push → [a, b, c]",
        "read *: pop b, then pop c → push *bc → [a, *bc]",
        "read +: pop a, then pop *bc → push +a*bc → [+a*bc] ✓"
      ],
      [
        "stack = []",
        "for ch in postfix from left to right:",
        "    if ch is an operand: push ch",
        "    else:",
        "        right = pop(); left = pop()",
        "        push ch + left + right",
        "return pop()"
      ],
      "T19"),

    F(204,
      "MON",
      "Next Greater Element",
      "For each element of the array, find the first element to its right that is strictly bigger. Write -1 if there is none.",
      "[2, 10, 12, 1, 11] → [10, 12, -1, 11, -1]",
      "Scan from the right; keep a stack of candidates",
      "next greater / first bigger to the right / for every element",
      "For each i scan to the right until a bigger value: O(n²). A decreasing array is the worst case.",
      "Scan from the right. The stack holds the candidates for 'next greater' of the elements on the left. When a[i] arrives, every candidate on top that is ≤ a[i] is useless: a[i] is closer and at least as big, so it beats them for every element on the left. Pop them. Now the top is the first bigger element to the right of i: that is the answer. Then push a[i]. The stack is decreasing from bottom to top. Each element is pushed once and popped once: O(n).",
      "O(n)",
      "O(n)",
      "Pop while top ≤ a[i], not <: an equal value is not 'greater'. Push AFTER you read the answer, or a[i] answers itself. Empty stack → -1. Here values are enough, but in #207 and #214 you must store indexes.",
      [
        "i = 4, a = 11: pop nothing → answer -1, stack = [11]",
        "i = 3, a = 1: pop nothing → answer 11, stack = [11, 1]",
        "i = 2, a = 12: pop [1, 11] → answer -1, stack = [12]",
        "i = 1, a = 10: pop nothing → answer 12, stack = [12, 10]",
        "i = 0, a = 2: pop nothing → answer 10, stack = [12, 10, 2] ✓"
      ],
      [
        "stack = []",
        "for i from n - 1 down to 0:",
        "    while stack not empty and top <= a[i]: pop",
        "    ans[i] = top if stack not empty else -1",
        "    push a[i]",
        "return ans"
      ],
      "T20",
      {},
      "Assumed the one-array version (GeeksforGeeks / Striver). LeetCode 496 has two arrays: build this answer for nums2 in a map, then look up nums1."),

    F(205,
      "MON",
      "Next Greater Element - 2",
      "The array is circular: after the last element comes the first one again. For each element find the first strictly bigger element when you move right and wrap around. Write -1 if none.",
      "[1, 2, 1] → [2, -1, 2];   [5, 4, 3, 2, 1] → [-1, 5, 5, 5, 5]",
      "Go around twice",
      "circular array, next greater",
      "For each i check the next n − 1 positions with (i + step) % n: O(n²).",
      "A circle can be cut into a line by writing the array twice. The next greater element is always found within the next n − 1 steps, so two copies are enough. Run the loop of #204 from the right over 2n positions (use index i % n). Push every position, but write an answer only when i < n. The first part of the loop (the second copy) only fills the stack with the wrap-around candidates. Each push and pop happens at most 2n times: O(n).",
      "O(n)",
      "O(n)",
      "You do not need a real array of size 2n: use i % n. Write the answer only when i < n. Loop from 2n − 1 down to 0. The biggest element must stay -1 even though it appears twice, so pop with ≤ (strict compare).",
      [
        "i = 5, x = 1: pop nothing (fill only), stack = [1]",
        "i = 4, x = 2: pop [1] (fill only), stack = [2]",
        "i = 3, x = 1: pop nothing (fill only), stack = [2, 1]",
        "i = 2, x = 1: pop [1] → answer 2, stack = [2, 1]",
        "i = 1, x = 2: pop [1, 2] → answer -1, stack = [2]",
        "i = 0, x = 1: pop nothing → answer 2, stack = [2, 1] ✓"
      ],
      [
        "stack = []",
        "for i from 2n - 1 down to 0:",
        "    x = a[i % n]",
        "    while stack not empty and top <= x: pop",
        "    if i < n: ans[i] = top if stack not empty else -1",
        "    push x",
        "return ans"
      ],
      "T20",
      {},
      "Assumed LeetCode 503: strictly greater, -1 if none."),

    F(206,
      "MON",
      "Asteroid Collision",
      "Asteroids move on a line at the same speed. The sign is the direction (+ right, − left) and the size is the absolute value. When two meet, the smaller one explodes; if they are equal, both explode. Return the asteroids left after all collisions, in order.",
      "[5, 10, -5] → [5, 10];   [10, 2, -5] → [10]",
      "Only a right-mover followed by a left-mover collides",
      "collide / explode / survive; signs as directions",
      "Find the first adjacent pair (positive, then negative), resolve it, and repeat until no such pair is left: O(n²).",
      "A collision happens only when the top of the stack moves right (+) and the new asteroid moves left (−). All other cases are safe: same direction, or a left-mover followed by a right-mover (they move apart). Keep a stack of survivors. For a new left-mover: while the top is a smaller right-mover, the top explodes (pop) and the new one goes on. If the top is equal, both explode. If the top is bigger, the new one explodes. If the new one survives all, push it. Each asteroid is pushed once and popped once: O(n). It is the loop of #204, but nothing needs to be sorted.",
      "O(n)",
      "O(n)",
      "Equal sizes: pop the top AND do not push the new one. After the new one beats one asteroid it must face the next top: use a loop, not an if. A left-mover on an empty stack, or on top of another left-mover, is safe: push it.",
      [
        "read 10: no collision → stack = [10]",
        "read 2: no collision → stack = [10, 2]",
        "read -5: 2 explodes; -5 explodes (top 10 is bigger) → stack = [10]",
        "end: stack = [10]; also [8, -8] → [] ✓"
      ],
      [
        "stack = []",
        "for x in asteroids:",
        "    alive = true",
        "    while alive and x < 0 and stack not empty and top > 0:",
        "        if top < -x: pop    // top explodes, x goes on",
        "        else if top == -x: pop; alive = false    // both explode",
        "        else: alive = false    // x explodes",
        "    if alive: push x",
        "return stack"
      ],
      null,
      {},
      "Assumed LeetCode 735: no asteroid has size 0."),

    F(207,
      "MON",
      "Sum of Subarray Minimums",
      "Take the minimum of every contiguous subarray of the array and return the sum of all those minimums, modulo 10^9 + 7.",
      "[3, 1, 2, 4] → 17;   [11, 81, 94, 43, 3] → 444",
      "Count the subarrays where each element is the minimum",
      "sum over ALL subarrays of the min or max",
      "Two loops with a running minimum: O(n²). With a fresh min for each subarray: O(n³).",
      "Turn the question around. Do not ask 'what is the min of this subarray'. Ask 'in how many subarrays is a[i] the min'. Let left = index of the previous smaller element, right = index of the next smaller-or-equal element. A subarray has a[i] as its min if it starts in (left, i] and ends in [i, right): that gives (i − left) · (right − i) subarrays. Add a[i] · count. Both boundaries come from a monotonic stack (like #204 and #210): O(n).",
      "O(n)",
      "O(n)",
      "Ties: use strict on one side and non-strict on the other. For [2, 2] the answer is 6; both strict gives 8 (a subarray counted twice), both non-strict gives 4 (a subarray counted zero times). A missing neighbour means left = −1 and right = n. Store indexes, not values. Take the modulo after each product.",
      [
        "a[0] = 3: left = -1, right = 1, count = (0 − (-1)) · (1 − 0) = 1, adds 3",
        "a[1] = 1: left = -1, right = 4, count = (1 − (-1)) · (4 − 1) = 6, adds 6",
        "a[2] = 2: left = 1, right = 4, count = (2 − (1)) · (4 − 2) = 2, adds 4",
        "a[3] = 4: left = 2, right = 4, count = (3 − (2)) · (4 − 3) = 1, adds 4",
        "total = 3 + 6 + 4 + 4 = 17 ✓"
      ],
      [
        "left = for each i, index of the previous element < a[i], or -1    // pop while top >= a[i]",
        "right = for each i, index of the next element <= a[i], or n    // pop while top > a[i]",
        "total = 0",
        "for i from 0 to n - 1:",
        "    total += a[i] * (i - left[i]) * (right[i] - i)",
        "return total mod 1000000007"
      ],
      "T21",
      {
        "java": "a[i] * (i - left) * (right - i) overflows int: use long and take % 1000000007 after each product.",
        "cpp": "a[i] * (i - left) * (right - i) overflows int: use long long and take % 1000000007 after each product."
      },
      "Assumed LeetCode 907: positive values, answer modulo 10^9 + 7."),

    F(208,
      "MON",
      "Sum of Subarray Ranges",
      "The range of a subarray is its max minus its min. Return the sum of the ranges of all contiguous subarrays.",
      "[1, 2, 3] → 4;   [4, -2, -3, 4, 1] → 59",
      "Sum of all max minus sum of all min",
      "sum of subarray ranges",
      "Loop over all subarrays with a running max and min: O(n²).",
      "Range = max − min, and sums add up: answer = (sum of the max of all subarrays) − (sum of the min of all subarrays). The min part is exactly #207. The max part is the same code on the negated array (max of x = − min of −x). Two O(n) passes.",
      "O(n)",
      "O(n)",
      "The sum is big: use 64-bit (there is no modulo here). Keep the same tie rule in BOTH passes. Negative values are fine, the counting does not care about signs. Do not forget to negate the result of the second pass back.",
      [
        "a[0] = 4: min in 1 subarrays, max in 3 subarrays",
        "a[1] = -2: min in 2 subarrays, max in 2 subarrays",
        "a[2] = -3: min in 9 subarrays, max in 1 subarrays",
        "a[3] = 4: min in 1 subarrays, max in 8 subarrays",
        "a[4] = 1: min in 2 subarrays, max in 1 subarrays",
        "sum of min = -21, sum of max = 38 → 38 − (-21) = 59 ✓"
      ],
      [
        "sumMin = sum over i of a[i] * (i - left[i]) * (right[i] - i)    // as in #207",
        "b = a with every element negated",
        "sumMax = - (same formula on b)",
        "return sumMax - sumMin"
      ],
      "T21",
      {
        "java": "Use long for the counts and the sums (about 10^15 is possible).",
        "cpp": "Use long long for the counts and the sums (about 10^15 is possible)."
      },
      "Assumed LeetCode 2104: no modulo, values can be negative, the answer fits in 64 bit."),

    F(209,
      "MON",
      "Remove K Digits",
      "You get a number as a string of digits and an integer k. Remove exactly k digits so that the new number is as small as possible. Return it with no leading zeros ('0' if nothing is left).",
      "('1432219', 3) → 1219;   ('10200', 1) → 200;   ('10', 2) → 0",
      "A digit that is bigger than the next one should go",
      "remove k digits / smallest number / keep the order",
      "Try every way to keep n − k digits (all subsequences) and take the smallest: O(C(n, k) · n).",
      "The left digits matter most. Look at two neighbours: if a digit is bigger than the next one, removing it makes the number smaller, because a smaller digit takes its place. So scan from the left with a stack: while the top is bigger than the new digit and k > 0, pop it (that is one removal). Then push the digit. The stack stays non-decreasing. If k is still > 0 at the end, the stack is non-decreasing, so the biggest digits are at the end: remove the last k digits. Then remove the leading zeros. O(n).",
      "O(n)",
      "O(n)",
      "Remove the left-over k from the END, not from the start. Strip leading zeros AFTER the removals and return '0' for an empty result. Pop only while k > 0. Use '>' and not '>=': for ('1121', 1) the right answer is 111, but '>=' gives 121, because it spends k on an equal digit.",
      [
        "read 1: pop nothing (k left = 3) → stack = 1",
        "read 4: pop nothing (k left = 3) → stack = 14",
        "read 3: pop [4] (k left = 2) → stack = 13",
        "read 2: pop [3] (k left = 1) → stack = 12",
        "read 2: pop nothing (k left = 1) → stack = 122",
        "read 1: pop [2] (k left = 0) → stack = 121",
        "read 9: pop nothing (k left = 0) → stack = 1219 → end: 1219",
        "('10200', 1) → 200 (leading zeros removed) ✓"
      ],
      [
        "stack = []",
        "for d in digits:",
        "    while k > 0 and stack not empty and top > d: pop; k--",
        "    push d",
        "while k > 0: pop; k--    // remove from the end",
        "result = stack as a string without leading zeros",
        "return result if result not empty else \"0\""
      ],
      "T20",
      {
        "python": "Strings are immutable: use a list as the stack, then ''.join(stack).lstrip('0').",
        "java": "Use StringBuilder as the stack: append, deleteCharAt(length - 1), setLength(length - k) for the tail.",
        "cpp": "Use std::string as the stack: push_back and pop_back."
      },
      "Assumed LeetCode 402: no leading zeros in the answer; if all digits are removed return '0'."),

    Mi(210,
      "MON",
      "Next Smaller Element",
      "For each element find the first element to its right that is strictly smaller. Write -1 if none.",
      "[4, 8, 5, 2, 25] → [2, 5, 2, -1, -1]",
      "Same as #204 with the compare turned around. Scan from the right. Pop while top ≥ a[i]: such a value can never be the next smaller of an element on the left, because a[i] is closer and not bigger. After the pops the top is the answer. O(n).",
      "Pop while top ≥ a[i], because only a strictly smaller value is wanted. Push after you read the answer. Empty stack → -1. Do not copy the ≤ of #204.",
      [
        "i = 4, a = 25: pop nothing → answer -1, stack = [25]",
        "i = 3, a = 2: pop [25] → answer -1, stack = [2]",
        "i = 2, a = 5: pop nothing → answer 2, stack = [2, 5]",
        "i = 1, a = 8: pop nothing → answer 5, stack = [2, 5, 8]",
        "i = 0, a = 4: pop [8, 5] → answer 2, stack = [2, 4] ✓"
      ],
      [
        "stack = []",
        "for i from n - 1 down to 0:",
        "    while stack not empty and top >= a[i]: pop",
        "    ans[i] = top if stack not empty else -1",
        "    push a[i]",
        "return ans"
      ],
      "T20",
      {},
      "Assumed: the first strictly smaller element to the right, -1 if none."),

    F(211,
      "STK",
      "Implement Min Stack",
      "Design a stack with push(x), pop(), top() and getMin(), all in O(1) time. getMin returns the smallest value now in the stack.",
      "push(-2), push(0), push(-3), getMin() → -3, pop(), top() → 0, getMin() → -2",
      "Remember the min at every level",
      "get the min or max of a stack in O(1)",
      "Scan the whole stack in getMin: O(n). Or keep a sorted copy: then push costs O(n).",
      "The min of the stack depends only on what is below and on x. So when you push x, store the pair (x, min of everything up to now). A pop removes the pair, and the old min is back at once, because it was stored one level below. getMin reads the top pair. All operations are O(1); the cost is one extra number per item. To save that number: push x if x ≥ min; else push 2x − min (this value is smaller than the new min x) and set min = x. On pop, a stored value that is < min is such a code, and the old min is 2·min − stored.",
      "O(1) per operation",
      "O(n)",
      "Store the min per level, not one global min: after a pop the global min can be wrong. In the 2x − min trick push the plain x when x == min (use ≥). top() must decode too: when the stored value is < min, the real top is min. Do not read min of an empty stack.",
      [
        "push(-2) → (value, min) pairs = [(-2,-2)]",
        "push(0) → (value, min) pairs = [(-2,-2), (0,-2)]",
        "push(-3) → (value, min) pairs = [(-2,-2), (0,-2), (-3,-3)]",
        "getMin() → -3",
        "pop() → pairs = [(-2,-2), (0,-2)]",
        "top() → 0",
        "getMin() → -2 ✓"
      ],
      [
        "push(x):",
        "    if stack is empty: m = x",
        "    else: m = min(x, stack.top.min)",
        "    stack.push((x, m))",
        "pop(): stack.pop()",
        "top(): return stack.top.value",
        "getMin(): return stack.top.min",
        "// one-number trick: keep a variable mn",
        "// push(x): if empty: push x; mn = x",
        "//          else if x >= mn: push x",
        "//          else: push 2 * x - mn; mn = x",
        "// pop(): t = pop(); if t < mn: mn = 2 * mn - t",
        "// top(): t = stack.top; return t if t >= mn else mn"
      ],
      null,
      {
        "java": "In the one-number trick 2 * x - min can overflow int: use long.",
        "cpp": "In the one-number trick 2 * x - min can overflow int: use long long."
      }),

    F(212,
      "STK",
      "Sliding Window Maximum",
      "A window of size k moves over the array from the left to the right, one step at a time. Return the maximum of each window.",
      "[1, 3, -1, -3, 5, 3, 6, 7], k = 3 → [3, 3, 5, 5, 6, 7]",
      "A deque of indexes with decreasing values",
      "maximum in every window of size k",
      "Take the max of each window: O(n · k).",
      "Keep a deque of indexes whose values decrease from the front to the back. The front is always the max of the window. When a[i] arrives: (1) drop the front if its index left the window (index ≤ i − k); (2) drop from the back every index with a value ≤ a[i], because a[i] is newer and at least as big, so those can never be a max again; (3) add i at the back. From i = k − 1 on, the front gives the answer. Each index enters once and leaves once: O(n).",
      "O(n)",
      "O(k)",
      "Store indexes, not values, or you cannot see that the front left the window. Expire with index ≤ i − k (not <). Write answers only from i = k − 1. The result has n − k + 1 values.",
      [
        "i = 0, a = 1: deque (values) = [1]",
        "i = 1, a = 3: deque (values) = [3]",
        "i = 2, a = -1: deque (values) = [3, -1] → window max = 3",
        "i = 3, a = -3: deque (values) = [3, -1, -3] → window max = 3",
        "i = 4, a = 5: deque (values) = [5], front expired → window max = 5",
        "i = 5, a = 3: deque (values) = [5, 3] → window max = 5",
        "i = 6, a = 6: deque (values) = [6] → window max = 6",
        "i = 7, a = 7: deque (values) = [7] → window max = 7 ✓"
      ],
      [
        "deque = []    // indexes, values decreasing",
        "for i from 0 to n - 1:",
        "    while deque not empty and front <= i - k: pop front",
        "    while deque not empty and a[back] <= a[i]: pop back",
        "    push i at the back",
        "    if i >= k - 1: ans.add(a[front])",
        "return ans"
      ],
      "T20",
      {
        "python": "Use collections.deque: list.pop(0) is O(n).",
        "java": "Use ArrayDeque<Integer> (peekFirst, pollFirst, pollLast) and store the index.",
        "cpp": "Use std::deque<int> of indexes."
      }),

    F(213,
      "STK",
      "Trapping Rainwater",
      "The array gives the heights of bars of width 1. After rain, how many units of water stay between the bars?",
      "[3, 0, 2, 0, 4] → 7;   [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] → 6",
      "Water on a bar = min(left max, right max) − height",
      "trapping rain water / bars and water",
      "For each bar scan left and right for the max: O(n²). With prefix max and suffix max arrays it is O(n) time but O(n) space.",
      "The water on bar i is min(maxLeft, maxRight) − a[i]. Use two pointers l and r that move inward, and two variables lmax and rmax. If a[l] ≤ a[r]: the right side has a bar of at least a[r] ≥ a[l], so the LEFT max is the smaller wall. Water on l = lmax − a[l]. Move l. Else do the same on the right side. O(n) time, O(1) space. (A stack version also works: when a taller bar comes, pop and fill the layer between: O(n) as well.)",
      "O(n)",
      "O(1)",
      "Update lmax BEFORE you compute the water, so the water is never negative. Move only the pointer you just used. n < 3 gives 0. Compare with ≤ or <, both work if you keep it the same on both sides.",
      [
        "l = 0, r = 4: a[l] = 3 ≤ a[r] = 4 → left side, lmax = 3, add 0, total = 0",
        "l = 1, r = 4: a[l] = 0 ≤ a[r] = 4 → left side, lmax = 3, add 3, total = 3",
        "l = 2, r = 4: a[l] = 2 ≤ a[r] = 4 → left side, lmax = 3, add 1, total = 4",
        "l = 3, r = 4: a[l] = 0 ≤ a[r] = 4 → left side, lmax = 3, add 3, total = 7",
        "l == r → total = 7 ✓"
      ],
      [
        "l = 0; r = n - 1; lmax = 0; rmax = 0; total = 0",
        "while l < r:",
        "    if a[l] <= a[r]:",
        "        lmax = max(lmax, a[l]); total += lmax - a[l]; l++",
        "    else:",
        "        rmax = max(rmax, a[r]); total += rmax - a[r]; r--",
        "return total"
      ]),

    F(214,
      "STK",
      "Largest rectangle in a histogram",
      "A histogram has bars of width 1 and heights h[i]. Find the area of the largest rectangle inside the histogram.",
      "[2, 1, 5, 6, 2, 3] → 10",
      "Every bar can be the lowest bar of a rectangle",
      "largest rectangle / histogram / bars",
      "For each bar expand left and right while the bars are not lower: O(n²).",
      "The best rectangle has a lowest bar. That bar stretches left and right until a lower bar stops it. So for each bar we need the previous smaller index and the next smaller index: width = next − prev − 1 and area = h · width. One stack pass finds both. Keep indexes with increasing heights. When bar i is lower than the top, i is the next smaller of the top, and the new top below it is its previous smaller. Pop, and compute the area. Push i at the end. Add a bar of height 0 at i = n to empty the stack. O(n).",
      "O(n)",
      "O(n)",
      "Width after a pop: if the stack is empty the width is i (all bars on the left count), else i − top − 1. It is NOT i − popped index. Empty the stack at the end (height 0 at i = n). Store indexes, not heights. Pop only on a strictly taller top: for equal bars the last one gets a small width, but the first one gets the full width later.",
      [
        "i = 0 (h = 2): push → stack = [0]",
        "i = 1 (h = 1): pop h = 2, width = 1 − (-1) − 1 = 1, area = 2 → stack = [1]",
        "i = 2 (h = 5): push → stack = [1, 2]",
        "i = 3 (h = 6): push → stack = [1, 2, 3]",
        "i = 4 (h = 2): pop h = 6, width = 4 − (2) − 1 = 1, area = 6; pop h = 5, width = 4 − (1) − 1 = 2, area = 10 → stack = [1, 4]",
        "i = 5 (h = 3): push → stack = [1, 4, 5]",
        "i = 6 (h = 0): pop h = 3, width = 6 − (4) − 1 = 1, area = 3; pop h = 2, width = 6 − (1) − 1 = 4, area = 8; pop h = 1, width = 6 − (-1) − 1 = 6, area = 6 → stack = [] ✓"
      ],
      [
        "stack = []; best = 0",
        "for i from 0 to n:",
        "    cur = h[i] if i < n else 0",
        "    while stack not empty and h[top] > cur:",
        "        height = h[pop()]",
        "        left = top if stack not empty else -1",
        "        best = max(best, height * (i - left - 1))",
        "    push i",
        "return best"
      ],
      "T21",
      {
        "java": "Area can pass 2^31 when heights are big: use long.",
        "cpp": "Area can pass 2^31 when heights are big: use long long."
      }),

    F(215,
      "STK",
      "Maximum Rectangles",
      "A matrix has cells '0' and '1'. Find the area of the largest rectangle that contains only 1s.",
      "[[1,0,1,0,0],[1,0,1,1,1],[1,1,1,1,1],[1,0,0,1,0]] → 6",
      "Every row is the bottom of a histogram",
      "largest rectangle of 1s in a matrix",
      "Try every top-left and bottom-right corner and check the cells: O(m² · n²) with prefix sums, more without.",
      "Make heights: for each column count the 1s going up from the current row (reset to 0 at a '0'). The rectangles that have this row as their bottom edge are exactly the rectangles of the histogram of these heights. Solve it with #214. Do this for every row and keep the best. O(m · n): the heights update and the stack pass both cost O(n) per row.",
      "O(m · n)",
      "O(n)",
      "On '0' reset the height to 0, do not subtract. The cells are characters: compare with '1'. An empty matrix gives 0. Reuse one heights array and update it row by row.",
      [
        "row 0: heights = [1, 0, 1, 0, 0], best rectangle ending here = 1",
        "row 1: heights = [2, 0, 2, 1, 1], best rectangle ending here = 3",
        "row 2: heights = [3, 1, 3, 2, 2], best rectangle ending here = 6",
        "row 3: heights = [4, 0, 0, 3, 0], best rectangle ending here = 4 ✓"
      ],
      [
        "h = [0] * columns; best = 0",
        "for each row:",
        "    for j from 0 to columns - 1:",
        "        h[j] = h[j] + 1 if row[j] == \"1\" else 0",
        "    best = max(best, largestRectangle(h))    // #214",
        "return best"
      ],
      "T21",
      {
        "python": "Cells are strings: compare with '1', not with 1.",
        "java": "Cells are char: compare with '1', not with 1.",
        "cpp": "Cells are char: compare with '1', not with 1."
      },
      "Assumed LeetCode 85: cells are the characters '0' and '1'."),

    Mi(216,
      "STK",
      "Stock span problem",
      "For each day the span is the number of days in a row, ending today, with a price ≤ today's price (today counts). Return the span of every day.",
      "[100, 80, 60, 70, 60, 75, 85] → [1, 1, 1, 2, 1, 4, 6]",
      "The span of day i is i − (index of the previous day with a strictly bigger price), or i + 1 if there is none. This is 'previous greater', the mirror of #204. Keep a stack of indexes with decreasing prices. For today pop while the top price ≤ today's price (those days are inside the span). The new top is the previous bigger day. O(n).",
      "Pop while ≤: an equal price is inside the span. Empty stack → span = i + 1. Store indexes, because you need a distance and not the price.",
      [
        "day 0, price 100: pop prices nothing → previous bigger day = none, span = 1",
        "day 1, price 80: pop prices nothing → previous bigger day = 0, span = 1",
        "day 2, price 60: pop prices nothing → previous bigger day = 1, span = 1",
        "day 3, price 70: pop prices [60] → previous bigger day = 1, span = 2",
        "day 4, price 60: pop prices nothing → previous bigger day = 3, span = 1",
        "day 5, price 75: pop prices [60, 70] → previous bigger day = 1, span = 4",
        "day 6, price 85: pop prices [75, 80] → previous bigger day = 0, span = 6 ✓"
      ],
      [
        "stack = []",
        "for i from 0 to n - 1:",
        "    while stack not empty and price[top] <= price[i]: pop",
        "    prev = top if stack not empty else -1",
        "    span[i] = i - prev",
        "    push i",
        "return span"
      ],
      "T20",
      {},
      "Assumed the array version (GeeksforGeeks). LeetCode 901 uses the same stack inside a class with next(price)."),

    F(217,
      "STK",
      "Celebrity Problem",
      "N people and a matrix M. M[i][j] = 1 means person i knows person j. A celebrity is known by everybody and knows nobody. Return the index of the celebrity, or -1 if there is none.",
      "[[0, 1, 0], [0, 0, 0], [0, 1, 0]] → 1;   [[0,1],[1,0]] → -1",
      "One question removes one person",
      "everybody knows him, he knows nobody",
      "For each person check the whole row and the whole column: O(n²).",
      "Ask one question about two people a and b: 'does a know b?' If yes, a is not a celebrity (a celebrity knows nobody). If no, b is not a celebrity (everybody knows a celebrity). In both cases one person is out after one question. So n − 1 questions leave one candidate. (With a stack: push all, pop two, push back the one who can still be the celebrity: the same elimination.) The candidate can still be wrong, because maybe there is no celebrity. So check him: his row must be all 0 and his column all 1, except himself. That is 2(n − 1) more questions. In total at most 3(n − 1) questions: O(n).",
      "O(n)",
      "O(1)",
      "Always verify the last candidate: the elimination only says that nobody else can be the celebrity. Skip j == i in the check (the diagonal can be 1). If a does not know b, move b (not a). Move only one pointer per question.",
      [
        "a = 0, b = 2: M[0][2] = 0 → 0 does not know 2, so 2 is out → b = 1",
        "a = 0, b = 1: M[0][1] = 1 → 0 knows 1, so 0 is out → a = 1",
        "check 1: row is all 0, column is all 1 → celebrity 1",
        "a = 0, b = 1: M[0][1] = 1 → 0 knows 1, so 0 is out → a = 1",
        "check 1: 1 knows 0 → answer -1 ✓"
      ],
      [
        "a = 0; b = n - 1",
        "while a < b:",
        "    if M[a][b] == 1: a++    // a knows b, a is out",
        "    else: b--    // a does not know b, b is out",
        "c = a",
        "for j from 0 to n - 1:",
        "    if j != c and (M[c][j] == 1 or M[j][c] == 0): return -1",
        "return c"
      ],
      null,
      {},
      "Assumed GeeksforGeeks: the diagonal M[i][i] is ignored, and the answer is -1 if there is no celebrity."),

    F(218,
      "STK",
      "LRU Cache",
      "Design a cache with a fixed capacity. get(key) returns the value, or -1 if the key is missing. put(key, value) inserts or updates. When the cache is full, put first removes the least recently used key. Reading or writing a key makes it the most recently used. Both operations must be O(1).",
      "capacity 2: put(1,1), put(2,2), get(1) → 1, put(3,3) evicts 2, get(2) → -1",
      "A hash map for lookup, a doubly linked list for the order",
      "least recently used, O(1) get and put",
      "Keep a list ordered by use: finding a key and moving it costs O(n).",
      "We need two things fast: find a key (hash map) and know the order of use and move a key to the front (doubly linked list). Keep the most recent key at the front and the least recent at the back. The map stores key → node, so we jump to the node in O(1). In a doubly linked list we can cut a node out in O(1), because we know its prev and next, and insert at the front in O(1). Use dummy head and tail nodes, so no case is special. get: move the node to the front. put: if the key exists, update it and move it to the front; else if the cache is full, remove the node before the tail (and its map entry); then add the new node at the front.",
      "O(1) per operation",
      "O(capacity)",
      "The node must store the KEY too, or you cannot delete the map entry when you evict. Change the map and the list in the same step. Updating an existing key also counts as a use. Evict BEFORE you add the new node, and only when the key is new.",
      [
        "put(1, 1); order (newest first) = [1]",
        "put(2, 2); order (newest first) = [2, 1]",
        "get(1) → 1; order (newest first) = [1, 2]",
        "put(3, 3), evict 2; order (newest first) = [3, 1]",
        "get(2) → -1; order (newest first) = [3, 1]",
        "put(4, 4), evict 1; order (newest first) = [4, 3]",
        "get(1) → -1; order (newest first) = [4, 3]",
        "get(3) → 3; order (newest first) = [3, 4] ✓"
      ],
      [
        "// map: key → node;  list: head <-> ... <-> tail, newest right after head",
        "get(key):",
        "    if key not in map: return -1",
        "    cut(node); addFront(node); return node.value",
        "put(key, value):",
        "    if key in map: node.value = value; cut(node); addFront(node); return",
        "    if size == capacity: last = tail.prev; cut(last); delete map[last.key]",
        "    node = new Node(key, value); map[key] = node; addFront(node)"
      ],
      null,
      {
        "python": "OrderedDict gives it in a few lines (move_to_end, popitem(last=False)), but write the list by hand once.",
        "java": "LinkedHashMap with accessOrder = true and removeEldestEntry is the short version.",
        "cpp": "Use std::list and unordered_map<int, list<...>::iterator>; list.splice moves a node to the front in O(1)."
      },
      "Assumed LeetCode 146: capacity ≥ 1."),

    F(219,
      "STK",
      "LFU Cache",
      "Design a cache with a fixed capacity. get(key) returns the value or -1. put(key, value) inserts or updates. When the cache is full, remove the least frequently used key. If several keys have the same use count, remove the least recently used of them. Each get or put of a key adds 1 to its count. Both operations must be O(1).",
      "capacity 2: put(1,1), put(2,2), get(1) → 1, put(3,3) evicts 2, get(3) → 3, put(4,4) evicts 1",
      "A list of keys for every use count",
      "least frequently used, a tie goes to the least recent",
      "Keep (key, count, time) and scan for the smallest on every eviction: O(n) per eviction.",
      "We need the key with the smallest count and, among those, the oldest. Group the keys by count: bucket[c] = keys with count c in order of use, oldest first. Keep the number minFreq. Evict: take the first (oldest) key of bucket[minFreq]. Touch a key: remove it from bucket[c] and add it at the END of bucket[c + 1]. If bucket[c] is now empty and c == minFreq, then minFreq = c + 1 (the key we just moved is there). A new key has count 1, so minFreq = 1. An ordered dictionary (or a linked list) per bucket gives O(1) for remove, append and take the oldest.",
      "O(1) per operation",
      "O(capacity)",
      "Change minFreq only when the bucket of minFreq becomes empty after a touch; after a new insert always set it to 1. Evict BEFORE you insert the new key, or the new key can be evicted. Capacity 0: do nothing. A put on an existing key counts as a use and keeps its count (it does not go back to 1). A touch puts the key at the END of the next bucket, because it is now the most recent there.",
      [
        "put(1, 1); counts = {1: 1}, minFreq = 1",
        "put(2, 2); counts = {1: 1, 2: 1}, minFreq = 1",
        "get(1) → 1; counts = {1: 2, 2: 1}, minFreq = 1",
        "put(3, 3), evict 2; counts = {1: 2, 3: 1}, minFreq = 1",
        "get(2) → -1; counts = {1: 2, 3: 1}, minFreq = 1",
        "get(3) → 3; counts = {1: 2, 3: 2}, minFreq = 2",
        "put(4, 4), evict 1; counts = {3: 2, 4: 1}, minFreq = 1",
        "get(1) → -1; counts = {3: 2, 4: 1}, minFreq = 1 ✓"
      ],
      [
        "// val: key → value;  freq: key → count;  bucket: count → ordered keys (oldest first);  minFreq",
        "touch(key):",
        "    c = freq[key]; remove key from bucket[c]",
        "    if bucket[c] is empty: delete bucket[c]; if minFreq == c: minFreq = c + 1",
        "    freq[key] = c + 1; add key at the end of bucket[c + 1]",
        "get(key): if key not in val: return -1; touch(key); return val[key]",
        "put(key, value):",
        "    if capacity == 0: return",
        "    if key in val: val[key] = value; touch(key); return",
        "    if size == capacity: old = remove the first key of bucket[minFreq]; delete val[old] and freq[old]",
        "    val[key] = value; freq[key] = 1; add key at the end of bucket[1]; minFreq = 1"
      ],
      null,
      {
        "python": "OrderedDict per count: popitem(last=False) takes the oldest key.",
        "java": "HashMap<Integer, LinkedHashSet<Integer>> for the buckets: iterator().next() is the oldest key.",
        "cpp": "One std::list per count and a map from key to iterator; never erase the same iterator twice."
      },
      "Assumed LeetCode 460: capacity can be 0; a put on an existing key counts as one use."),

    F(220,
      "STK",
      "Number of Greater Elements to the Right",
      "You get an array and some query indexes. For each queried index i, count the elements to the right of i that are strictly greater than a[i].",
      "[3, 4, 2, 7, 5, 8, 10, 6], queries [0, 5] → [6, 1]",
      "Merge sort; count while merging",
      "count the greater or smaller elements to the right",
      "For each query scan the part on the right: O(n) per query, O(n · q) in total.",
      "Merge sort splits the array into two halves. For an element of the left half, all elements of the right half are to its RIGHT in the original array. Both halves are already sorted when we merge, so for each left element we count the bigger right-half elements with one moving pointer. Add this to the counter of that element (keep the original indexes next to the values). Pairs inside one half are counted at a lower level, so every pair (i, j) with i < j is counted exactly once, at the merge where it is split. This gives the answer for ALL elements in O(n log n), then each query is a lookup. (A Fenwick tree over the compressed values gives the same.) Same idea as #29 and #30.",
      "O(n log n + q)",
      "O(n)",
      "Sort indexes, not values: the counter belongs to the original index. Count with strict greater: move the pointer while R ≤ L. Count BEFORE you merge the two halves. Do not count pairs inside the same half again.",
      [
        "merge [5] | [2]: 5 gets +0",
        "merge [6] | [1]: 6 gets +0",
        "merge [2, 5] | [1, 6]: 2 gets +1, 5 gets +1",
        "counts per index = [1, 1, 0, 0] ✓"
      ],
      [
        "count = [0] * n",
        "mergesort(indexes):    // sorted by value",
        "    if size <= 1: return indexes",
        "    L = mergesort(left half); R = mergesort(right half)",
        "    j = 0",
        "    for i in L:",
        "        while j < size of R and a[R[j]] <= a[i]: j++",
        "        count[i] += size of R - j",
        "    return merge(L, R) by value",
        "mergesort(0 .. n - 1)",
        "return [count[q] for q in queries]"
      ],
      "T8",
      {
        "java": "Sort an Integer[] of indexes with a comparator, or write the merge on an int[] of indexes."
      },
      "Assumed GeeksforGeeks 'Number of greater elements to the right': the queries are indexes and 'greater' is strict.")

  ]);
})();
