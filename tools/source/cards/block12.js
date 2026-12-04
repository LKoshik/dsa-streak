// DSA Streak flashcards, BLOCK 12: Tree construction #247-252 and Binary Search Trees #254-267. 20 cards (#253 skipped: theory).
// Same deck format as blocks 1 to 11. Pure data, no UI. Card id = sheet problem number.
// Every algorithm here was run against a brute force; all traces come from those runs.
(function () {
  window.DSA_DECK = window.DSA_DECK || { templates: [], cards: [] };

  // ---------- new templates ----------
  window.DSA_DECK.templates.push(...[

    {
      "id": "T30",
      "name": "Build a tree from traversals: one list gives the root, inorder gives the split",
      "block": 12,
      "members": [
        247,
        248,
        249,
        250
      ],
      "useWhen": "You get two lists of the same tree and must rebuild it. Or you must write a tree as text and read it back.",
      "pseudo": [
        "// Two lists. List A gives the ROOT. Inorder gives the SPLIT (what is left, what is right).",
        "map = value → index in inorder       // so finding the root costs O(1), not O(n)",
        "build(lo, hi):                       // lo..hi = the part of inorder for this subtree",
        "    if lo > hi: return null",
        "    root = new Node(next root from list A)",
        "    m = map[root.val]",
        "    root.left = build(lo, m - 1)     // values left of m in inorder",
        "    root.right = build(m + 1, hi)    // values right of m in inorder",
        "    return root",
        "return build(0, n - 1)"
      ],
      "variants": [
        {
          "label": "Preorder + inorder (#248): read preorder from the start, build LEFT first",
          "pseudo": [
            "pre_i = 0",
            "build(lo, hi):",
            "    if lo > hi: return null",
            "    root = new Node(preorder[pre_i]); pre_i++",
            "    m = map[root.val]",
            "    root.left = build(lo, m - 1)     // preorder is root, LEFT, right",
            "    root.right = build(m + 1, hi)",
            "    return root"
          ]
        },
        {
          "label": "Postorder + inorder (#249): read postorder from the END, build RIGHT first",
          "pseudo": [
            "post_i = n - 1",
            "build(lo, hi):",
            "    if lo > hi: return null",
            "    root = new Node(postorder[post_i]); post_i--",
            "    m = map[root.val]",
            "    root.right = build(m + 1, hi)    // from the end: root, RIGHT, left",
            "    root.left = build(lo, m - 1)",
            "    return root"
          ]
        },
        {
          "label": "Preorder with null markers (#250): no inorder needed",
          "pseudo": [
            "encode(node):",
            "    if node == null: write \"#\"; return",
            "    write node.val; encode(node.left); encode(node.right)",
            "decode():",
            "    t = next token",
            "    if t == \"#\": return null",
            "    node = new Node(t); node.left = decode(); node.right = decode()",
            "    return node"
          ]
        }
      ],
      "notes": "Needs inorder + one more list (#247). Values must be distinct for the map. Always the same order: if you read the list left-to-right, the order of the two build calls must match the list. The null markers in #250 replace inorder: they tell where every subtree stops. See #222 and #223 for the traversals.",
      "bites": {
        "python": "A skewed tree of 10^5 nodes is too deep for the default recursion limit (1000): raise it or use a stack.",
        "java": "The index into the root list must be a field (or int[1]). An int parameter is copied, so the next call would not see the change.",
        "cpp": "Pass the index by reference (int &i), or keep it as a member."
      }
    },

    {
      "id": "T31",
      "name": "Morris traversal: a temporary link to the inorder predecessor, O(1) space",
      "block": 12,
      "members": [
        251,
        252
      ],
      "useWhen": "You must walk a tree in inorder or preorder without a stack and without recursion (O(1) extra space).",
      "pseudo": [
        "cur = root",
        "while cur != null:",
        "    if cur.left == null:",
        "        visit cur; cur = cur.right             // right may be a link back up",
        "    else:",
        "        pred = cur.left                        // the node that comes just before cur in inorder",
        "        while pred.right != null and pred.right != cur: pred = pred.right",
        "        if pred.right == null:",
        "            pred.right = cur; cur = cur.left   // first time: make the link, go down",
        "        else:",
        "            pred.right = null; visit cur       // second time: cut the link",
        "            cur = cur.right"
      ],
      "variants": [
        {
          "label": "Preorder (#252): visit at the FIRST arrival (when you make the link)",
          "pseudo": [
            "if cur.left == null:",
            "    visit cur; cur = cur.right",
            "else:",
            "    pred = rightmost node of cur.left (stop if pred.right == cur)",
            "    if pred.right == null:",
            "        visit cur; pred.right = cur; cur = cur.left",
            "    else:",
            "        pred.right = null; cur = cur.right"
          ]
        }
      ],
      "notes": "The link makes the last node of the left part point back to cur. This replaces the stack. Each edge is walked at most 3 times, so O(n). The tree is changed during the walk and restored at the end, so do not use it with threads. Inorder (#222) and preorder (#223) give the same order as the recursive version.",
      "bites": {}
    },

    {
      "id": "T32",
      "name": "BST walk: compare with the node, go left or right, skip the other half",
      "block": 12,
      "members": [
        254,
        255,
        256,
        257,
        258,
        261,
        263
      ],
      "useWhen": "The tree is a BST and you look for a value, its neighbour, the smallest or biggest, a place to insert, or a split point.",
      "pseudo": [
        "cur = root",
        "while cur != null:",
        "    if key < cur.val: cur = cur.left        // everything in the right part is bigger than cur: skip it",
        "    else if key > cur.val: cur = cur.right  // everything in the left part is smaller than cur: skip it",
        "    else: found"
      ],
      "variants": [
        {
          "label": "Floor / ceil / successor (#255, #263): keep the last good node",
          "pseudo": [
            "ans = none",
            "while cur != null:",
            "    if cur.val > key: ans = cur.val; cur = cur.left     // successor / ceil candidate, look for a closer one on the left",
            "    else: cur = cur.right",
            "return ans"
          ]
        },
        {
          "label": "Insert (#257): stop at the empty spot and attach the new leaf",
          "pseudo": [
            "while true:",
            "    if val < cur.val:",
            "        if cur.left == null: cur.left = new Node(val); break",
            "        cur = cur.left",
            "    else: same on the right"
          ]
        },
        {
          "label": "Delete (#258): find the node, then fix 3 cases",
          "pseudo": [
            "no left child: return cur.right",
            "no right child: return cur.left",
            "two children: cur.val = smallest value in cur.right; delete that value from cur.right"
          ]
        }
      ],
      "notes": "One path from the root down: O(h) time and O(1) space with a loop. h is log n for a balanced tree but n for a skewed one. Never visit both sides. The same idea works for the LCA (#261): the first node that is NOT on one side only is the split.",
      "bites": {}
    },

    {
      "id": "T33",
      "name": "Inorder of a BST is sorted: use the inorder order, stop early",
      "block": 12,
      "members": [
        259,
        264,
        265,
        266
      ],
      "useWhen": "You need the k-th value, the next value, a pair with a sum, or the place where the sorted order breaks.",
      "pseudo": [
        "// iterative inorder with a stack: O(h) space",
        "st = empty stack; cur = root",
        "while st not empty or cur != null:",
        "    while cur != null: push cur; cur = cur.left",
        "    cur = pop()                       // values come out in SORTED order",
        "    use cur.val                       // count it, compare with prev, ...",
        "    cur = cur.right"
      ],
      "variants": [
        {
          "label": "Reverse inorder (#259 largest): go RIGHT first",
          "pseudo": [
            "while cur != null: push cur; cur = cur.right",
            "cur = pop(); use cur.val; cur = cur.left"
          ]
        },
        {
          "label": "Controlled iterator (#264): push only the left spine, one step at a time",
          "pseudo": [
            "init: push cur and all its left nodes",
            "next(): n = pop(); push n.right and all ITS left nodes; return n.val",
            "hasNext(): stack is not empty"
          ]
        },
        {
          "label": "Two iterators (#265): one forward, one backward, like two pointers",
          "pseudo": [
            "a = forward.next(); b = backward.next()",
            "while a < b:",
            "    if a + b == k: return true",
            "    if a + b < k: a = forward.next() else: b = backward.next()"
          ]
        },
        {
          "label": "Compare with prev (#266): a break in the order is a violation",
          "pseudo": [
            "if prev != null and prev.val > cur.val: this is a violation",
            "prev = cur"
          ]
        }
      ],
      "notes": "The sorted order turns tree problems into array problems (like #21 and #22) but with O(h) memory instead of O(n). Morris (#251) gives O(1) memory.",
      "bites": {
        "java": "A counter that is an int parameter is copied. Keep it in a field, or use the stack version.",
        "cpp": "Pass counters and prev by reference or keep them as members."
      }
    },

    {
      "id": "T34",
      "name": "Allowed range for every node: (lo, hi)",
      "block": 12,
      "members": [
        260,
        262,
        267
      ],
      "useWhen": "The question is about the BST rule for the WHOLE subtree, not only for parent and child.",
      "pseudo": [
        "check(node, lo, hi):               // every value in this subtree must be inside (lo, hi)",
        "    if node == null: return true",
        "    if not (lo < node.val < hi): return false",
        "    return check(node.left, lo, node.val) and check(node.right, node.val, hi)",
        "check(root, -inf, +inf)"
      ],
      "variants": [
        {
          "label": "Build from preorder (#262): keep only the upper limit",
          "pseudo": [
            "build(limit):                      // limit = upper limit for this subtree",
            "    if i == n or pre[i] > limit: return null",
            "    node = new Node(pre[i]); i++",
            "    node.left = build(node.val)    // left values must be smaller than node",
            "    node.right = build(limit)      // right values keep the OLD limit",
            "    return node"
          ]
        },
        {
          "label": "Bottom-up (#267): each child returns (is BST, size, min, max)",
          "pseudo": [
            "empty: (true, 0, +inf, -inf)",
            "if left.ok and right.ok and left.max < node.val < right.min:",
            "    return (true, left.size + right.size + 1, min(left.min, node.val), max(right.max, node.val))",
            "else: return (false, ...)"
          ]
        }
      ],
      "notes": "Looking only at the two children is the classic bug: 3 can be below 6 and still be smaller than the root 5 (see #260). Use the same idea as the balanced-tree check (#229): the child tells the parent what it needs.",
      "bites": {
        "java": "Use Long or null as limits. A node can hold Integer.MIN_VALUE, so Integer.MIN_VALUE as 'no limit' is wrong.",
        "cpp": "Use long long or pointers to the limit nodes. INT_MIN and INT_MAX are real values too."
      }
    }

  ]);

  // ---------- helpers ----------
  const F = (id, group, name, question, example, hint, signal, brute, better, time, space, trap, lines, pseudo, template, bites, check) => ({
    id, type: "full", block: 12, group, name, question, example, hint, signal, brute, better, time, space, trap,
    steps: { lines, pseudo }, template: template || null, bites: bites || {}, ...(check ? { check } : {})
  });
  const Mi = (id, group, name, question, example, idea, trap, lines, pseudo, template, bites, check) => ({
    id, type: "mini", block: 12, group, name, question, example, idea, trap, template: template || null, bites: bites || {},
    steps: { lines, pseudo }, ...(check ? { check } : {})
  });

  window.DSA_DECK.cards.push(...[

    Mi(247,
      "TREE",
      "Requirements needed to construct a unique BT",
      "Which two traversals are enough to build ONE unique binary tree? Which pair is not enough?",
      "inorder + preorder → unique;   preorder + postorder → NOT always unique",
      "The root is easy: it is the first value in preorder and the last value in postorder. But you also need to know which values go LEFT and which go RIGHT. Only inorder tells this: the values before the root are the left part, the values after the root are the right part. So you need inorder plus preorder (#248) or inorder plus postorder (#249). Inorder plus level order also works.",
      "Preorder + postorder cannot tell if a single child is left or right: both trees below have the same two lists. It is unique only if every node has 0 or 2 children. The values must also be distinct: with equal values even inorder + preorder fails.",
      [
        "I built all 5411 trees with 1 to 5 distinct values and compared their lists.",
        "preorder + inorder: 5411 different pairs for 5411 trees → always unique ✓",
        "postorder + inorder: 5411 different pairs for 5411 trees → always unique ✓",
        "preorder + postorder: 944 pairs are shared by 2 or more trees ✗",
        "smallest clash: pre = [1, 2], post = [2, 1] fits two trees: 2 is the right child, or 2 is the left child",
        "if every node has 0 or 2 children: 247 pairs for 247 trees → unique ✓"
      ],
      [
        "// to rebuild a tree you need two things:",
        "// 1) the ROOT       → first of preorder, or last of postorder",
        "// 2) the SPLIT      → position of the root in inorder:",
        "//                     values before it = left part, values after it = right part",
        "// preorder + postorder give (1) but not (2)"
      ],
      "T30",
      {},
      "This sheet entry is theory, not a coding task. I made it a mini card because the answer can be tested; all lines come from a real check of every tree up to 5 nodes."),

    F(248,
      "TREE",
      "Construct a BT from Preorder and Inorder",
      "You get the preorder list and the inorder list of a binary tree. All values are different. Rebuild the tree and return its root.",
      "preorder = [3, 9, 20, 15, 7], inorder = [9, 3, 15, 20, 7] → tree [3, 9, 20, null, null, 15, 7]",
      "Preorder starts with the root",
      "two traversals given, 'construct the tree'",
      "For each root: search its position in inorder with a loop, and cut the lists into new smaller lists: O(n²).",
      "The first value of preorder is the root. Find it in inorder: everything on its left is the left subtree, everything on its right is the right subtree. The next value in preorder is the root of the LEFT subtree (preorder is root, left, right), so build the left part first, then the right part. Do not cut lists: keep one pointer pre_i into preorder and the range lo..hi of inorder. A hashmap value → index in inorder finds the root position in O(1). Each node is made once: O(n).",
      "O(n)",
      "O(n)  (map + recursion)",
      "Build LEFT first. The pointer pre_i is shared, so the order of the two calls decides which values each side takes. With RIGHT first the code reads the wrong values and crashes on the example. Use a map, not a loop, to find the root (a loop makes it O(n²)). Values must be distinct. Stop when lo > hi: that is an empty subtree and it must NOT use a value from preorder.",
      [
        "root = pre[0] = 3; in[1] = 3 splits in[0..4]: left 1 node(s), right 3",
        "root = pre[1] = 9; in[0] = 9 splits in[0..0]: left 0 node(s), right 0",
        "root = pre[2] = 20; in[3] = 20 splits in[2..4]: left 1 node(s), right 1",
        "root = pre[3] = 15; in[2] = 15 splits in[2..2]: left 0 node(s), right 0",
        "root = pre[4] = 7; in[4] = 7 splits in[4..4]: left 0 node(s), right 0",
        "if you build RIGHT first, the code crashes on this example ✗",
        "tree = [3, 9, 20, null, null, 15, 7] ✓"
      ],
      [
        "map = value → index in inorder",
        "pre_i = 0",
        "build(lo, hi):                       // lo..hi = range in inorder",
        "    if lo > hi: return null",
        "    root = new Node(preorder[pre_i]); pre_i++",
        "    m = map[root.val]",
        "    root.left = build(lo, m - 1)     // LEFT first",
        "    root.right = build(m + 1, hi)",
        "    return root",
        "return build(0, n - 1)"
      ],
      "T30",
      {
        "python": "A skewed tree of 10^5 nodes crashes the default recursion limit: raise it with sys.setrecursionlimit.",
        "java": "pre_i must be a field (or int[1]). An int parameter is copied.",
        "cpp": "Pass pre_i by reference (int &i) or keep it as a member."
      },
      "Assumed LeetCode 105: all values are different."),

    F(249,
      "TREE",
      "Construct a BT from Postorder and Inorder",
      "You get the postorder list and the inorder list of a binary tree. All values are different. Rebuild the tree and return its root.",
      "postorder = [9, 15, 7, 20, 3], inorder = [9, 3, 15, 20, 7] → tree [3, 9, 20, null, null, 15, 7]",
      "Postorder ends with the root",
      "two traversals given, one of them is postorder",
      "Same as #248: find the root with a loop and cut the lists: O(n²).",
      "The LAST value of postorder is the root. Find it in inorder to split left and right. Postorder is left, right, root, so if you read it from the END you get root, then the RIGHT subtree, then the left subtree. So read postorder backwards with a pointer post_i and build the RIGHT part first. Use the same map as in #248. O(n).",
      "O(n)",
      "O(n)  (map + recursion)",
      "Build RIGHT first, because you walk postorder from the end. With LEFT first the code reads the wrong values and crashes on the example. Start the pointer at n − 1 and move it down. The rest is the same as #248.",
      [
        "root = post[4] = 3; in[1] = 3 splits in[0..4]: left 1 node(s), right 3",
        "root = post[3] = 20; in[3] = 20 splits in[2..4]: left 1 node(s), right 1",
        "root = post[2] = 7; in[4] = 7 splits in[4..4]: left 0 node(s), right 0",
        "root = post[1] = 15; in[2] = 15 splits in[2..2]: left 0 node(s), right 0",
        "root = post[0] = 9; in[0] = 9 splits in[0..0]: left 0 node(s), right 0",
        "if you build LEFT first, the code crashes on this example ✗",
        "tree = [3, 9, 20, null, null, 15, 7] ✓"
      ],
      [
        "map = value → index in inorder",
        "post_i = n - 1",
        "build(lo, hi):",
        "    if lo > hi: return null",
        "    root = new Node(postorder[post_i]); post_i--",
        "    m = map[root.val]",
        "    root.right = build(m + 1, hi)    // RIGHT first",
        "    root.left = build(lo, m - 1)",
        "    return root",
        "return build(0, n - 1)"
      ],
      "T30",
      {
        "java": "post_i must be a field (or int[1]). An int parameter is copied.",
        "cpp": "Pass post_i by reference (int &i)."
      },
      "Assumed LeetCode 106: all values are different."),

    F(250,
      "TREE",
      "Serialize and De-serialize BT",
      "Write a tree into a string (serialize) and read the string back into the same tree (deserialize). You choose the format.",
      "tree [1, 2, 3, null, null, 4, 5] → \"1,2,#,#,3,4,#,#,5,#,#\" → the same tree",
      "Write the tree in preorder, and also write the empty children",
      "'serialize and deserialize', rebuild the same tree from text",
      "Save preorder and inorder as two lists and rebuild with #248: it needs 2n numbers and all values must be different.",
      "Write preorder, and write a marker (#) for every empty child. The markers show where each subtree ends, so one list is enough: you do not need inorder and values may repeat. To read back, take the next token: if it is #, return null. Otherwise make a node, then read its left subtree, then its right subtree, with the same function. A tree with n nodes has n + 1 empty children, so the text has 2n + 1 tokens.",
      "O(n)",
      "O(n)  (the text; recursion O(h))",
      "Without the # markers preorder is not enough: [1, 2] and [1, null, 2] both give \"1,2\". Write a comma between tokens: values can have many digits or a minus sign, so you cannot read one character at a time. Read the tokens with ONE shared pointer, in the same order as you wrote them (value, left, right). An empty tree is the text \"#\".",
      [
        "encode [1, 2, 3, null, null, 4, 5]: \"1,2,#,#,3,4,#,#,5,#,#\"  (5 nodes → 11 tokens)",
        "read 1 → new node 1 (the root)",
        "read 2 → new node 2 as left of 1",
        "read # → null: left of 2 is empty",
        "read # → null: right of 2 is empty",
        "read 3 → new node 3 as right of 1",
        "... then the other tokens fill the rest; an empty tree is \"#\" → null",
        "decode(encode(tree)) = tree ✓"
      ],
      [
        "encode(node):",
        "    if node == null: write \"#\"; return",
        "    write node.val; encode(node.left); encode(node.right)    // comma between tokens",
        "decode():",
        "    t = next token                    // one shared pointer",
        "    if t == \"#\": return null",
        "    node = new Node(parse t)",
        "    node.left = decode(); node.right = decode()",
        "    return node"
      ],
      "T30",
      {
        "python": "Use s.split(\",\") and iter(); recursion is deep for a skewed tree.",
        "java": "Use StringBuilder to write and split(\",\") to read. Keep the read index as a field. Integer.parseInt handles a minus sign.",
        "cpp": "Use a stringstream and getline(ss, tok, ',') to read; stoi to convert."
      },
      "Assumed LeetCode 297: any text format is allowed if decode(encode(tree)) gives the same tree. Values can repeat or be negative."),

    F(251,
      "TREE",
      "Morris Inorder Traversal",
      "Return the inorder traversal of a binary tree without recursion and without a stack: O(1) extra space.",
      "tree [1, 2, 3, 4, 5] → [4, 2, 5, 1, 3]",
      "Make a temporary link back up",
      "'O(1) space' traversal, 'without recursion or stack'",
      "Recursion or a stack: it remembers the way back up, so it uses O(h) space.",
      "Inorder is left, node, right. The problem: after the left part you must come back to the node. The node that is visited just BEFORE cur is the right-most node of cur's left part (the inorder predecessor, pred). Make pred.right point to cur: this is the way back. Then go left. When you reach cur again, pred.right already points to cur: the left part is done. Cut the link, visit cur, go right. Each edge is walked at most 3 times: O(n) time, O(1) space.",
      "O(n)",
      "O(1)",
      "Stop the pred loop when pred.right == cur (the link exists), or it never ends. Cut the link when you come back, or the tree stays broken: if you forget, the right child of node 5 still points to node 1 after the walk and the tree has a cycle. Visit cur at the SECOND arrival. If you visit when you make the link, you get [1, 2, 4, 5, 3] = the preorder (that is #252). The tree is changed during the walk: do not use it if other code reads the tree at the same time.",
      [
        "cur = 1: pred = 5, link 5.right = 1, go left",
        "cur = 2: pred = 4, link 4.right = 2, go left",
        "cur = 4: no left → visit 4, go right (the link) to 2",
        "cur = 2: pred = 4 links back → cut it, visit 2, go right",
        "cur = 5: no left → visit 5, go right (the link) to 1",
        "cur = 1: pred = 5 links back → cut it, visit 1, go right",
        "cur = 3: no left → visit 3, go right",
        "order = [4, 2, 5, 1, 3] = inorder, the tree is back to [1, 2, 3, 4, 5] ✓"
      ],
      [
        "cur = root",
        "while cur != null:",
        "    if cur.left == null:",
        "        visit cur; cur = cur.right              // may be a link back up",
        "    else:",
        "        pred = cur.left",
        "        while pred.right != null and pred.right != cur: pred = pred.right",
        "        if pred.right == null:",
        "            pred.right = cur; cur = cur.left    // first time: make the link, go down",
        "        else:",
        "            pred.right = null                   // second time: cut the link",
        "            visit cur; cur = cur.right"
      ],
      "T31",
      {},
      "Assumed the plain inorder traversal (LeetCode 94) with the Morris method."),

    Mi(252,
      "TREE",
      "Morris Preorder Traversal",
      "Return the preorder traversal of a binary tree in O(1) extra space with the Morris method.",
      "tree [1, 2, 3, 4, 5] → [1, 2, 4, 5, 3]",
      "It is the same walk as #251. Only the moment of the visit changes. Preorder visits a node when it arrives for the first time, so visit it when you make the link pred.right = cur (or at once if cur has no left child). When you come back by the link, only cut it and go right.",
      "Do not visit at the second arrival: that gives the inorder ([4, 2, 5, 1, 3]), not the preorder. Cut the link at the second arrival, or the tree stays broken. A node without a left child is visited at once.",
      [
        "cur = 1: first time → visit 1, link 5.right = 1, go left",
        "cur = 2: first time → visit 2, link 4.right = 2, go left",
        "cur = 4: no left → visit 4, go right (the link) to 2",
        "cur = 2: pred = 4 links back → cut it, go right",
        "cur = 5: no left → visit 5, go right (the link) to 1",
        "cur = 1: pred = 5 links back → cut it, go right",
        "cur = 3: no left → visit 3, go right",
        "order = [1, 2, 4, 5, 3] = preorder, the tree is back to [1, 2, 3, 4, 5] ✓"
      ],
      [
        "cur = root",
        "while cur != null:",
        "    if cur.left == null:",
        "        visit cur; cur = cur.right",
        "    else:",
        "        pred = cur.left",
        "        while pred.right != null and pred.right != cur: pred = pred.right",
        "        if pred.right == null:",
        "            visit cur                       // FIRST arrival",
        "            pred.right = cur; cur = cur.left",
        "        else:",
        "            pred.right = null; cur = cur.right"
      ],
      "T31"),

    Mi(254,
      "BST",
      "Search in BST",
      "Find the node with value val in a BST. Return the node (the whole subtree below it) or null.",
      "tree [4, 2, 7, 1, 3], val = 2 → subtree [2, 1, 3];   val = 5 → null",
      "A BST keeps smaller values on the left and bigger values on the right. So after one comparison you can drop half of the tree: if val < node go left, if val > node go right. Stop when you find it or reach null. O(h).",
      "Walk ONE path only. Searching both sides makes it O(n). In a skewed tree h = n, so the worst case is still O(n). Return the node, not true or false.",
      [
        "search 2 in [4, 2, 7, 1, 3]: 4: 2 < 4 → go left; 2: found → subtree [2, 1, 3] ✓",
        "search 5: 4: 5 > 4 → go right; 7: 5 < 7 → go left; empty spot: not found → null ✓"
      ],
      [
        "cur = root",
        "while cur != null and cur.val != val:",
        "    if val < cur.val: cur = cur.left",
        "    else: cur = cur.right",
        "return cur                  // the node, or null"
      ],
      "T32"),

    F(255,
      "BST",
      "Floor and Ceil in a BST",
      "Given a BST and a number key, find the floor (the biggest value ≤ key) and the ceil (the smallest value ≥ key). Return −1 if there is none.",
      "BST [8, 4, 12, 2, 6, 10, 14], key = 5 → floor 4, ceil 6;   key = 1 → floor −1, ceil 2",
      "Walk down; remember the last value that was good",
      "'largest value not bigger than', 'smallest value not smaller than' in a BST",
      "Write the inorder list and scan it: O(n) time and O(n) space.",
      "Walk down like a search. For the floor: if cur.val ≤ key, cur is a candidate, and a better (bigger) one can only be on the right, so keep cur and go right. If cur.val > key, cur is too big, so go left. The last candidate is the answer. If cur.val == key, it is the answer at once. The ceil is the mirror: if cur.val ≥ key keep it and go left, else go right. O(h) time, O(1) space.",
      "O(h)",
      "O(1)",
      "The answer is the LAST candidate, not the first, because every step to the right (floor) finds a closer value. Check the direction: floor keeps a smaller node and goes RIGHT, ceil keeps a bigger node and goes LEFT. Return key at once when it is found. −1 only works as 'none' if all values are ≥ 0; with negative values return null or a flag. The strict version (> key) is the inorder successor (#263).",
      [
        "floor(5): 8 > 5: go left; 4 < 5: keep 4, go right; 6 > 5: go left → 4",
        "ceil(5): 8 > 5: keep 8, go left; 4 < 5: go right; 6 > 5: keep 6, go left → 6",
        "key = 1: no value ≤ 1 → floor -1;  ceil = 2",
        "key = 15: floor = 14;  no value ≥ 15 → ceil -1 ✓"
      ],
      [
        "floor(key):",
        "    ans = -1; cur = root",
        "    while cur != null:",
        "        if cur.val == key: return key",
        "        if cur.val < key: ans = cur.val; cur = cur.right   // keep it, look for a bigger one",
        "        else: cur = cur.left",
        "    return ans",
        "ceil(key): same, but  if cur.val > key: ans = cur.val; cur = cur.left   else: cur = cur.right"
      ],
      "T32",
      {
        "java": "−1 as 'none' is only safe when values are ≥ 0. Otherwise return Integer (null) or a pair.",
        "cpp": "−1 as 'none' is only safe when values are ≥ 0. Otherwise return a flag or std::optional."
      },
      "Assumed GeeksforGeeks / Striver version: values are ≥ 0 and −1 means 'not found'."),

    Mi(256,
      "BST",
      "Minimum and Maximum in BST",
      "Find the smallest and the biggest value in a BST.",
      "BST [8, 4, 12, 2, 6, 10, 14] → min 2, max 14",
      "The smallest value is the left-most node: keep going left until there is no left child. The biggest is the right-most node: keep going right. O(h). No comparison is needed because the BST rule already puts smaller values on the left.",
      "Walk to the END of the path. The minimum is not 'the left child of the root': it can be many steps down. A node with a right child can still be the minimum (it has no left child). Check for an empty tree first. In a plain binary tree (not BST) this does not work: you must look at every node.",
      [
        "min: 8 → 4 → 2 → no left child: min = 2",
        "max: 8 → 12 → 14 → no right child: max = 14",
        "min of [8, 4, 12, 2, 6, null, null, null, 3] is 2: the node 2 has a right child 3 but no left child ✓"
      ],
      [
        "min(root):",
        "    cur = root",
        "    while cur.left != null: cur = cur.left",
        "    return cur.val",
        "max(root): same, with cur.right"
      ],
      "T32"),

    Mi(257,
      "BST",
      "Insert a given node in BST",
      "Insert a value into a BST so that it is still a BST. The value is not in the tree yet. Return the root.",
      "tree [4, 2, 7, 1, 3], insert 5 → [4, 2, 7, 1, 3, 5]",
      "Search for the value. You will end at an empty spot: this is exactly where the value belongs, because every comparison on the way kept the BST rule. Attach the new node there as a leaf. No other node moves. O(h).",
      "Attach the node to the parent: stop when the child is null, do not walk to null itself (then you lose the parent). If the tree is empty, the new node is the root. Return the root at the end. Do not rebuild the tree.",
      [
        "insert 5: 5 > 4 → go right; 5 < 7 → go left; left of 7 is empty → attach 5",
        "result = [4, 2, 7, 1, 3, 5] ✓",
        "insert 9 into an empty tree → new root [9] ✓"
      ],
      [
        "node = new Node(val)",
        "if root == null: return node",
        "cur = root",
        "while true:",
        "    if val < cur.val:",
        "        if cur.left == null: cur.left = node; break",
        "        cur = cur.left",
        "    else:",
        "        if cur.right == null: cur.right = node; break",
        "        cur = cur.right",
        "return root"
      ],
      "T32",
      {},
      "Assumed LeetCode 701: the value is not in the tree and any valid BST is accepted."),

    F(258,
      "BST",
      "Delete a node in BST",
      "Delete the node with value key from a BST. The result must still be a BST. Return the root.",
      "tree [5, 3, 6, 2, 4, null, 7], key = 3 → [5, 4, 6, 2, null, null, 7]",
      "Three cases: no child, one child, two children",
      "'delete a node' from a BST",
      "Inorder list, remove the value, build a new BST: O(n).",
      "Search for the key like in #254. Then look at the node: (1) no left child → the right child takes its place (this also covers a leaf); (2) no right child → the left child takes its place; (3) two children → take the smallest value of the right subtree (the inorder successor): it is bigger than everything on the left and not bigger than anything on the right. Copy it into this node, then delete that value from the right subtree (it has no left child, so it is case 1). Each recursive call returns the new root of its subtree, and the parent stores it. O(h).",
      "O(h)",
      "O(h)  (recursion)",
      "In case 3 you must DELETE the successor from the right subtree after you copy it. If you only copy it, the value stays twice: the example gives inorder [2, 4, 4, 5, 6, 7] ✗. Assign the result back (root.left = delete(root.left, key)), or the change is lost. If the key is not in the tree, nothing changes. Deleting the root works the same way: use the returned root.",
      [
        "5: 3 < 5 → go left",
        "3: found, two children → successor = 4 (smallest on the right); copy 4 here",
        "4: found, no left child → right side takes its place",
        "result = [5, 4, 6, 2, null, null, 7] ✓",
        "delete 6 (one child 7) from the same start: 6: found, no left child → right side takes its place → [5, 3, 7, 2, 4] ✓"
      ],
      [
        "delete(node, key):",
        "    if node == null: return null",
        "    if key < node.val: node.left = delete(node.left, key)",
        "    else if key > node.val: node.right = delete(node.right, key)",
        "    else:",
        "        if node.left == null: return node.right",
        "        if node.right == null: return node.left",
        "        s = node.right; while s.left != null: s = s.left   // successor",
        "        node.val = s.val",
        "        node.right = delete(node.right, s.val)",
        "    return node"
      ],
      "T32",
      {
        "cpp": "Free the removed node (delete node) or the memory leaks. Save the child pointer before you free it."
      },
      "Assumed LeetCode 450: values are different. The successor is used; the biggest value of the left subtree works too."),

    F(259,
      "BST",
      "Kth Smallest and Largest element in BST",
      "Given a BST and k, find the k-th smallest and the k-th largest value. k counts from 1.",
      "BST [5, 3, 6, 2, 4, null, null, 1], k = 3 → smallest 3, largest 4",
      "Inorder is sorted: stop after k steps",
      "'k-th smallest / largest' in a BST",
      "Write all values in an inorder list, then take list[k − 1] and list[n − k]: O(n) time and O(n) space.",
      "Inorder of a BST gives the values in sorted order, so the k-th value that you visit is the k-th smallest. Use a stack, count every visited node, and STOP when the count is k. This costs O(h + k) and not O(n). For the k-th largest do the mirror: go to the RIGHT first (reverse inorder). Then you do not need n.",
      "O(h + k)",
      "O(h)",
      "Stop at once when the count is k: do not finish the whole tree. k counts from 1. For the largest, go right first. 'n − k + 1' also works, but you need to know n. With recursion, an early return must stop ALL calls (use a flag or return the answer up). Morris (#251) makes the space O(1).",
      [
        "smallest, k = 3: 1 (count 1), 2 (count 2), 3 (count 3) → stop, answer 3",
        "largest, k = 3: go right first: 6 (count 1), 5 (count 2), 4 (count 3) → stop, answer 4",
        "the tree has 6 nodes, we visited only 3 in each walk ✓"
      ],
      [
        "kth_smallest(root, k):",
        "    st = empty stack; cur = root; count = 0",
        "    while st not empty or cur != null:",
        "        while cur != null: push cur; cur = cur.left",
        "        cur = pop(); count++",
        "        if count == k: return cur.val",
        "        cur = cur.right",
        "kth_largest: same, but swap left and right"
      ],
      "T33",
      {
        "java": "A counter passed as int is copied: keep it in a field, or use the stack version.",
        "cpp": "Pass the counter by reference (int &count), or use the stack version."
      },
      "Assumed 1 ≤ k ≤ n (k is always valid)."),

    F(260,
      "BST",
      "Check if a tree is a BST or not",
      "Tell whether a binary tree is a valid BST: for every node, all values on the left are smaller and all values on the right are bigger.",
      "[2, 1, 3] → true;   [5, 4, 6, null, null, 3, 7] → false",
      "Each node has an allowed range",
      "'is it a BST', 'valid BST'",
      "For every node, scan its whole left and right subtree and compare: O(n²).",
      "The rule is for the WHOLE subtree, not only for the children. So give each node a range (lo, hi) that every value in its subtree must be inside. The root has no limit. When you go left, the new upper limit is the node's value. When you go right, the new lower limit is the node's value. If a node is outside its range, return false. Each node is checked once: O(n).",
      "O(n)",
      "O(h)",
      "Do NOT only compare a node with its two children. In [5, 4, 6, null, null, 3, 7] every parent-child pair is fine, but 3 is in the right part of 5 and 3 < 5, so the answer is false; the child-only check says true ✗. The compare is strict (<), so equal values are not allowed. Do not use INT_MIN and INT_MAX as limits: a node can hold these values. Use null, long, or pass the limit nodes.",
      [
        "5: root, range (-inf, inf) ok",
        "4: left of 5, range (-inf, 5) ok",
        "6: right of 5, range (5, inf) ok",
        "3: left of 6, range (5, 6) → 3 does not fit ✗",
        "child-only check says true: wrong ✗",
        "[2, 1, 3]: every node is inside its range → true ✓"
      ],
      [
        "check(node, lo, hi):                // every value must satisfy lo < value < hi",
        "    if node == null: return true",
        "    if not (lo < node.val < hi): return false",
        "    return check(node.left, lo, node.val) and check(node.right, node.val, hi)",
        "return check(root, -inf, +inf)"
      ],
      "T34",
      {
        "java": "Use Long limits or null. Integer.MIN_VALUE can be a real node value.",
        "cpp": "Use long long limits or pointers. INT_MIN and INT_MAX can be real node values."
      },
      "Assumed LeetCode 98: strict, no equal values. If equal values are allowed on one side, change < to ≤ on that side."),

    Mi(261,
      "BST",
      "LCA in BST",
      "Find the lowest common ancestor (LCA) of two values p and q in a BST. Both are in the tree.",
      "BST [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], p = 2, q = 8 → 6;   p = 2, q = 4 → 2",
      "Start at the root. If p and q are both smaller than the node, the LCA is on the left. If both are bigger, it is on the right. Otherwise they are on different sides (or one of them is this node), so this node is the LCA. No path lists are needed. O(h).",
      "A node can be the ancestor of itself: if the node equals p or q, it is the answer. With ≤ in the 'go left' test you jump over it: for p = 2, q = 4 that gives 3, but the answer is 2. For a tree that is not a BST use #241.",
      [
        "p = 2, q = 8: 6: not both on one side → LCA = 6 ✓",
        "p = 2, q = 4: 6: 2 and 4 are both smaller → go left; 2: not both on one side → LCA = 2 ✓",
        "p = 2, q = 4 with a ≤ test: the walk jumps over 2 and gives 3 ✗ (the answer is 2)"
      ],
      [
        "cur = root",
        "while cur != null:",
        "    if p < cur.val and q < cur.val: cur = cur.left",
        "    else if p > cur.val and q > cur.val: cur = cur.right",
        "    else: return cur            // split point, or cur is p or q",
        "return null"
      ],
      "T32",
      {},
      "Assumed LeetCode 235: p and q are different values and both exist in the tree."),

    F(262,
      "BST",
      "Construct a BST from a preorder traversal",
      "Build a BST from its preorder list. All values are different. Return the root.",
      "preorder [8, 5, 1, 7, 10, 12] → [8, 5, 10, 1, 7, null, 12]",
      "Pass down an upper limit",
      "'construct a BST from preorder'",
      "Insert the values one by one into a BST: O(n²) in the worst case (a sorted list makes a long chain).",
      "Preorder is root, left, right. The first value is the root. The next values that are smaller than the root belong to the left subtree, the first bigger value starts the right subtree. You do not need to search for that point: pass an upper limit. build(limit) takes values while pre[i] ≤ limit. For the left child the limit is the node's value. For the right child the limit is the OLD limit of the node. Each value is used once: O(n).",
      "O(n)",
      "O(h)",
      "The right child gets the OLD limit, not the node's value. If you use the node's value for both children, the right part never grows: the example gives only 4 nodes instead of 6 ✗. Build the left part first, because preorder is root, left, right. The index i is shared by all calls. Values are different, so > for the stop test is enough.",
      [
        "8 ≤ inf → node 8; its left limit is 8, its right limit is inf",
        "5 ≤ 8 → node 5; its left limit is 5, its right limit is 8",
        "1 ≤ 5 → node 1; its left limit is 1, its right limit is 5",
        "7 ≤ 8 → node 7; its left limit is 7, its right limit is 8",
        "10 ≤ inf → node 10; its left limit is 10, its right limit is inf",
        "12 ≤ inf → node 12; its left limit is 12, its right limit is inf",
        "tree = [8, 5, 10, 1, 7, null, 12] ✓",
        "with the wrong right limit only 4 of 6 nodes are built ✗"
      ],
      [
        "i = 0",
        "build(limit):                        // limit = upper limit for this subtree",
        "    if i == n or pre[i] > limit: return null",
        "    node = new Node(pre[i]); i++",
        "    node.left = build(node.val)      // left values are smaller than node",
        "    node.right = build(limit)        // right values keep the old limit",
        "    return node",
        "return build(+inf)"
      ],
      "T34",
      {
        "java": "Keep i as a field (or int[1]). Use Integer.MAX_VALUE or Long as the first limit.",
        "cpp": "Pass i by reference. Use INT_MAX or LLONG_MAX as the first limit.",
        "python": "Use float('inf') as the first limit."
      },
      "Assumed LeetCode 1008: all values are different."),

    F(263,
      "BST",
      "Inorder successor and predecessor in BST",
      "Given a BST and a value key, find the inorder successor (the smallest value bigger than key) and the inorder predecessor (the biggest value smaller than key). Return null if there is none.",
      "BST [5, 3, 6, 2, 4], key = 3 → successor 4, predecessor 2;   key = 6 → successor null, predecessor 5",
      "Walk down; keep the last node that is bigger (successor) or smaller (predecessor)",
      "'inorder successor', 'next bigger value', 'previous smaller value' in a BST",
      "Write the inorder list, find the key, take its neighbours: O(n).",
      "Walk down from the root. For the successor: if cur.val > key, cur is a candidate and a closer one can only be on the left, so keep cur and go left. If cur.val ≤ key, go right. The last candidate is the answer. The walk finds the case 'key has a right subtree' (the answer is its left-most node) and the case 'no right subtree' (the answer is the lowest ancestor where you went left) by itself. No parent pointers are needed. The predecessor is the mirror. O(h) time, O(1) space.",
      "O(h)",
      "O(1)",
      "Use a STRICT compare: cur.val > key for the successor. With ≥ you get the key itself, which is the ceil from #255. The answer can be above the key (an ancestor), so you cannot only look at the key's subtree. Return null when there is no candidate (the biggest value has no successor).",
      [
        "successor(3): 5 > 3: keep 5, go left; 3 ≤ 3: go right; 4 > 3: keep 4, go left → 4",
        "predecessor(3): 5 ≥ 3: go left; 3 ≥ 3: go left; 2 < 3: keep 2, go right → 2",
        "key = 6: successor None, predecessor 5 ✓"
      ],
      [
        "successor(key):",
        "    ans = null; cur = root",
        "    while cur != null:",
        "        if cur.val > key: ans = cur; cur = cur.left     // candidate; look for a closer one",
        "        else: cur = cur.right",
        "    return ans",
        "predecessor(key): mirror:  if cur.val < key: ans = cur; cur = cur.right  else: cur = cur.left"
      ],
      "T32",
      {},
      "Assumed the key is given as a value (it may be in the tree or not). If the problem gives a node with parent pointers, this walk from the root still works."),

    F(264,
      "BST",
      "BST iterator",
      "Make a BST iterator: next() returns the next value in inorder (sorted) order, hasNext() tells if there is one. Use O(h) memory.",
      "tree [7, 3, 15, null, null, 9, 20] → next() gives [3, 7, 9, 15, 20]",
      "Keep only the left spine on a stack",
      "'iterator' on a tree, 'O(h) memory'",
      "In the constructor write the whole inorder list: next() is O(1) but the memory is O(n).",
      "Do the iterative inorder, but pause after each node. The stack holds the path to the next value: the current node and all its left ancestors. Start: push the root and all its left nodes. next(): pop the top node (this is the answer), then push its RIGHT child and all that child's left nodes, and return the value. hasNext(): the stack is not empty. Every node is pushed and popped once, so next() is O(1) on average and O(h) in the worst case. Memory is O(h).",
      "O(1) amortized per next()",
      "O(h)",
      "After the pop, push the left spine of the RIGHT child. If you forget, the walk skips the right parts: the example gives [3, 7] instead of [3, 7, 9, 15, 20] ✗. Pop first, push second, then return the value. hasNext() checks the stack, not the current node. For a backward iterator (used in #265) swap left and right.",
      [
        "start: stack = [7, 3]",
        "next() → 3, stack = [7]",
        "next() → 7, stack = [15, 9]",
        "next() → 9, stack = [15]",
        "next() → 15, stack = [20]",
        "next() → 20, stack = []",
        "hasNext() is now false; all values = [3, 7, 9, 15, 20]",
        "if you forget to push the right child's left spine: [3, 7] ✗"
      ],
      [
        "init(root): push root and all its left nodes",
        "hasNext(): return stack is not empty",
        "next():",
        "    node = pop()",
        "    cur = node.right",
        "    while cur != null: push cur; cur = cur.left",
        "    return node.val"
      ],
      "T33",
      {},
      "Assumed LeetCode 173: next() is only called when hasNext() is true."),

    F(265,
      "BST",
      "Two sum in BST",
      "Given a BST and a number k, tell if two DIFFERENT nodes have values that add up to k.",
      "BST [5, 3, 6, 2, 4, null, 7], k = 9 → true;   k = 28 → false",
      "Inorder is sorted: two pointers",
      "'two sum' where the input is a BST",
      "Put all values in a hash set while you walk, and look for k − x (like #21): O(n) time and O(n) space. Or write the inorder list and use two pointers: also O(n) space.",
      "The inorder list is sorted, so the two-pointer idea works (like #22). But you do not need the list: use two iterators from #264. One goes forward (smallest first), one goes backward (biggest first). Take a = smallest, b = biggest. If a + b < k, the sum is too small: move a up. If a + b > k, move b down. If a + b == k, return true. Stop when a and b meet. Time O(n), memory O(h).",
      "O(n)",
      "O(h)",
      "Stop when a ≥ b (use a < b in the loop). The two nodes must be different: with a ≤ b the tree [5, 3, 6] and k = 10 gives true because 5 + 5, but the answer is false ✗. Use a long for a + b in Java and C++ if values are big. The backward iterator is the same as the forward one with left and right swapped.",
      [
        "k = 10: 2 + 7 = 9 < 10 → move small side up; 3 + 7 = 10 → found ✓",
        "k = 28: 5 steps, the sums stay below 28 until the pointers meet → false ✓",
        "[5, 3, 6], k = 10: the loop with a ≤ b says true (5 + 5) ✗; with a < b it says false ✓"
      ],
      [
        "forward = iterator(root, smallest first)",
        "backward = iterator(root, biggest first)",
        "a = forward.next(); b = backward.next()",
        "while a < b:",
        "    s = a + b",
        "    if s == k: return true",
        "    if s < k: a = forward.next()      // need a bigger sum",
        "    else: b = backward.next()         // need a smaller sum",
        "return false"
      ],
      "T33",
      {
        "java": "Use long for a + b if values can be near Integer.MAX_VALUE.",
        "cpp": "Use long long for a + b if values can be near INT_MAX."
      },
      "Assumed LeetCode 653: all values are different, so a < b means two different nodes."),

    F(266,
      "BST",
      "Correct BST with two nodes swapped",
      "Two nodes of a BST were swapped by mistake (their values changed places). Fix the tree without changing its shape.",
      "[3, 1, 4, null, null, 2] → [2, 1, 4, null, null, 3]",
      "Inorder must be sorted: find where it breaks",
      "'two nodes swapped', 'recover' a BST",
      "Write the inorder values, sort them, write them back in inorder: O(n log n) time and O(n) space.",
      "Inorder of a BST is sorted. A swap breaks the order in one or two places (where prev > cur). If the swapped nodes are next to each other in inorder, there is ONE break: the two values of that break are the wrong ones. If they are far apart, there are TWO breaks: the wrong ones are the prev of the first break (too big) and the cur of the second break (too small). So: first = prev at the first break; second = cur at the LAST break. Swap the two values. One inorder walk: O(n).",
      "O(n)",
      "O(h)",
      "One break is possible (a swap of two neighbours), so set second at EVERY break and first only at the first one. If you wait for a second break, the neighbour swap is never fixed ✗ (real test: the tree [3, 1, 4, null, null, 2] stays wrong). Swap the VALUES, not the nodes: it is much easier. Keep prev, first and second outside the recursion. With Morris (#251) the space is O(1).",
      [
        "tree [3, 1, 4, null, null, 2]: inorder = [1, 3, 2, 4]",
        "prev = 3 > cur = 2: first = 3, second = 2",
        "swap 3 and 2 → [2, 1, 4, null, null, 3] ✓",
        "tree [4, 5, 2, 1, 3]: inorder = [1, 5, 3, 4, 2]",
        "prev = 5 > cur = 3: first = 5, second = 3",
        "prev = 4 > cur = 2: second = 2",
        "swap 5 and 2 → [4, 2, 5, 1, 3] ✓"
      ],
      [
        "prev = null; first = null; second = null",
        "inorder walk (stack or recursion):",
        "    if prev != null and prev.val > cur.val:",
        "        if first == null: first = prev   // only at the FIRST break",
        "        second = cur                     // at EVERY break (the last one wins)",
        "    prev = cur",
        "swap first.val and second.val"
      ],
      "T33",
      {
        "java": "prev, first and second must be fields (or objects), not local variables of a recursive method.",
        "cpp": "Keep them as members or pass them by reference (TreeNode *&prev)."
      },
      "Assumed LeetCode 99: exactly two nodes are swapped and all values are different."),

    F(267,
      "BST",
      "Largest BST in Binary Tree",
      "Find the size (number of nodes) of the largest subtree of a binary tree that is a valid BST. A subtree is a node together with ALL its descendants.",
      "[10, 5, 15, 1, 8, null, 7] → 3  (the subtree 5, 1, 8)",
      "Each child reports: is it a BST, its size, its min and max",
      "'largest BST in a binary tree'",
      "For every node, test if its subtree is a BST (#260) and count its nodes: O(n²).",
      "Go bottom-up (post-order). Each call returns four things for its subtree: is it a BST, its size, its min value, its max value. A node makes a BST if both children are BSTs and left.max < node.val < right.min. Then size = left + right + 1, min = min(left.min, node), max = max(right.max, node). Otherwise the node is not a BST and the parent cannot use it. Keep the best size seen in one variable. An empty subtree returns (true, size 0, min = +inf, max = −inf), so the comparisons pass. Each node is visited once: O(n).",
      "O(n)",
      "O(h)",
      "Compare with the MAX of the left part and the MIN of the right part, not with the child values. With the child-only check the tree [5, 4, 6, null, null, 3, 7] gives 5, but the answer is 3 ✗ (see #260). A subtree must contain ALL descendants: you cannot cut some nodes away to make it a BST. When a node fails, keep the best value found below and return 'not a BST'. Same bottom-up idea as #229 and #230.",
      [
        "1: left max none, right min none → BST, size 1, range [1..1]",
        "8: left max none, right min none → BST, size 1, range [8..8]",
        "5: left max 1, right min 8 → BST, size 3, range [1..8]",
        "7: left max none, right min none → BST, size 1, range [7..7]",
        "15: right min 7 is not bigger than 15 → not a BST",
        "10: right part is not a BST → not a BST",
        "best = 3 ✓",
        "[5, 4, 6, null, null, 3, 7]: answer 3 (subtree 6, 3, 7); a child-only check says 5 ✗"
      ],
      [
        "best = 0",
        "go(node):                            // returns (is_bst, size, min, max)",
        "    if node == null: return (true, 0, +inf, -inf)",
        "    L = go(node.left); R = go(node.right)",
        "    if L.ok and R.ok and L.max < node.val < R.min:",
        "        size = L.size + R.size + 1; best = max(best, size)",
        "        return (true, size, min(L.min, node.val), max(R.max, node.val))",
        "    return (false, 0, -inf, +inf)",
        "go(root); return best"
      ],
      "T34",
      {
        "java": "Use int[] {isBst, size, min, max} or a small class; use Integer.MAX_VALUE / MIN_VALUE as the empty min / max.",
        "cpp": "Return a struct or tuple; use INT_MAX / INT_MIN as the empty min / max."
      },
      "Assumed LeetCode 333: size = number of nodes; strict BST (no equal values).")

  ]);
})();
