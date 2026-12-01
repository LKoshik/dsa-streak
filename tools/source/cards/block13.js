// DSA Streak flashcards, BLOCK 13: Heaps, ids 269 to 287 (#268 is a theory video, skipped). 19 cards.
// Same deck format as blocks 1 to 8. Pure data, no UI. Card id = sheet problem number.
// Every algorithm here was run against a brute force; all traces come from those runs.
(function () {
  window.DSA_DECK = window.DSA_DECK || { templates: [], cards: [] };

  // ---------- new templates ----------
  window.DSA_DECK.templates.push(...[

    {
      "id": "T35",
      "name": "Array heap: sift down and sift up",
      "block": 13,
      "members": [
        269,
        270,
        271,
        272,
        273,
        274,
        275
      ],
      "useWhen": "You must build, check, fix, fill or empty a heap by hand: heapify, build, push, pop, heap sort. The heap is a complete binary tree stored in an array.",
      "pseudo": [
        "// 0-based: parent of i = (i - 1) / 2;  children of i = 2*i + 1 and 2*i + 2;  last parent = n / 2 - 1",
        "siftDown(a, n, i):                  // min heap, n = heap size",
        "    while true:",
        "        small = i",
        "        if 2*i + 1 < n and a[2*i + 1] < a[small]: small = 2*i + 1",
        "        if 2*i + 2 < n and a[2*i + 2] < a[small]: small = 2*i + 2",
        "        if small == i: return        // no child is smaller",
        "        swap a[i] and a[small]; i = small",
        "siftUp(a, i):",
        "    while i > 0 and a[i] < a[(i - 1) / 2]:",
        "        swap a[i] and a[(i - 1) / 2]; i = (i - 1) / 2"
      ],
      "variants": [
        {
          "label": "Build a heap from an array in O(n)",
          "pseudo": [
            "for i from n / 2 - 1 down to 0:     // last parent first, root last",
            "    siftDown(a, n, i)"
          ]
        },
        {
          "label": "Max heap: flip every comparison",
          "pseudo": [
            "// siftDown: pick the BIGGER child; swap if the child is bigger than a[i]",
            "// siftUp: swap while a[i] is bigger than its parent"
          ]
        },
        {
          "label": "Push and pop",
          "pseudo": [
            "push(x): append x; siftUp(a, size - 1)",
            "pop(): top = a[0]; last = remove the last item; if not empty: a[0] = last; siftDown(a, size, 0); return top"
          ]
        },
        {
          "label": "Heap sort: max heap, then move the top to the back",
          "pseudo": [
            "build a max heap",
            "for end from n - 1 down to 1:",
            "    swap a[0] and a[end]; siftDown(a, end, 0)     // heap size is now end"
          ]
        }
      ],
      "notes": "A heap only promises: every parent is ≤ its children (min heap). It does not sort the array. Sift down is used when the ROOT is wrong (after pop, in heapify). Sift up is used when the LAST item is wrong (after push). Both walk one path, so they cost O(log n). Build from the last parent up is O(n) because most nodes are near the bottom.",
      "bites": {
        "python": "heapq works on a plain list and is a min heap: heapify(a) is O(n). In Python (i − 1) // 2 is −1 when i = 0, so always test i > 0.",
        "java": "new PriorityQueue<>(list) builds in O(n); adding one by one costs O(n log n). (i − 1) / 2 is 0 when i = 0.",
        "cpp": "make_heap(a.begin(), a.end()) builds a MAX heap in O(n). For a min heap pass greater<int>(). (i − 1) / 2 is 0 when i = 0."
      }
    },

    {
      "id": "T36",
      "name": "Top K: keep a heap of size k",
      "block": 13,
      "members": [
        276,
        277,
        278,
        287
      ],
      "useWhen": "You need the k largest, the k smallest, the k-th item, or a stream of such answers, and a full sort is too slow or the data keeps coming.",
      "pseudo": [
        "heap = empty min heap                 // for the k LARGEST keep a MIN heap",
        "for x in items:",
        "    push x into heap",
        "    if size(heap) > k: pop the smallest    // it cannot be one of the k largest",
        "// heap holds the k largest; the top is the k-th largest"
      ],
      "variants": [
        {
          "label": "k smallest: flip to a max heap",
          "pseudo": [
            "heap = empty max heap",
            "for x in items:",
            "    push x",
            "    if size(heap) > k: pop the largest",
            "// the top is the k-th smallest"
          ]
        },
        {
          "label": "Stream: keep the heap between calls",
          "pseudo": [
            "add(x): push x; if size(heap) > k: pop the smallest; return top"
          ]
        },
        {
          "label": "Almost sorted: a heap window of k + 1",
          "pseudo": [
            "heap = first k + 1 items",
            "for each next item: output pop smallest; push the next item",
            "at the end: pop the rest in order"
          ]
        },
        {
          "label": "Top K by count",
          "pseudo": [
            "count each item; push (count, item) into a min heap of size k",
            "pop the smallest count when size > k"
          ]
        }
      ],
      "notes": "Why a MIN heap for the largest: the top is the weakest of the k winners, so it is the one to throw away when a new item comes. Cost O(n log k) time, O(k) space. Quickselect is O(n) on average but changes the array and does not work on a stream.",
      "bites": {
        "python": "heapq.nlargest(k, a) and heapq.nsmallest(k, a) do this for you.",
        "java": "PriorityQueue is a min heap by default: it is what you want for the k largest.",
        "cpp": "priority_queue is a MAX heap. For the k largest use priority_queue<int, vector<int>, greater<int>>."
      }
    },

    {
      "id": "T37",
      "name": "Merge K sorted sources with a heap",
      "block": 13,
      "members": [
        279,
        283,
        285
      ],
      "useWhen": "Many sources are each sorted, and you need the next best item over all of them, one at a time (merge, newest feed, top K sums).",
      "pseudo": [
        "heap = empty heap                       // min heap for smallest first, max heap for biggest first",
        "for each source s: if s is not empty: push (first item of s, s, position 0)",
        "while heap is not empty and we need more output:",
        "    (value, s, pos) = pop the best",
        "    output value",
        "    if s has an item at pos + 1: push (that item, s, pos + 1)"
      ],
      "variants": [
        {
          "label": "Newest first: max heap on time (Design Twitter)",
          "pseudo": [
            "push (time of the last tweet, id, user, index) for each user you follow",
            "pop; output id; if index > 0: push the previous tweet of the same user"
          ]
        },
        {
          "label": "Pairs A[i] + B[j]: two next moves and a seen set",
          "pseudo": [
            "sort A and B from big to small; push (A[0] + B[0], 0, 0); seen = {(0, 0)}",
            "pop (sum, i, j); then for (i + 1, j) and (i, j + 1): if inside and not in seen: mark seen, push it"
          ]
        }
      ],
      "notes": "The heap holds only ONE item per source, so it has at most k items and each step costs O(log k). Total O(N log k) for N output items. The source is hidden inside the heap entry, so you know where the next item comes from.",
      "bites": {
        "python": "Use tuples (value, source index, position). The index is unique, so Python never has to compare two list nodes (that would crash).",
        "java": "Give PriorityQueue a comparator: (a, b) -> Integer.compare(a.val, b.val). Do not write a.val - b.val, it can overflow.",
        "cpp": "priority_queue is a MAX heap. For a min heap write a compare struct (a->val > b->val) or use greater<> on pairs."
      }
    },

    {
      "id": "T38",
      "name": "Greedy with a heap: always take the best now",
      "block": 13,
      "members": [
        281,
        282,
        284
      ],
      "useWhen": "At every step you must take the smallest or the largest available item, and taking it can make new items available.",
      "pseudo": [
        "heap = all items, best first (min heap or max heap)",
        "while heap is not empty:",
        "    take the best item from the top",
        "    use it; if it creates something new (a joined stick, a task that is ready again), push that into the heap"
      ],
      "variants": [
        {
          "label": "Join the two smallest (Huffman)",
          "pseudo": [
            "while size(heap) > 1: a = pop; b = pop; cost = cost + a + b; push a + b"
          ]
        },
        {
          "label": "Cooldown queue: idle if the heap is empty (Task Scheduler)",
          "pseudo": [
            "time++; if heap not empty: run the largest count, put it in a queue with ready time time + n",
            "if the queue front is ready at this time: push it back into the heap",
            "keep looping while heap OR queue is not empty"
          ]
        },
        {
          "label": "The smallest card must start a group (Hand of Straights)",
          "pseudo": [
            "first = top of heap; take first, first + 1, ..., first + W - 1",
            "a card whose count becomes 0 must be the top of the heap"
          ]
        }
      ],
      "notes": "The greedy choice is safe because of an exchange argument: the smallest item (or the most frequent task) cannot be better used later. The heap only gives you the best item fast, O(log n) each.",
      "bites": {
        "python": "heapq has no max heap: push the negative value and negate it when you pop.",
        "java": "new PriorityQueue<>(Collections.reverseOrder()) is a max heap. Use long for sums that can grow.",
        "cpp": "priority_queue<int> is a max heap. A min heap is priority_queue<int, vector<int>, greater<int>>. Use long long for sums."
      }
    }

  ]);

  // ---------- helpers ----------
  const F = (id, group, name, question, example, hint, signal, brute, better, time, space, trap, lines, pseudo, template, bites, check) => ({
    id, type: "full", block: 13, group, name, question, example, hint, signal, brute, better, time, space, trap,
    steps: { lines, pseudo }, template: template || null, bites: bites || {}, ...(check ? { check } : {})
  });
  const Mi = (id, group, name, question, example, idea, trap, lines, pseudo, template, bites, check) => ({
    id, type: "mini", block: 13, group, name, question, example, idea, trap, template: template || null, bites: bites || {},
    steps: { lines, pseudo }, ...(check ? { check } : {})
  });

  window.DSA_DECK.cards.push(...[

    F(269,
      "HEAP",
      "Heapify Algorithm",
      "An array is a min heap everywhere except at index i: both subtrees of i are already heaps, but a[i] may be too big. Fix the array so the subtree of i is a heap. Use 0-based indexes.",
      "[9, 3, 5, 4, 6, 8, 7], i = 0 → [3, 4, 5, 9, 6, 8, 7]",
      "Swap with the smaller child, repeat",
      "one value is out of place; both subtrees are already heaps; 'heapify', 'sift down', 'fix the heap after pop'",
      "Sort the array: a sorted array is a heap. But it costs O(n log n) and ignores that the subtrees are already heaps.",
      "The root of the subtree may be bigger than a child. Look at the two children and take the smaller one. If a[i] is not bigger than it, stop: the heap rule holds. If it is bigger, swap them. Now the smaller child sits above the other child, so that pair is fine. The big value moved one level down and may break the rule there, so repeat from that index. Each swap goes one level down, so there are at most log n swaps.",
      "O(log n)",
      "O(1)  (a loop, no recursion)",
      "Pick the smaller of the TWO children, not always the left one. If you swap with the larger child, the other child is smaller than its new parent. Test 2i + 1 < n and 2i + 2 < n before you read a child: a node can have one child or none. Stop when no child is smaller (use <, so equal values do not cause extra swaps). In heap sort n is the heap size, not the array length (see #275).",
      [
        "start [9, 3, 5, 4, 6, 8, 7]: both subtrees of index 0 are heaps, but 9 is too big",
        "index 0: smaller child is at index 1 → swap → [3, 9, 5, 4, 6, 8, 7]",
        "index 1: smaller child is at index 3 → swap → [3, 4, 5, 9, 6, 8, 7]",
        "index 3: no smaller child → stop → [3, 4, 5, 9, 6, 8, 7] ✓"
      ],
      [
        "siftDown(a, n, i):          // min heap, 0-based, n = heap size",
        "    while true:",
        "        small = i",
        "        if 2*i + 1 < n and a[2*i + 1] < a[small]: small = 2*i + 1",
        "        if 2*i + 2 < n and a[2*i + 2] < a[small]: small = 2*i + 2",
        "        if small == i: return        // no child is smaller",
        "        swap a[i] and a[small]; i = small"
      ],
      "T35",
      {},
      "Assumed a MIN heap with 0-based indexes. For a max heap flip every < and > (see #272)."),

    F(270,
      "HEAP",
      "Build heap from a given Array",
      "Turn any array into a min heap, in place.",
      "[5, 3, 8, 1, 9, 2] → [1, 3, 2, 5, 9, 8]",
      "Fix the nodes from the last parent up to the root",
      "make a heap from an array; 'heapify the array'; O(n) wanted",
      "Push the numbers one by one into an empty heap (sift up each time): O(n log n).",
      "A leaf is already a heap of size 1, so skip all leaves. The last parent is at index n/2 − 1. Sift down each node from there back to index 0. When we fix node i, both its subtrees are already heaps, so one sift down (#269) is enough. It is O(n), not O(n log n), because most nodes are near the bottom: half the nodes are leaves and cost 0, a quarter move at most 1 step, an eighth at most 2 steps, and so on. The sum of these steps is less than n.",
      "O(n)",
      "O(1)",
      "Go DOWN from n/2 − 1 to 0. If you go from the root up, the subtrees are not heaps yet and the result breaks: [5, 3, 8, 1, 9, 2] gives [3, 1, 2, 5, 9, 8], and 3 is bigger than 1. Do not start at n − 1: leaves need no work. For n = 0 or 1 the loop does nothing.",
      [
        "i = 2: 8 moves down to index 5 → [5, 3, 2, 1, 9, 8]",
        "i = 1: 3 moves down to index 3 → [5, 1, 2, 3, 9, 8]",
        "i = 0: 5 moves down to index 3 → [1, 3, 2, 5, 9, 8]",
        "heap = [1, 3, 2, 5, 9, 8] ✓",
        "wrong order (i from 0 up): [5, 3, 8, 1, 9, 2] → [3, 1, 2, 5, 9, 8], and 3 > 1 ✗"
      ],
      [
        "for i from n / 2 - 1 down to 0:       // last parent first, root last",
        "    siftDown(a, n, i)                 // see #269"
      ],
      "T35",
      {
        "python": "heapq.heapify(a) does this in O(n).",
        "java": "new PriorityQueue<>(list) builds in O(n). Adding one by one is O(n log n).",
        "cpp": "make_heap(a.begin(), a.end()) builds a MAX heap in O(n). For a min heap use make_heap with greater<int>()."
      },
      "Assumed a MIN heap, in place, 0-based. For a max heap flip the comparisons (see #274)."),

    F(271,
      "HEAP",
      "Implement Min Heap",
      "Build a min heap class with push(x), pop() that removes and returns the smallest, and peek() that returns the smallest without removing it. Use an array.",
      "push 5, 3, 8, 1; pop → 1; the heap is now [3, 5, 8]",
      "Push: sift up. Pop: last item to the root, sift down",
      "implement a priority queue or min heap; push and pop in O(log n)",
      "Unsorted array: push is O(1) but pop must scan for the smallest: O(n). Sorted array: pop is cheap but push must insert in order: O(n).",
      "Keep a complete binary tree in an array: the parent of i is (i − 1)/2 and the children are 2i + 1 and 2i + 2. push: put x at the END (it is the only place that keeps the tree complete), then swap it up while it is smaller than its parent. pop: the smallest is at index 0. Move the LAST item to index 0 and cut the last place, so the tree stays complete. Then sift down (#269). Both walk one path of height log n. peek is a[0].",
      "push O(log n), pop O(log n), peek O(1)",
      "O(n)",
      "In pop, save a[0] BEFORE you overwrite it. Remove the last item first; only if the heap is still not empty put it at the root (with one item there is nothing to put back). pop and peek on an empty heap need a check. Sift up must stop at i = 0. Sift down must test both child indexes against the new size.",
      [
        "push 5: no swap → [5]",
        "push 3: 1 swap(s) up → [3, 5]",
        "push 8: no swap → [3, 5, 8]",
        "push 1: 2 swap(s) up → [1, 3, 8, 5]",
        "pop: take 1, move the last item 5 to the root, sift down → [3, 5, 8]",
        "peek → 3 (just a[0]) ✓"
      ],
      [
        "push(x):",
        "    a.append(x); i = size - 1",
        "    while i > 0 and a[i] < a[(i - 1) / 2]:       // parent",
        "        swap a[i] and a[(i - 1) / 2]; i = (i - 1) / 2",
        "pop():",
        "    top = a[0]; last = remove the last item",
        "    if size > 0: a[0] = last; siftDown(a, size, 0)    // see #269",
        "    return top",
        "peek(): return a[0]"
      ],
      "T35",
      {
        "python": "(i − 1) // 2 is −1 when i = 0, and a[−1] is the LAST item. Always test i > 0 first.",
        "java": "(i − 1) / 2 is 0 when i = 0 (division rounds to zero), so the root would be compared with itself. Test i > 0. PriorityQueue is the ready made version.",
        "cpp": "(i − 1) / 2 is 0 when i = 0. Test i > 0. std::priority_queue is the ready made version, but it is a MAX heap."
      },
      "Assumed a min heap of integers with 0-based indexes."),

    Mi(272,
      "HEAP",
      "Implement Max Heap",
      "Build a max heap class with push(x), pop() that removes the biggest, and peek().",
      "push 4, 9, 2, 7; pop → 9",
      "It is the same code as #271 with every comparison flipped. Sift up while the new item is BIGGER than its parent. Sift down by choosing the BIGGER child, and swap while that child is bigger than the item. The biggest item sits at index 0. Cost: push and pop O(log n), peek O(1).",
      "Flip BOTH places (sift up and sift down). If only one is flipped, the heap breaks. In sift down pick the larger child, not the smaller one.",
      [
        "push 4: no swap → [4]",
        "push 9: 1 swap(s) up → [9, 4]",
        "push 2: no swap → [9, 4, 2]",
        "push 7: 1 swap(s) up → [9, 7, 2, 4]",
        "pop: take 9, move the last item 4 to the root, sift down → [7, 4, 2] ✓"
      ],
      [
        "push(x): a.append(x); i = size - 1",
        "    while i > 0 and a[i] > a[(i - 1) / 2]: swap a[i] and a[(i - 1) / 2]; i = (i - 1) / 2",
        "pop(): top = a[0]; last = remove the last item",
        "    if size > 0: a[0] = last; siftDown(a, size, 0)    // pick the BIGGER child; swap if it is bigger",
        "    return top"
      ],
      "T35",
      {
        "python": "heapq has no max heap: push −x and negate the value when you pop.",
        "java": "new PriorityQueue<>(Collections.reverseOrder()). Do not write (a, b) -> b - a, it can overflow: use Integer.compare(b, a).",
        "cpp": "priority_queue<int> is already a max heap."
      }),

    Mi(273,
      "HEAP",
      "Check if an array represents a min heap",
      "Given an array, tell whether it is a min heap: every parent is ≤ its children, with the usual 0-based layout.",
      "[1, 3, 2, 4, 5] → true;   [2, 3, 1, 4] → false",
      "Check only the PARENTS: indexes 0 to n/2 − 1 (a leaf has no children). For each parent i compare a[i] with a[2i + 1], and with a[2i + 2] when it exists. If a child is smaller, the answer is false. One pass, O(n) time, O(1) space.",
      "The last parent can have only a LEFT child (when n is even): test 2i + 2 < n before you read it. Equal values are allowed (parent ≤ child, so use < to find a fault). The empty array and a one-item array are heaps.",
      [
        "[1, 3, 2, 4, 5]:",
        "i = 0: parent 1, children [3, 2] → ok",
        "i = 1: parent 3, children [4, 5] → ok",
        "→ true ✓",
        "[2, 3, 1, 4]:",
        "i = 0: parent 2, children [3, 1] → a child is smaller → not a heap",
        "→ false ✓"
      ],
      [
        "for i from 0 to n / 2 - 1:                 // parents only",
        "    if a[2*i + 1] < a[i]: return false",
        "    if 2*i + 2 < n and a[2*i + 2] < a[i]: return false",
        "return true"
      ],
      "T35",
      {},
      "Assumed a MIN heap, 0-based, equal values allowed. An empty array or one item gives true."),

    Mi(274,
      "HEAP",
      "Convert Min Heap to Max Heap",
      "You get an array that is a min heap. Rearrange it in place so that it is a max heap.",
      "[1, 3, 2, 6, 4, 5] → [6, 4, 5, 3, 1, 2]   (any valid max heap is fine)",
      "The min heap order does not help, so just build a max heap from the array: sift down from index n/2 − 1 to 0 with every comparison flipped (#270). O(n) time, O(1) space.",
      "Do not just reverse the array: [1, 3, 2, 6, 4, 5] reversed is [5, 4, 6, 2, 3, 1], and 5 is above 6, so it is not a max heap. Going from the root down is also wrong (see #270). Flip every comparison: choose the bigger child.",
      [
        "min heap [1, 3, 2, 6, 4, 5]; build a max heap from it (flip every comparison)",
        "i = 2: 2 moves down to index 5 → [1, 3, 5, 6, 4, 2]",
        "i = 1: 3 moves down to index 3 → [1, 6, 5, 3, 4, 2]",
        "i = 0: 1 moves down to index 4 → [6, 4, 5, 3, 1, 2]",
        "max heap = [6, 4, 5, 3, 1, 2] ✓",
        "reverse is NOT enough: [5, 4, 6, 2, 3, 1] has 5 above 6 ✗"
      ],
      [
        "for i from n / 2 - 1 down to 0:",
        "    siftDown(a, n, i)      // max version: pick the BIGGER child, swap if it is bigger than a[i]"
      ],
      "T35",
      {
        "cpp": "make_heap(a.begin(), a.end()) builds a MAX heap directly (the default compare is less)."
      },
      "Assumed the answer is any valid max heap in place; the exact order can differ from another solution."),

    F(275,
      "HEAP",
      "Heap Sort",
      "Sort an array in increasing order, in place, with a heap.",
      "[4, 10, 3, 5, 1] → [1, 3, 4, 5, 10]",
      "Max heap; move the top to the back, repeat",
      "sort in place with O(n log n) worst case and no extra space; 'heap sort'",
      "Selection sort: find the biggest item n times, O(n²). Or put all items into a min heap and pop n times: O(n log n) but it needs O(n) extra space.",
      "Build a max heap in place (#270). The biggest item is at index 0, which is its final place at the back. Swap a[0] with the last item of the heap. The heap is now one item smaller, and the new root may be wrong, so sift it down (#269) inside the first end items only. Repeat with a smaller heap each time. The sorted part grows from the back.",
      "O(n log n)",
      "O(1)",
      "Sift down with the heap size end, NOT n. If you use n, the sorted tail is touched and destroyed. Build with i from n/2 − 1 DOWN to 0. Use a MAX heap for increasing order (a min heap sorts in decreasing order). Loop end from n − 1 down to 1. Heap sort is not stable: equal items can change order.",
      [
        "build max heap: [10, 5, 3, 4, 1]",
        "end = 4: top goes to index 4, sift down in the first 4 items → [5, 4, 3, 1, 10]",
        "end = 3: top goes to index 3, sift down in the first 3 items → [4, 1, 3, 5, 10]",
        "end = 2: top goes to index 2, sift down in the first 2 items → [3, 1, 4, 5, 10]",
        "end = 1: top goes to index 1, sift down in the first 1 items → [1, 3, 4, 5, 10] ✓ sorted"
      ],
      [
        "for i from n / 2 - 1 down to 0: siftDown(a, n, i)       // max heap, see #270",
        "for end from n - 1 down to 1:",
        "    swap a[0] and a[end]                  // the biggest goes to its final place",
        "    siftDown(a, end, 0)                   // the heap size is now end"
      ],
      "T35",
      {
        "cpp": "make_heap + sort_heap do exactly this in place (the default compare gives increasing order)."
      },
      "Assumed in place, increasing order, a plain array of numbers."),

    F(276,
      "HEAP",
      "K-th Largest element in an array",
      "Given an array and k, return the k-th largest element in sorted order (not the k-th distinct one). k counts from 1.",
      "[3, 2, 1, 5, 6, 4], k = 2 → 5;   [3, 2, 3, 1, 2, 4, 5, 5, 6], k = 4 → 4",
      "Keep only the k biggest in a min heap",
      "'k-th largest' or 'k-th smallest'; no need to sort everything",
      "Sort in decreasing order and take index k − 1: O(n log n).",
      "Keep a MIN heap that holds the k biggest numbers seen so far. When a new number comes, push it. If the heap now has k + 1 numbers, pop the top: the top is the smallest, so it cannot be one of the k biggest. At the end the heap holds the k biggest, and its top is the smallest of them, which is the k-th largest. Each push or pop costs log k, so the total is O(n log k).",
      "O(n log k)",
      "O(k)",
      "Use a MIN heap for the k-th LARGEST (a max heap would throw away the wrong numbers). Pop when the size is k + 1, not k. Equal numbers count separately: in the second example the 4th largest of 6, 5, 5, 4, ... is 4. The answer is the top only after all numbers are read. For the same trick on a stream see #277. Quickselect is O(n) on average but changes the array.",
      [
        "x = 3: heap = [3]",
        "x = 2: heap = [2, 3]",
        "x = 1: heap = [2, 3] (size was 3, popped 1)",
        "x = 5: heap = [3, 5] (size was 3, popped 2)",
        "x = 6: heap = [5, 6] (size was 3, popped 3)",
        "x = 4: heap = [5, 6] (size was 3, popped 4)",
        "top = 5 → 2nd largest ✓",
        "[3, 2, 3, 1, 2, 4, 5, 5, 6], k = 4 → 4 (equal numbers count as separate) ✓"
      ],
      [
        "heap = empty min heap",
        "for x in a:",
        "    push x into heap",
        "    if size(heap) > k: pop the smallest",
        "return top of heap"
      ],
      "T36",
      {
        "python": "heapq.nlargest(k, a)[-1] gives the same answer.",
        "java": "PriorityQueue<Integer> is a min heap by default: exactly what you need here.",
        "cpp": "priority_queue is a MAX heap. Use priority_queue<int, vector<int>, greater<int>> for this card."
      },
      "Assumed LeetCode 215: k-th largest in sorted order, equal numbers count separately, 1 ≤ k ≤ n."),

    F(277,
      "HEAP",
      "Kth largest element in a stream of running integers",
      "Design a class with KthLargest(k, nums) and add(val). Each add inserts val into the stream and returns the k-th largest of all numbers so far.",
      "k = 3, nums = [4, 5, 8, 2]; add [3, 5, 10, 9, 4] → [4, 5, 5, 8, 8]",
      "Same size-k min heap as #276, kept between calls",
      "'in a stream', 'running', the answer is asked again after every new number",
      "Store all numbers and sort after every add: O(n log n) per call.",
      "Keep a min heap with the k biggest numbers (the idea of #276). The constructor adds all of nums one by one. For add(val): push val; if the heap has k + 1 numbers, pop the smallest; return the top. The top is the k-th largest because the heap holds exactly the k biggest. Each add costs O(log k) and memory is O(k), no matter how long the stream is.",
      "O(log k) per add",
      "O(k)",
      "The heap size is at most k, so memory does not grow. The constructor can get fewer than k numbers: then the heap has fewer than k items and its top is not the k-th largest yet; the problem promises that after each add there are at least k numbers. Pop AFTER the push (push then pop), so the new number is also tested.",
      [
        "k = 3, start [4, 5, 8, 2]: heap = [4, 5, 8]",
        "add 3: heap = [4, 5, 8] → 4",
        "add 5: heap = [5, 5, 8] → 5",
        "add 10: heap = [5, 10, 8] → 5",
        "add 9: heap = [8, 9, 10] → 8",
        "add 4: heap = [8, 9, 10] → 8 ✓"
      ],
      [
        "init(k, nums): heap = empty min heap; for x in nums: add(x)",
        "add(val):",
        "    push val into heap",
        "    if size(heap) > k: pop the smallest",
        "    return top of heap          // the k-th largest"
      ],
      "T36",
      {
        "python": "Use heapq.heappush and heappop on a list. heapq.heappushpop(h, v) pushes then pops in one step.",
        "java": "PriorityQueue<Integer>: offer(val), then poll() if size() > k; peek() is the answer.",
        "cpp": "priority_queue<int, vector<int>, greater<int>> pq; push, pop and top. top() on an empty queue is undefined."
      },
      "Assumed LeetCode 703: after every add there are at least k numbers; equal numbers count separately."),

    F(278,
      "HEAP",
      "Sort a K-Sorted Array",
      "Every item of the array is at most k places away from its place in the sorted array. Sort the array.",
      "[6, 5, 3, 2, 8, 10, 9], k = 3 → [2, 3, 5, 6, 8, 9, 10]",
      "The smallest is always in the first k + 1 items",
      "'each element is at most k places from its sorted position'; 'nearly sorted'",
      "Sort the whole array: O(n log n). Or insertion sort: each item moves at most k places, so O(n·k).",
      "The smallest remaining item can be at most k places to the right of where it should be, so it is always among the next k + 1 items. Put the first k + 1 items in a min heap. Pop the smallest: it is the first output. Then push the next item from the array, so the heap again holds the next k + 1 candidates, and pop again. When the array ends, pop all that is left. The heap has at most k + 1 items, so each step is O(log k) and the total is O(n log k).",
      "O(n log k)",
      "O(k)",
      "The window is k + 1 items, not k. With k items the answer can be wrong: a = [7, 0], k = 1 gives [7, 0] instead of [0, 7]. Pop first, then push the next item. If the array has fewer than k + 1 items, the heap just holds all of them. For k = 0 the array is already sorted. Same size-k heap idea as #276.",
      [
        "k = 3: heap = first 4 items = [2, 5, 3, 6]",
        "pop 2, push 8 → heap = [3, 5, 8, 6], out = [2]",
        "pop 3, push 10 → heap = [5, 6, 8, 10], out = [2, 3]",
        "pop 5, push 9 → heap = [6, 9, 8, 10], out = [2, 3, 5]",
        "pop the rest → [2, 3, 5, 6, 8, 9, 10] ✓"
      ],
      [
        "heap = first k + 1 items of a (a min heap)       // all of a if n < k + 1",
        "for i from k + 1 to n - 1:",
        "    output pop the smallest from heap",
        "    push a[i] into heap",
        "while heap is not empty: output pop the smallest"
      ],
      "T36",
      {
        "python": "heapq.heapreplace(h, x) pops the smallest FIRST and then pushes x: that is the order you want here (heappushpop is the opposite order).",
        "cpp": "priority_queue is a MAX heap by default: pass greater<int> so the smallest comes out first."
      },
      "Assumed GeeksforGeeks 'Sort a nearly sorted (K sorted) array': each item is at most k places from its sorted place; the array is sorted in increasing order."),

    F(279,
      "HEAP",
      "Merge K sorted Lists",
      "You are given k sorted linked lists. Merge them into one sorted linked list and return its head.",
      "[[1, 4], [1, 3], [2, 6]] → [1, 1, 2, 3, 4, 6]   (lists are shown as arrays)",
      "Keep only the head of each list in a min heap",
      "'merge k sorted ...'; many sorted sources",
      "Put all values in an array and sort: O(N log N). Or merge the lists one after another into a growing result: O(N·k). N = total number of nodes.",
      "The smallest of all items is always the head of one of the lists. Keep the current head of each list in a min heap (at most k items). Pop the smallest head, attach it to the result, and push the next node of the same list. Each node enters and leaves the heap once, and each heap step costs O(log k). So the total is O(N log k) time and O(k) space. Join the nodes with a dummy head (see the dummy node idea in T10).",
      "O(N log k)",
      "O(k)  (the heap; the result reuses the nodes)",
      "Skip empty lists when you fill the heap. Two heads can have the same value, so the heap must never compare two nodes: add the list index as a tie break (or use a comparator on the value only). Push the NEXT node only after you pop (not the whole list). Remember the dummy head, and set the last next to null (it is already null when you reuse the nodes).",
      [
        "start: heap has the first item of each list: [(1, 'L0'), (1, 'L1'), (2, 'L2')]",
        "pop 1 (L0) → out = [1], push 4",
        "pop 1 (L1) → out = [1, 1], push 3",
        "pop 2 (L2) → out = [1, 1, 2], push 6",
        "pop 3 (L1) → out = [1, 1, 2, 3], L1 is empty",
        "pop 4 (L0) → out = [1, 1, 2, 3, 4], L0 is empty",
        "pop 6 (L2) → out = [1, 1, 2, 3, 4, 6], L2 is empty",
        "[1, 1, 2, 3, 4, 6] ✓"
      ],
      [
        "heap = empty min heap                  // items: (value, list index, node)",
        "for each list: if it is not empty: push (head value, index, head)",
        "dummy = new node; tail = dummy",
        "while heap is not empty:",
        "    (value, index, node) = pop the smallest",
        "    tail.next = node; tail = node",
        "    if node.next != null: push (node.next.value, index, node.next)",
        "return dummy.next"
      ],
      "T37",
      {
        "python": "Push (value, index, node): the unique index stops Python from comparing two ListNode objects (that raises a TypeError).",
        "java": "PriorityQueue<ListNode> needs a comparator: (a, b) -> Integer.compare(a.val, b.val).",
        "cpp": "priority_queue is a MAX heap. Write struct Cmp { bool operator()(ListNode* a, ListNode* b) { return a->val > b->val; } }."
      },
      "Assumed LeetCode 23: an array of k sorted linked lists (some can be empty); the answer is sorted in increasing order."),

    Mi(280,
      "HEAP",
      "Replace Elements by Their Rank",
      "Replace each element by its rank: the smallest value gets rank 1, the next bigger value rank 2, and so on. Equal values get the same rank.",
      "[20, 15, 26, 2, 98, 6] → [4, 3, 5, 1, 6, 2];   [10, 10, 5] → [2, 2, 1]",
      "Take the sorted DISTINCT values and give them ranks 1, 2, 3, ... in a map. Then replace each element by its rank from the map. A min heap gives the same order: pop all values and give a new rank only when the value is new. O(n log n) time, O(n) space.",
      "Equal values must share one rank, so take distinct values (a set), not the sorted array: otherwise the ranks have gaps or repeat wrongly. Ranks start at 1, not 0. Do not look for the rank with indexOf in the sorted array (O(n²)). Keep the original order of the answer.",
      [
        "[20, 15, 26, 2, 98, 6]: sorted distinct = [2, 6, 15, 20, 26, 98]",
        "rank map = {2: 1, 6: 2, 15: 3, 20: 4, 26: 5, 98: 6}",
        "→ [4, 3, 5, 1, 6, 2] ✓",
        "[10, 10, 5] → [2, 2, 1] (equal values share a rank) ✓"
      ],
      [
        "u = sorted distinct values of a",
        "rank = empty map",
        "for i from 0 to size(u) - 1: rank[u[i]] = i + 1",
        "for i from 0 to n - 1: a[i] = rank[a[i]]"
      ],
      null,
      {
        "python": "{x: i + 1 for i, x in enumerate(sorted(set(a)))} builds the map in one line.",
        "java": "Use a TreeSet or sort a copy and remove equal values; a HashMap<Integer, Integer> gives the rank in O(1).",
        "cpp": "sort a copy, erase(unique(...)), then use a map or lower_bound to find the rank."
      },
      "Assumed GeeksforGeeks 'Replace elements by its rank': rank 1 for the smallest, equal numbers share a rank, no gaps (same as LeetCode 1331)."),

    F(281,
      "HEAP",
      "Task Scheduler",
      "tasks is a list of letters, each letter is one task, and one task takes 1 time unit. After a task, the same letter must wait n time units before it runs again. In the waiting time the CPU can run other tasks or stay idle. Return the least number of time units to finish all tasks.",
      "A A A B B B, n = 2 → 8   (A B _ A B _ A B);   A A A, n = 2 → 7",
      "Always run the task with the most copies left",
      "'cooldown between the same tasks'; 'least time'; idle slots",
      "Try all orders of tasks, with idle slots (BFS over the states): exponential. I used this only to check the answer on tiny inputs.",
      "Greedy: at each time unit run the available task that has the MOST copies left, because the biggest group is the hardest to place later. Keep the counts in a max heap. After you run a task with c copies left, it cannot run for n units: put it in a queue with the time when it is ready again (time + n). At the end of every time unit, if the front of the queue is ready, push it back into the heap. If the heap is empty but the queue is not, this unit is idle. Stop when both are empty. (There is also an O(n) formula: max(number of tasks, (maxCount − 1)·(n + 1) + how many tasks have maxCount).)",
      "O(T)  (T = the answer; the heap has at most 26 items)",
      "O(1)  (at most 26 letters)",
      "Do not stop when the heap is empty: the queue can still hold waiting tasks and the idle time must be counted. With 'while heap not empty' only, A A A and n = 2 gives 1 instead of 7. Put a task back into the queue only if copies are left. A task that runs at time t can run again at time t + n + 1, so the queue is checked at the END of each time unit. n = 0 works with the same code.",
      [
        "t=1: run A (2 left), can run again at t=4",
        "t=2: run B (2 left), can run again at t=5",
        "t=3: heap is empty, queue is waiting → idle",
        "t=4: run A (1 left), can run again at t=7",
        "t=5: run B (1 left), can run again at t=8",
        "t=6: heap is empty, queue is waiting → idle",
        "t=7: run A (0 left)",
        "t=8: run B (0 left) → total 8 ✓"
      ],
      [
        "count = how many times each task appears",
        "heap = max heap of the counts; queue = empty; time = 0",
        "while heap is not empty or queue is not empty:",
        "    time++",
        "    if heap is not empty:",
        "        c = pop the largest count - 1",
        "        if c > 0: queue.add((c, time + n))       // runs again at time + n + 1",
        "    // else: idle unit",
        "    if queue is not empty and queue.front.ready == time: push queue.pop().count into heap",
        "return time"
      ],
      "T38",
      {
        "python": "heapq is a min heap: store the counts as negatives (−c). A deque from collections is the queue.",
        "java": "PriorityQueue<Integer>(Collections.reverseOrder()) and ArrayDeque<int[]>. Count letters with int[26].",
        "cpp": "priority_queue<int> is already a max heap; use queue<pair<int, int>> for the waiting tasks."
      },
      "Assumed LeetCode 621: tasks are capital letters, n ≥ 0 is the number of units between two equal tasks."),

    F(282,
      "HEAP",
      "Hand of Straights",
      "hand is a list of cards (numbers). Can you split all cards into groups of exactly W cards where each group is W consecutive numbers?",
      "[1, 2, 3, 6, 2, 3, 4, 7, 8], W = 3 → true  ([1,2,3] [2,3,4] [6,7,8]);   [1, 1, 2, 3], W = 2 → false",
      "The smallest card must start a group",
      "'groups of consecutive numbers'; 'every group has size W'",
      "Sort the cards. Take the smallest, search and remove the next W − 1 consecutive values from the list, repeat. Each removal is a scan, so O(n²/W) or worse.",
      "The smallest remaining card can only be the START of a group (a smaller card does not exist to start one before it). So take it, and the next W − 1 values must all exist. Count the cards with a map and keep the distinct values in a min heap. Loop: first = top of heap; for x from first to first + W − 1 take one card of x; if a count is 0, return false. When a count becomes 0, that value must be the top of the heap (else a smaller card is left over and can never be used). Pop it. Each card is used once, so O(n log n).",
      "O(n log n)",
      "O(n)",
      "First test n mod W: if it is not 0, return false. Pop a value only when its count becomes 0. The test 'is it the top of the heap' is a safety check: if it fails, a smaller card is still waiting, so return false at once (I could not find an input where removing the test changes the answer, it only fails later). Start every group from the CURRENT smallest card, not from the old first one. W = 1 is always true.",
      [
        "hand = [1, 2, 3, 6, 2, 3, 4, 7, 8], W = 3",
        "smallest = 1: take [1, 2, 3] ✓",
        "smallest = 2: take [2, 3, 4] ✓",
        "smallest = 6: take [6, 7, 8] ✓ → true ✓",
        "hand = [1, 1, 2, 3], W = 2",
        "smallest = 1: take [1, 2]; 2 is used up but 1 is still waiting → false → false ✓"
      ],
      [
        "if size(hand) mod W != 0: return false",
        "count = how many times each card appears",
        "heap = min heap of the distinct cards",
        "while heap is not empty:",
        "    first = top of heap                     // the smallest card starts a group",
        "    for x from first to first + W - 1:",
        "        if count[x] == 0: return false      // the card is missing",
        "        count[x]--",
        "        if count[x] == 0:",
        "            if x != top of heap: return false   // a smaller card is left over",
        "            pop the heap",
        "return true"
      ],
      "T38",
      {
        "python": "Counter returns 0 for a missing card without an error. Use list(cnt) then heapq.heapify.",
        "java": "A TreeMap<Integer, Integer> (firstKey) can replace the heap. With a HashMap use getOrDefault(x, 0).",
        "cpp": "A std::map<int, int> keeps keys sorted, so begin()->first is the smallest card; no heap is needed."
      },
      "Assumed LeetCode 846: the groups must have exactly W cards and use all cards. Same as GeeksforGeeks 'Hand of Straights'."),

    F(283,
      "HEAP",
      "Design Twitter",
      "Design a small Twitter: postTweet(userId, tweetId), getNewsFeed(userId) (the 10 most recent tweet ids from the user and the people the user follows, newest first), follow(followerId, followeeId), unfollow(followerId, followeeId).",
      "postTweet(1, 5); getNewsFeed(1) → [5]; follow(1, 2); postTweet(2, 6); getNewsFeed(1) → [6, 5]; unfollow(1, 2); getNewsFeed(1) → [5]",
      "Each user's tweets are sorted by time: merge them",
      "'most recent 10'; 'merge the timelines of many users'",
      "In getNewsFeed collect ALL tweets of the user and the followees, sort by time, take 10: O(T log T) for T tweets.",
      "Give every tweet a global time number (a counter). Each user's list of tweets is already sorted by time. The 10 newest tweets are a merge of these sorted lists (see #279), but newest first. Put the NEWEST tweet of each followed user (and of the user) in a max heap by time. Pop the newest, add its id to the answer, and push the previous tweet of the same user. Stop after 10 or when the heap is empty. The cost is O(F + 10 log F) with F followed users.",
      "post O(1); follow O(1); getNewsFeed O(F + 10 log F)",
      "O(tweets + follows)",
      "Order by the time counter, NOT by tweetId (ids are not in time order: see the last trace line). Always include the user's own tweets. Skip users with no tweets. Store the INDEX of the next older tweet in the heap entry, so you know what to push next. A user must not be able to unfollow themselves: keep the user itself out of the followee set and add it when you build the feed.",
      [
        "postTweet(1, 5) → time 1",
        "getNewsFeed(1) → [5]",
        "follow(1, 2); postTweet(2, 6) → time 2",
        "getNewsFeed(1): heap holds the newest tweet of user 1 and of user 2 → pops ['6 (user 2)', '5 (user 1)'] → [6, 5]",
        "unfollow(1, 2); getNewsFeed(1) → [5] ✓",
        "ids are not in time order: user 1 posts 9, 4; user 2 posts 7 → feed pops ['7 (user 2)', '4 (user 1)', '9 (user 1)'] → [7, 4, 9] ✓"
      ],
      [
        "postTweet(u, id): time++; tweets[u].append((time, id))",
        "follow(a, b): follows[a].add(b)         unfollow(a, b): follows[a].remove(b)",
        "getNewsFeed(u):",
        "    heap = empty max heap on time",
        "    for v in follows[u] and u itself:",
        "        if tweets[v] is not empty: push (time of last tweet, id, v, last index)",
        "    result = []",
        "    while heap is not empty and size(result) < 10:",
        "        (time, id, v, i) = pop the biggest time; result.add(id)",
        "        if i > 0: push (time and id of tweets[v][i - 1], v, i - 1)",
        "    return result"
      ],
      "T37",
      {
        "python": "heapq is a min heap: push −time. A defaultdict(list) and defaultdict(set) keep the code short.",
        "java": "PriorityQueue<int[]> with (a, b) -> b[0] - a[0] on the time is fine for a counter; use Integer.compare to be safe.",
        "cpp": "priority_queue on tuple<int, int, int, int> is a max heap by the first field (time): that is what you want."
      },
      "Assumed LeetCode 355: getNewsFeed returns at most 10 ids, newest first; follow and unfollow are never called with the same user for both ids."),

    F(284,
      "HEAP",
      "Minimum Cost to Connect Sticks",
      "You have sticks with given lengths. You can join two sticks of lengths x and y into one stick of length x + y, and this costs x + y. Join all sticks into one with the minimum total cost.",
      "[2, 4, 3] → 14   (2 + 3 = 5, then 4 + 5 = 9);   [5] → 0",
      "Always join the two shortest sticks",
      "'combine until one is left'; the cost depends on the sizes of the two parts",
      "Try every order of joins (recursion over all pairs): exponential. I used it to check the answer on tiny inputs.",
      "Every stick that is joined early is paid again each time its group is joined later. So the sticks that are paid most often should be the shortest ones. Greedy: join the two shortest sticks, put the new stick back, repeat. A min heap gives the two shortest in O(log n). There are n − 1 joins, so O(n log n). This is the same idea as Huffman coding.",
      "O(n log n)",
      "O(n)",
      "Add the SUM of the two sticks to the cost, not only one stick. Push the new stick back into the heap before the next round. Stop when one stick is left (a single stick costs 0). The total can be large: use a 64 bit number if the lengths or the count can be big (in Java and C++ an int can overflow).",
      [
        "sticks [1, 8, 3, 5]",
        "join 1 + 3 = 4 (cost 4) → sticks [4, 5, 8], total 4",
        "join 4 + 5 = 9 (cost 9) → sticks [8, 9], total 13",
        "join 8 + 9 = 17 (cost 17) → sticks [17], total 30",
        "total = 30 ✓",
        "[2, 4, 3] → 14; one stick [5] → 0 (nothing to join) ✓"
      ],
      [
        "heap = all sticks (min heap); cost = 0",
        "while size(heap) > 1:",
        "    a = pop the smallest; b = pop the smallest",
        "    cost = cost + a + b",
        "    push a + b into heap",
        "return cost"
      ],
      "T38",
      {
        "java": "Use long cost = 0 (and PriorityQueue<Long> if the sticks can be big); cost += a + b with int can overflow.",
        "cpp": "Use long long for the total; the heap is priority_queue<int, vector<int>, greater<int>>."
      },
      "Assumed LeetCode 1167 (Minimum Cost to Connect Sticks): cost of one join = sum of the two lengths."),

    F(285,
      "HEAP",
      "Maximum Sum Combination",
      "Given two arrays A and B of size N and a number K, take every pair (A[i], B[j]) and form the sum A[i] + B[j]. Return the K biggest sums, in decreasing order. Different pairs can give equal sums.",
      "A = [3, 2], B = [1, 4], K = 2 → [7, 6]",
      "Sort both, then walk from the biggest pair with a max heap",
      "'K maximum sums of pairs'; two arrays; K is small",
      "Make all N² sums, sort them, and take K: O(N² log N).",
      "Sort A and B from big to small. The biggest sum is A[0] + B[0]. After a pair (i, j) the next candidates are (i + 1, j) and (i, j + 1), because those sums are smaller or equal and every other pair is below one of them. This is like merging sorted lists (#279): each row A[i] + B[0], A[i] + B[1], ... is already in decreasing order. Keep a max heap of candidates. Pop K times; after each pop push the two neighbours that are not seen yet. Cost O(N log N + K log K).",
      "O(N log N + K log K)",
      "O(K)  (heap and seen set)",
      "Mark a pair as seen when you PUSH it, not when you pop it. The pair (i + 1, j + 1) is reached from two sides, and without the seen set it is counted twice: A = [5, 2, 6], B = [1, 6, 8], K = 5 gives [14, 13, 12, 11, 11] instead of [14, 13, 12, 11, 10]. Check i + 1 < n and j + 1 < n before you push. Sort BOTH arrays from big to small first.",
      [
        "sorted A = [4, 3, 2, 1], sorted B = [6, 5, 2, 1]; start with (4 + 6 = 10)",
        "pop 10 (A[0], B[0]) → out = [10], push [9, 9]",
        "pop 9 (A[0], B[1]) → out = [10, 9], push [8, 6]",
        "pop 9 (A[1], B[0]) → out = [10, 9, 9], push [8]",
        "pop 8 (A[1], B[1]) → out = [10, 9, 9, 8], push [7, 5]",
        "[10, 9, 9, 8] ✓"
      ],
      [
        "sort A and B from big to small",
        "heap = max heap with (A[0] + B[0], 0, 0); seen = {(0, 0)}; result = []",
        "while size(result) < K:",
        "    (sum, i, j) = pop the biggest; result.add(sum)",
        "    for (ni, nj) in (i + 1, j) and (i, j + 1):",
        "        if ni < n and nj < n and (ni, nj) not in seen:",
        "            seen.add((ni, nj)); push (A[ni] + B[nj], ni, nj)",
        "return result"
      ],
      "T37",
      {
        "python": "heapq is a min heap: push −sum. Use a set of (i, j) tuples as seen.",
        "java": "Encode (i, j) as i * n + j (use long if n is big) in a HashSet. PriorityQueue<int[]> with a comparator on the sum.",
        "cpp": "priority_queue<tuple<int, int, int>> is a max heap by the sum. Use set<pair<int, int>> for seen."
      },
      "Assumed GeeksforGeeks 'Maximum Sum Combination': arrays of equal size N, K ≤ N, a pair (i, j) may be used once, answer in decreasing order."),

    F(286,
      "HEAP",
      "Find Median from Data Stream",
      "Design a class with addNum(x) and findMedian(). The median is the middle number of the sorted numbers so far, or the average of the two middle numbers when the count is even.",
      "add 5, 15, 1, 3 → medians after each add: 5, 10, 5, 4",
      "Two heaps: small half and big half",
      "'median' of a growing stream; the middle of sorted data",
      "Keep a sorted list and insert each number: O(n) per add because items must shift. Or sort at every findMedian: O(n log n).",
      "The median is decided by the middle only. Keep the small half in a MAX heap lo, and the big half in a MIN heap hi, so the two tops are the two middle numbers. Rules: every number in lo ≤ every number in hi, and size(lo) = size(hi) or size(lo) = size(hi) + 1. To add x: push x into lo, move the top of lo to hi (so the halves are ordered), and if hi became bigger than lo move the top of hi back to lo. Median: the top of lo if lo is bigger, else the average of the two tops. add is O(log n), findMedian is O(1).",
      "add O(log n), findMedian O(1)",
      "O(n)",
      "The average of two numbers must be a decimal: use (a + b) / 2.0. The sum a + b can overflow an int in Java and C++. Do not push straight into one heap: the move through the other heap keeps lo ≤ hi. Keep the sizes balanced after EVERY add. The first add leaves hi empty: findMedian must handle it.",
      [
        "add 5: small half = [5], big half = [] → median 5",
        "add 15: small half = [5], big half = [15] → median 10",
        "add 1: small half = [5, 1], big half = [15] → median 5",
        "add 3: small half = [3, 1], big half = [5, 15] → median 4 ✓"
      ],
      [
        "lo = max heap (small half); hi = min heap (big half)",
        "add(x):",
        "    push x into lo",
        "    move the top of lo to hi             // now every item of lo ≤ every item of hi",
        "    if size(hi) > size(lo): move the top of hi to lo",
        "findMedian():",
        "    if size(lo) > size(hi): return top of lo",
        "    return (top of lo + top of hi) / 2"
      ],
      null,
      {
        "python": "No max heap in heapq: store −x in lo and negate when you read. Divide with / to get a float.",
        "java": "lo = new PriorityQueue<>(Collections.reverseOrder()). Return ((double) a + b) / 2, not (a + b) / 2.",
        "cpp": "lo is priority_queue<int> (max heap), hi is priority_queue<int, vector<int>, greater<int>>. Return ((double) a + b) / 2."
      },
      "Assumed LeetCode 295: the median of an even count is the average of the two middle numbers, as a decimal."),

    F(287,
      "HEAP",
      "Top K Frequent Elements",
      "Given an array of numbers and k, return the k numbers that appear most often. The answer is unique, and any order is fine.",
      "[1, 1, 1, 2, 2, 3], k = 2 → [1, 2]",
      "Count first, then a size-k heap on the counts",
      "'k most frequent'; 'top k by count'",
      "Count each number with a map, sort all distinct numbers by count, take the first k: O(n log n).",
      "First count each number with a hash map: O(n). Then keep a MIN heap of (count, number) with at most k items (the top-K pattern of #276): push each pair; if the heap has k + 1 items, pop the smallest count. At the end the heap holds the k pairs with the biggest counts. This costs O(n log k) and O(n) memory. (A bucket sort by count also gives O(n).)",
      "O(n log k)",
      "O(n)  (the counts)",
      "Order the heap by COUNT first, not by the number. Pop when the size is k + 1, and use a MIN heap so the weakest pair leaves. The answer order does not matter, so do not sort the heap. If k equals the number of distinct values, nothing is popped. The problem promises a unique answer, so ties at the border do not happen.",
      [
        "counts (number: count) = {1: 3, 2: 2, 3: 1}",
        "push (3, 1) → heap = [(3, 1)]",
        "push (2, 2) → heap = [(2, 2), (3, 1)]",
        "push (1, 3) → heap = [(2, 2), (3, 1)], size 3 → pop smallest count (1, 3)",
        "answer = [1, 2] (any order is fine) ✓",
        "[1], k = 1 → [1] ✓"
      ],
      [
        "count = how many times each number appears",
        "heap = empty min heap of (count, number)",
        "for (number, c) in count:",
        "    push (c, number) into heap",
        "    if size(heap) > k: pop the smallest count",
        "return the numbers in heap"
      ],
      "T36",
      {
        "python": "Counter(a).most_common(k) is the short version; heapq.nlargest(k, cnt, key=cnt.get) also works.",
        "java": "PriorityQueue<int[]> with (a, b) -> Integer.compare(a[1], b[1]) on the count. HashMap<Integer, Integer> for counts.",
        "cpp": "priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> with pair (count, number) is a min heap on count."
      },
      "Assumed LeetCode 347: the answer is unique, any order is accepted.")

  ]);
})();
