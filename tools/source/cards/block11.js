// DSA Streak flashcards, BLOCK 11: Binary Trees. Traversals #222-226, medium problems #227-233, FAQs #234-246. 25 cards.
// Same deck format as blocks 1 to 8. Pure data, no UI. Card id = sheet problem number.
// Every algorithm here was run against a brute force on random trees; all traces come from those runs.
// Skipped: #221 (Introduction, theory only).
(function () {
  window.DSA_DECK = window.DSA_DECK || { templates: [], cards: [] };

  // ---------- new templates ----------
  window.DSA_DECK.templates.push(...[

    {
      "id": "T22",
      "name": "Iterative tree DFS with a stack (inorder, preorder, postorder)",
      "block": 11,
      "members": [
        222,
        223,
        224,
        226
      ],
      "useWhen": "You need a DFS order of a tree without recursion (a skewed tree can be 10^5 levels deep), or you must act at different times for one node: before its left side, between the two sides, after both sides.",
      "pseudo": [
        "stack = []; cur = root",
        "while cur is not null or stack is not empty:",
        "    while cur is not null:          // go left as far as you can",
        "        stack.push(cur); cur = cur.left",
        "    cur = stack.pop()",
        "    visit(cur)                      // INORDER: the left side is done",
        "    cur = cur.right                 // now do the right side"
      ],
      "variants": [
        {
          "label": "Preorder: visit when you pop, push right first",
          "pseudo": [
            "stack = [root]",
            "while stack is not empty:",
            "    node = stack.pop(); visit(node)",
            "    if node.right: stack.push(node.right)   // right first ...",
            "    if node.left: stack.push(node.left)     // ... so left comes out first"
          ]
        },
        {
          "label": "Postorder: preorder with left pushed first, then reverse",
          "pseudo": [
            "stack = [root]",
            "while stack is not empty:",
            "    node = stack.pop(); out.add(node.val)    // node, right, left",
            "    if node.left: stack.push(node.left)",
            "    if node.right: stack.push(node.right)",
            "return reverse(out)                          // left, right, node"
          ]
        },
        {
          "label": "All three orders: stack of (node, state)",
          "pseudo": [
            "stack = [(root, 1)]",
            "while stack is not empty:",
            "    (node, state) = stack.top()",
            "    if state == 1: pre.add(node); top.state = 2; push (node.left, 1) if it exists",
            "    else if state == 2: in.add(node); top.state = 3; push (node.right, 1) if it exists",
            "    else: post.add(node); stack.pop()"
          ]
        }
      ],
      "notes": "Recursion uses the same stack, but hidden in the call stack. Use this template when the depth can be large. The three orders differ only in WHEN you visit a node: before the left side (pre), after the left side (in), after both sides (post).",
      "bites": {
        "python": "The default recursion limit is about 1000. A skewed tree needs an explicit stack.",
        "java": "Recursion near 10^4 to 10^5 levels can throw StackOverflowError. Use ArrayDeque as the stack.",
        "cpp": "Recursion on 10^5 levels can crash. Use std::stack or a vector as the stack."
      }
    },

    {
      "id": "T23",
      "name": "Level order BFS (one level per round)",
      "block": 11,
      "members": [
        225,
        234,
        239,
        242
      ],
      "useWhen": "The problem talks about levels, rows, layers, left to right order, the first or last node of a level, or the width of a level.",
      "pseudo": [
        "if root is null: return []",
        "queue = [root]",
        "while queue is not empty:",
        "    size = queue.size()               // freeze it: these nodes are ONE level",
        "    level = []",
        "    for i from 0 to size - 1:",
        "        node = queue.pop_front()",
        "        level.add(node.val)",
        "        if node.left: queue.push(node.left)",
        "        if node.right: queue.push(node.right)",
        "    result.add(level)"
      ],
      "variants": [
        {
          "label": "Zigzag: write into the slot, flip the flag after the level",
          "pseudo": [
            "index = i if left_to_right else size - 1 - i",
            "level[index] = node.val           // push children in the same order as always",
            "left_to_right = not left_to_right // after the level"
          ]
        },
        {
          "label": "Right view (BFS way): keep the last node of the level",
          "pseudo": [
            "for i from 0 to size - 1:",
            "    node = queue.pop_front()",
            "    if i == size - 1: result.add(node.val)   // first node for the left view"
          ]
        },
        {
          "label": "Max width: queue of (node, index)",
          "pseudo": [
            "first = queue.front().index; last = queue.back().index",
            "best = max(best, last - first + 1)",
            "for each (node, index) in the level:",
            "    index = index - first              // keep the numbers small",
            "    push (node.left, 2 * index); push (node.right, 2 * index + 1)"
          ]
        }
      ],
      "notes": "Read size = queue.size() BEFORE the inner loop. The queue grows while you push children, so the size changes. Always push left, then right; change only what you do with each node.",
      "bites": {
        "python": "Use collections.deque. list.pop(0) moves every element: O(n) per pop.",
        "java": "Use ArrayDeque (or LinkedList) as the Queue. Read q.size() once before the loop.",
        "cpp": "Read q.size() into a variable before the for loop. The size changes while you push."
      }
    },

    {
      "id": "T24",
      "name": "Post-order: return one value up, keep the answer on the side",
      "block": 11,
      "members": [
        227,
        229,
        230,
        231
      ],
      "useWhen": "The answer at a node uses the answers from its left and right subtrees (height, balance, longest path, best sum), or the problem asks for the best path between ANY two nodes.",
      "pseudo": [
        "best = start value                         // outside the function",
        "function solve(node):",
        "    if node is null: return base           // 0 for a height",
        "    L = solve(node.left)",
        "    R = solve(node.right)",
        "    best = combine(best, L, R, node)       // the answer that BENDS at this node",
        "    return up(L, R, node)                  // only what the PARENT can use",
        "solve(root); return best"
      ],
      "variants": [
        {
          "label": "Height: return 1 + max(L, R)",
          "pseudo": [
            "if node is null: return 0",
            "return 1 + max(solve(node.left), solve(node.right))"
          ]
        },
        {
          "label": "Balanced: return -1 when a subtree fails",
          "pseudo": [
            "L = solve(node.left); if L == -1: return -1",
            "R = solve(node.right); if R == -1: return -1",
            "if abs(L - R) > 1: return -1",
            "return 1 + max(L, R)"
          ]
        },
        {
          "label": "Diameter: bend with L + R, return a height",
          "pseudo": [
            "best = max(best, L + R)",
            "return 1 + max(L, R)"
          ]
        },
        {
          "label": "Max path sum: clip negative branches with 0",
          "pseudo": [
            "L = max(0, solve(node.left)); R = max(0, solve(node.right))",
            "best = max(best, node.val + L + R)       // best starts at -infinity",
            "return node.val + max(L, R)"
          ]
        }
      ],
      "notes": "The answer that BENDS at a node uses both sides. What you return to the parent can use only ONE side, because a path cannot split when it goes up. This difference is the whole trick in #230 and #231.",
      "bites": {
        "java": "Java passes int by value. Keep best in a field or in an int[1] array.",
        "cpp": "Pass best by reference (int &best) or use a member variable."
      }
    },

    {
      "id": "T25",
      "name": "Walk two trees together (compare or mirror)",
      "block": 11,
      "members": [
        228,
        232
      ],
      "useWhen": "You compare two trees, or one tree with its own mirror image.",
      "pseudo": [
        "function check(a, b):",
        "    if a is null and b is null: return true",
        "    if a is null or b is null: return false",
        "    if a.val != b.val: return false",
        "    return check(a.left, b.left) and check(a.right, b.right)"
      ],
      "variants": [
        {
          "label": "Mirror: cross the children",
          "pseudo": [
            "function mirror(a, b):",
            "    if a is null and b is null: return true",
            "    if a is null or b is null: return false",
            "    if a.val != b.val: return false",
            "    return mirror(a.left, b.right) and mirror(a.right, b.left)",
            "return root is null or mirror(root.left, root.right)"
          ]
        }
      ],
      "notes": "Test the two null cases first, then the values, then go down. The null test also compares the SHAPE. A list of values alone cannot tell [1, 2] from [1, null, 2].",
      "bites": {}
    },

    {
      "id": "T26",
      "name": "BFS with column numbers (vertical, top, bottom view)",
      "block": 11,
      "members": [
        236,
        237,
        238
      ],
      "useWhen": "The problem looks at the tree from above or below, or groups the nodes by horizontal position.",
      "pseudo": [
        "queue = [(root, 0)]                          // the root is in column 0",
        "while queue is not empty:",
        "    (node, col) = queue.pop_front()",
        "    use(node, col)                           // store the node by its column",
        "    if node.left: queue.push((node.left, col - 1))",
        "    if node.right: queue.push((node.right, col + 1))",
        "// at the end, go through the columns from the smallest to the largest"
      ],
      "variants": [
        {
          "label": "Top view: keep the first node of a column",
          "pseudo": [
            "if col not in seen: seen[col] = node.val"
          ]
        },
        {
          "label": "Bottom view: keep the last node of a column",
          "pseudo": [
            "seen[col] = node.val        // always overwrite"
          ]
        },
        {
          "label": "Vertical order: also keep the row",
          "pseudo": [
            "queue holds (node, row, col); children get row + 1",
            "columns[col].add((row, node.val))",
            "at the end: sort each column by (row, val)"
          ]
        }
      ],
      "notes": "A left child is one column to the LEFT (col - 1) and a right child is one column to the RIGHT (col + 1). BFS meets the nodes row by row from the top, so the first node in a column is the topmost and the last one is the bottommost.",
      "bites": {
        "java": "Use TreeMap so the columns stay sorted. HashMap has no order.",
        "cpp": "Use map<int, ...> (sorted by key). unordered_map has no order."
      }
    },

    {
      "id": "T27",
      "name": "Parent map, then BFS outward from a node",
      "block": 11,
      "members": [
        243,
        244
      ],
      "useWhen": "You start from ANY node and spread in all directions: distance K, burning time, infection time. A tree node knows only its children, so you add the parent.",
      "pseudo": [
        "parent = map node -> parent                 // one pass from the root",
        "level = [start]; seen = {start}",
        "while level is not empty:",
        "    next_level = []",
        "    for node in level:",
        "        for nb in [node.left, node.right, parent[node]]:",
        "            if nb is not null and nb not in seen:",
        "                seen.add(nb); next_level.add(nb)",
        "    level = next_level                      // one round = one step"
      ],
      "variants": [
        {
          "label": "Distance K: stop after k rounds, return the level",
          "pseudo": [
            "dist = 0",
            "while level is not empty and dist < k: (one round as above); dist++",
            "return the values of level if dist == k, else []"
          ]
        },
        {
          "label": "Burn time: count the rounds that find new nodes",
          "pseudo": [
            "minutes = -1",
            "while level is not empty: minutes++; (one round as above)",
            "return minutes                          // the start burns at minute 0"
          ]
        }
      ],
      "notes": "With the parent link the tree becomes a graph with undirected edges. BFS on a graph needs a seen set. Without it you walk back to the node you came from, again and again.",
      "bites": {}
    }

  ]);

  // ---------- helpers ----------
  const F = (id, group, name, question, example, hint, signal, brute, better, time, space, trap, lines, pseudo, template, bites, check) => ({
    id, type: "full", block: 11, group, name, question, example, hint, signal, brute, better, time, space, trap,
    steps: { lines, pseudo }, template: template || null, bites: bites || {}, ...(check ? { check } : {})
  });
  const Mi = (id, group, name, question, example, idea, trap, lines, pseudo, template, bites, check) => ({
    id, type: "mini", block: 11, group, name, question, example, idea, trap, template: template || null, bites: bites || {},
    steps: { lines, pseudo }, ...(check ? { check } : {})
  });

  window.DSA_DECK.cards.push(...[

    Mi(222,
      "TREE",
      "Inorder Traversal",
      "Return the inorder of a binary tree: the left subtree, then the node, then the right subtree. Do it with recursion and with a stack.",
      "[1, 2, 3] → [2, 1, 3];   [1, null, 2, 3] → [1, 3, 2]",
      "Recursive: go left, visit the node, go right. With a stack: push the node and go left as far as you can. When you cannot go left, pop a node and visit it, because everything on its left is done. Then go to the right child of that node and repeat. Each node is pushed and popped once: O(n) time, O(h) space.",
      "Visit the node when you POP it. If you visit when you push, you get preorder (#223). After the visit, go to the RIGHT child of the popped node. Never push a null node. Inorder of a BST gives the values in sorted order.",
      [
        "go left, push [1, 2]: stack = [1, 2]",
        "pop 2 → visit: out = [2]",
        "pop 1 → visit: out = [2, 1]",
        "go left, push [3]: stack = [3]",
        "pop 3 → visit: out = [2, 1, 3]",
        "inorder = [2, 1, 3] ✓"
      ],
      [
        "stack = []; cur = root",
        "while cur is not null or stack is not empty:",
        "    while cur is not null:          // go left as far as you can",
        "        stack.push(cur); cur = cur.left",
        "    cur = stack.pop()",
        "    result.add(cur.val)             // visit AFTER the left side",
        "    cur = cur.right                 // then do the right side",
        "return result"
      ],
      "T22",
      {
        "python": "Recursion stops near 1000 levels, so a skewed tree needs this stack version.",
        "java": "A skewed tree with 10^5 nodes can throw StackOverflowError in recursion. Use ArrayDeque as the stack."
      }),

    Mi(223,
      "TREE",
      "Preorder Traversal",
      "Return the preorder of a binary tree: the node, then the left subtree, then the right subtree.",
      "[1, 2, 3, 4, 5] → [1, 2, 4, 5, 3]",
      "Put the root on a stack. Pop a node and visit it. Then push its right child and then its left child. The left child is pushed last, so it comes out first. Each node is pushed and popped once: O(n) time, O(h) space.",
      "Push RIGHT first and LEFT second. If you push in the other order, you get node, right, left. Check for null before you push. For postorder, see #224.",
      [
        "pop 1 → out = [1]; stack (top is the right end) = [3, 2]",
        "pop 2 → out = [1, 2]; stack (top is the right end) = [3, 5, 4]",
        "pop 4 → out = [1, 2, 4]; stack (top is the right end) = [3, 5]",
        "pop 5 → out = [1, 2, 4, 5]; stack (top is the right end) = [3]",
        "pop 3 → out = [1, 2, 4, 5, 3]; stack (top is the right end) = []",
        "preorder = [1, 2, 4, 5, 3] ✓"
      ],
      [
        "if root is null: return []",
        "stack = [root]",
        "while stack is not empty:",
        "    node = stack.pop()",
        "    result.add(node.val)            // visit when you pop",
        "    if node.right: stack.push(node.right)   // right first ...",
        "    if node.left: stack.push(node.left)     // ... so left comes out first",
        "return result"
      ],
      "T22"),

    Mi(224,
      "TREE",
      "Postorder Traversal",
      "Return the postorder of a binary tree: the left subtree, then the right subtree, then the node.",
      "[1, 2, 3, 4, 5] → [4, 5, 2, 3, 1]",
      "Postorder is the reverse of 'node, right, left'. So run the preorder stack way (#223), but push LEFT first and RIGHT second. Collect the values and reverse the list at the end. O(n) time, O(n) space. A one-stack way without the reverse is in #226.",
      "Push left first and right second. This is the opposite of #223. Do not forget the reverse at the end, or you return node, right, left. Use #226 if you must see a node AFTER both of its children while you walk.",
      [
        "pop 1 → out = [1]; stack (top is the right end) = [2, 3]",
        "pop 3 → out = [1, 3]; stack (top is the right end) = [2]",
        "pop 2 → out = [1, 3, 2]; stack (top is the right end) = [4, 5]",
        "pop 5 → out = [1, 3, 2, 5]; stack (top is the right end) = [4]",
        "pop 4 → out = [1, 3, 2, 5, 4]; stack (top is the right end) = []",
        "reverse [1, 3, 2, 5, 4] → [4, 5, 2, 3, 1]",
        "postorder = [4, 5, 2, 3, 1] ✓"
      ],
      [
        "if root is null: return []",
        "stack = [root]",
        "while stack is not empty:",
        "    node = stack.pop()",
        "    out.add(node.val)               // order: node, right, left",
        "    if node.left: stack.push(node.left)     // left first this time",
        "    if node.right: stack.push(node.right)",
        "return reverse(out)                 // left, right, node"
      ],
      "T22"),

    F(225,
      "TREE",
      "Level Order Traversal",
      "Return the values of a binary tree level by level, from left to right. The answer is a list of lists, one list per level.",
      "[3, 9, 20, null, null, 15, 7] → [[3], [9, 20], [15, 7]]",
      "Fix the queue size at the start of each level",
      "level by level; row by row; layer; closest to the root first; left to right on each row; width of a level; view from one side",
      "For each depth d, run a DFS from the root and collect the nodes at depth d. Every depth walks the whole tree again: O(n · h), which is O(n²) on a skewed tree.",
      "Use a queue (BFS). Put the root in it. At the start of each round, read size = the length of the queue. These size nodes are exactly one level. Pop them one by one, save their values, and push their children (left, then right). The children are the next level and wait behind. Each node enters and leaves the queue once: O(n) time.",
      "O(n)",
      "O(n)  (the queue holds the widest level)",
      "Read size BEFORE the inner loop. The queue grows while you push children, so the length is not the same later. Return [] for an empty tree. Push only children that are not null.",
      [
        "queue = [3], size = 1 → take [3]; queue now = [9, 20]",
        "queue = [9, 20], size = 2 → take [9, 20]; queue now = [15, 7]",
        "queue = [15, 7], size = 2 → take [15, 7]; queue now = []",
        "result = [[3], [9, 20], [15, 7]] ✓"
      ],
      [
        "if root is null: return []",
        "queue = [root]",
        "while queue is not empty:",
        "    size = queue.size()               // freeze it: these nodes are ONE level",
        "    level = []",
        "    for i from 0 to size - 1:",
        "        node = queue.pop_front()",
        "        level.add(node.val)",
        "        if node.left: queue.push(node.left)",
        "        if node.right: queue.push(node.right)",
        "    result.add(level)",
        "return result"
      ],
      "T23",
      {
        "python": "Use collections.deque. list.pop(0) moves every element: O(n) per pop.",
        "java": "Read q.size() once before the loop. If you write i < q.size() in the loop head, it changes while you push.",
        "cpp": "Read q.size() into a variable before the for loop. The size changes while you push."
      }),

    F(226,
      "TREE",
      "Pre, Post, Inorder in one traversal",
      "Return the preorder, the inorder and the postorder of a binary tree using ONE traversal: one stack and one pass.",
      "[1, 2, 3] → pre [1, 2, 3], in [2, 1, 3], post [2, 3, 1]",
      "Give every stack entry a counter 1, 2 or 3",
      "all three orders at once; one pass; iterative; a node with a state",
      "Run three separate traversals. It is still O(n), but it needs three passes over the tree and three pieces of code.",
      "Put (root, 1) on a stack. Look at the top. State 1: the node is met for the first time, so add it to preorder, change its state to 2, and push its left child with state 1. State 2: the left side is done, so add it to inorder, change its state to 3, and push its right child with state 1. State 3: both sides are done, so add it to postorder and pop it. Each node is on top 3 times: O(n) time.",
      "O(n)",
      "O(n)  (the stack; O(h) for a balanced tree)",
      "Change the state BEFORE you push the child, because after the push the top of the stack is the child. Pop a node only in state 3, never in state 1 or 2. Do not push null children. If you forget to change the state, the loop never ends.",
      [
        "top = node 1: state 1 → pre += 1, state = 2; push (2, 1)",
        "top = node 2: state 1 → pre += 2, state = 2",
        "top = node 2: state 2 → in += 2, state = 3",
        "top = node 2: state 3 → post += 2, pop",
        "top = node 1: state 2 → in += 1, state = 3",
        "top = node 1: state 3 → post += 1, pop",
        "pre = [1, 2], in = [2, 1], post = [2, 1] ✓"
      ],
      [
        "if root is null: return",
        "stack = [(root, 1)]",
        "while stack is not empty:",
        "    (node, state) = stack.top()",
        "    if state == 1:                        // first time: preorder",
        "        pre.add(node.val); set top.state = 2",
        "        if node.left: stack.push((node.left, 1))",
        "    else if state == 2:                   // left side done: inorder",
        "        in.add(node.val); set top.state = 3",
        "        if node.right: stack.push((node.right, 1))",
        "    else:                                 // both sides done: postorder",
        "        post.add(node.val); stack.pop()"
      ],
      "T22",
      {
        "java": "Java has no pair type. Use a small class (node, state) or two parallel stacks.",
        "cpp": "Use stack<pair<TreeNode*, int>>. Change top().second BEFORE you push the child."
      }),

    Mi(227,
      "TREE",
      "Maximum Depth in BT",
      "Find the maximum depth of a binary tree: the number of nodes on the longest path from the root down to a leaf.",
      "[3, 9, 20, null, null, 15, 7] → 3;   [1, null, 2] → 2",
      "The depth of a tree is 1 + the larger depth of its two subtrees. An empty tree has depth 0. You need the answers of both children before you can answer for the node, so this is post-order. O(n) time, O(h) space. BFS also works: count the levels (#225).",
      "An empty tree returns 0, not 1 and not −1. The 1 is for the node itself. A very deep skewed tree can break the recursion; then count the levels with BFS.",
      [
        "node 9: left 0, right 0 → 1",
        "node 15: left 0, right 0 → 1",
        "node 7: left 0, right 0 → 1",
        "node 20: left 1, right 1 → 2",
        "node 3: left 1, right 2 → 3",
        "max depth = 3 ✓"
      ],
      [
        "function depth(node):",
        "    if node is null: return 0",
        "    return 1 + max(depth(node.left), depth(node.right))"
      ],
      "T24",
      {
        "python": "The recursion limit is about 1000. A chain of 10^4 nodes crashes. Count levels with BFS instead.",
        "java": "A chain of 10^5 nodes can throw StackOverflowError. Count levels with BFS instead."
      },
      "Assumed LeetCode 104: depth counts NODES on the path (one node = 1). If your version counts edges, subtract 1."),

    Mi(228,
      "TREE",
      "Check if two trees are identical or not",
      "Tell whether two binary trees are identical: the same shape and the same value at every node.",
      "[1, 2, 3] and [1, 2, 3] → true;   [1, 2] and [1, null, 2] → false",
      "Walk both trees together. If both nodes are null, they match. If only one is null, or the values differ, they do not match. Otherwise the left subtrees must match AND the right subtrees must match. Stop at the first difference. O(n) time, O(h) space.",
      "Test the null cases BEFORE you read .val, or you crash on null. Comparing only the lists of values is wrong: [1, 2] and [1, null, 2] have the same values but a different shape. Compare left with left and right with right.",
      [
        "p = [1, 2], q = [1, null, 2]:",
        "pair (1, 1): equal → check the left pair, then the right pair",
        "pair (2, null): one is null → false",
        "→ false; the same shape is needed, so only the null test can tell ✓",
        "[1, 2, 3] against itself → true ✓"
      ],
      [
        "function same(p, q):",
        "    if p is null and q is null: return true",
        "    if p is null or q is null: return false",
        "    if p.val != q.val: return false",
        "    return same(p.left, q.left) and same(p.right, q.right)"
      ],
      "T25"),

    F(229,
      "TREE",
      "Check for balanced binary tree",
      "A binary tree is balanced if at EVERY node the heights of the left and right subtrees differ by at most 1. Tell whether the tree is balanced.",
      "[3, 9, 20, null, null, 15, 7] → true;   [1, 2, 2, 3, 3, null, null, 4, 4] → false",
      "Return −1 for 'not balanced'",
      "balanced; height difference at every node; test a property of ALL nodes while you compute heights",
      "At each node, compute the height of its left and right subtree with a new recursion and compare. The same heights are computed again and again: O(n²) for a skewed tree.",
      "Compute the height with one post-order recursion, and let the same function carry the answer: return −1 if the subtree is not balanced, else return its height. At a node: get the left height; if it is −1, return −1 at once. Get the right height; same. If they differ by more than 1, return −1. Otherwise return 1 + max. The tree is balanced if the answer at the root is not −1. Each node is visited once: O(n) time.",
      "O(n)",
      "O(h)  (recursion)",
      "Pass the −1 up. If you compare only at the root, you miss an unbalanced subtree deep inside. Test difference > 1 (not ≥ 1). A null node has height 0. The rule is about heights at every node, not about the number of nodes.",
      [
        "node 3: left 0, right 0 → height 1",
        "node 2: left 1, right 0 → height 2",
        "node 1: left 2, right 0 → differ by 2 → −1",
        "[1, 2, null, 3] → false: the root sees 2 and 0, so it is not balanced",
        "[3, 9, 20, null, null, 15, 7] → true: no node has a difference above 1 ✓"
      ],
      [
        "function height(node):                 // returns -1 when not balanced",
        "    if node is null: return 0",
        "    L = height(node.left)",
        "    if L == -1: return -1",
        "    R = height(node.right)",
        "    if R == -1: return -1",
        "    if abs(L - R) > 1: return -1",
        "    return 1 + max(L, R)",
        "return height(root) != -1"
      ],
      "T24"),

    F(230,
      "TREE",
      "Diameter of Binary Tree",
      "The diameter of a binary tree is the length of the longest path between any two nodes. The path may or may not pass through the root. The length counts edges. Return the diameter.",
      "[1, 2, 3, 4, 5] → 3;   [1, 2] → 1",
      "At each node: left height + right height",
      "longest path between ANY two nodes; the path may skip the root",
      "For every node, compute the height of its left and right subtree with new recursions and take the largest sum. Heights are computed again and again: O(n²) on a skewed tree.",
      "Every path has one highest node, where it bends. The longest path that bends at a node is (left height) + (right height). So compute heights with post-order recursion, and at each node update the answer with left + right. Return 1 + max(left, right) to the parent. O(n) time.",
      "O(n)",
      "O(h)  (recursion)",
      "Return the HEIGHT (1 + max) to the parent, not left + right. Update the answer at EVERY node, because the best path may not pass the root. With a null height of 0, left + right is already the number of EDGES. If your problem counts nodes, add 1.",
      [
        "tree [1, 2, 3, 4, 5]:",
        "node 4: left 0 + right 0 = 0; diameter = 0; return 1",
        "node 5: left 0 + right 0 = 0; diameter = 0; return 1",
        "node 2: left 1 + right 1 = 2; diameter = 2; return 2",
        "node 3: left 0 + right 0 = 0; diameter = 2; return 1",
        "node 1: left 2 + right 1 = 3; diameter = 3; return 3",
        "diameter = 3 ✓",
        "tree [1, 2, null, 3, 4, 5, null, null, 6], the best path avoids the root:",
        "node 2: left 2 + right 2 = 4; diameter = 4; return 3",
        "node 1: left 3 + right 0 = 3; diameter = 4; return 4",
        "diameter = 4, found at node 2, not at the root ✓"
      ],
      [
        "diameter = 0",
        "function height(node):",
        "    if node is null: return 0",
        "    L = height(node.left); R = height(node.right)",
        "    diameter = max(diameter, L + R)     // the best path that bends here",
        "    return 1 + max(L, R)                // the parent can use one side only",
        "height(root)",
        "return diameter"
      ],
      "T24",
      {},
      "Assumed LeetCode 543: the length counts EDGES. If your version counts nodes, add 1."),

    F(231,
      "TREE",
      "Maximum path sum",
      "A path is a chain of connected nodes where each node appears at most once. It may start and end at any node and may skip the root. Return the largest sum of node values over all paths with at least one node. Values can be negative.",
      "[1, 2, 3] → 6;   [-10, 9, 20, null, null, 15, 7] → 42",
      "Take a branch only if its gain is above 0",
      "maximum sum path; start and end anywhere; negative values; path may skip the root",
      "Try every node as the top of the path. For each one, run a new DFS to get the best downward sum on the left and on the right, and add them. The same work repeats: O(n²) on a skewed tree.",
      "Work bottom up. gain(node) = the best sum of a path that starts at the node and goes DOWN. Take the left gain and the right gain, and clip each with 0, because a negative branch only makes the sum smaller. The best path that bends at this node is node.val + left + right: use it to update the answer. Return only node.val + max(left, right) to the parent. O(n) time, O(h) space.",
      "O(n)",
      "O(h)  (recursion)",
      "Start best at −infinity, not 0. If all values are negative, the answer is the largest single value, because a path needs at least one node. Clip the child gains with 0 before you use them. Return only ONE side to the parent, because a path cannot split when it goes up. The path with both sides is only for the answer. Compare #230: same shape, but the sums can be negative.",
      [
        "tree [-10, 9, 20, null, null, 15, 7]:",
        "node 9: left 0, right 0 → bent path 9; best = 9; send up 9",
        "node 15: left 0, right 0 → bent path 15; best = 15; send up 15",
        "node 7: left 0, right 0 → bent path 7; best = 15; send up 7",
        "node 20: left 15, right 7 → bent path 42; best = 42; send up 35",
        "node -10: left 9, right 35 → bent path 34; best = 42; send up 25",
        "answer = 42 (the path 15 → 20 → 7) ✓",
        "[-3] → -3: best starts at −infinity, not 0 ✓"
      ],
      [
        "best = -infinity",
        "function gain(node):",
        "    if node is null: return 0",
        "    L = max(0, gain(node.left))         // skip a negative branch",
        "    R = max(0, gain(node.right))",
        "    best = max(best, node.val + L + R)  // the path that bends here",
        "    return node.val + max(L, R)         // one side only goes up",
        "gain(root)",
        "return best"
      ],
      "T24",
      {
        "python": "Inside the helper, write nonlocal best before you change best. Start it with float('-inf').",
        "java": "Start best at Integer.MIN_VALUE, not 0. Java passes int by value: keep best in a field or an int[1].",
        "cpp": "Start best at INT_MIN. Pass best by reference (int &best)."
      }),

    Mi(232,
      "TREE",
      "Check for symmetrical BTs",
      "Tell whether a binary tree is symmetric: its left half is the mirror image of its right half.",
      "[1, 2, 2, 3, 4, 4, 3] → true;   [1, 2, 2, null, 3, null, 3] → false",
      "Compare the left subtree and the right subtree as mirror images. Two nodes are mirrors if the values are equal, the OUTER children are mirrors (a.left with b.right) and the INNER children are mirrors (a.right with b.left). Two nulls match; one null does not. O(n) time, O(h) space.",
      "Cross the children: left with RIGHT and right with LEFT. If you compare left with left, you only test 'same tree' (#228). Start with root.left and root.right. An empty tree is symmetric.",
      [
        "tree [1, 2, 2, 3, 4, 4, 3]:",
        "pair (2, 2): equal → outer pair (3, 3), inner pair (4, 4)",
        "pair (3, 3): equal → outer pair (null, null), inner pair (null, null)",
        "pair (4, 4): equal → outer pair (null, null), inner pair (null, null)",
        "→ true ✓",
        "tree [1, 2, 2, null, 3, null, 3]:",
        "pair (2, 2): equal → outer pair (null, 3), inner pair (3, null)",
        "pair (null, 3): one is null → false",
        "→ false ✓"
      ],
      [
        "function mirror(a, b):",
        "    if a is null and b is null: return true",
        "    if a is null or b is null: return false",
        "    if a.val != b.val: return false",
        "    return mirror(a.left, b.right) and mirror(a.right, b.left)",
        "return root is null or mirror(root.left, root.right)"
      ],
      "T25"),

    F(233,
      "TREE",
      "Children Sum Property in Binary Tree",
      "Change the tree so that every non-leaf node has value = left child value + right child value. A missing child counts as 0. You may only ADD 1 to a node, as many times as you like. You may not lower any value. Change the tree in place.",
      "[10, 4, 5] → [20, 10, 10]   (any valid answer is accepted)",
      "Too big? Push the value DOWN. Fix the parent on the way back.",
      "node = left + right; you can only increase values; change in place",
      "Check every node. If a node is wrong, add 1 to the node (if the sum of its children is bigger) or to one child (if the node is bigger), then check the whole tree again. Repeat until no node is wrong. Very slow: many passes, and each pass costs O(n).",
      "Go down first and fix on the way up. At a node, let s = left + right. If s ≥ node.val: set node.val = s (raising the parent is allowed). If s < node.val: set BOTH children to node.val (you cannot lower the node, so push the big value down). Then recurse into both children, because their own children may now be too small. When both calls return, set node.val = left + right, because the children may have grown. A leaf has no children: skip it. O(n) time.",
      "O(n)",
      "O(h)  (recursion)",
      "You cannot lower a value, so when the node is bigger than the sum of its children, raise the children, not the node. Fix the node AGAIN after the recursion (node = left + right), because the children changed. Do not set a leaf to 0. A missing child counts as 0: check for null before you read .val. The result is valid, but it is not the smallest possible change.",
      [
        "tree [10, 4, 5]:",
        "node 10: kids sum = 9 < 10 → push 10 down: both kids = 10",
        "leaf 10: nothing to do",
        "leaf 10: nothing to do",
        "back at node 10: kids are 10 and 10 → node = 20",
        "result [20, 10, 10]: every non-leaf = sum of its children ✓",
        "[2, 35, 10, 2, 3, 5, 2] → [90, 70, 20, 35, 35, 10, 10], valid again ✓"
      ],
      [
        "function fix(node):",
        "    if node is null or node is a leaf: return",
        "    kids = value(node.left) + value(node.right)      // a missing child is 0",
        "    if kids >= node.val: node.val = kids",
        "    else:                                            // you cannot lower node.val",
        "        if node.left: node.left.val = node.val       // so raise the kids",
        "        if node.right: node.right.val = node.val",
        "    fix(node.left); fix(node.right)",
        "    node.val = value(node.left) + value(node.right)  // the kids may have grown"
      ],
      null,
      {
        "java": "A missing child counts as 0. Check for null before you read .val (NullPointerException).",
        "cpp": "A missing child counts as 0. Check the pointer before you read ->val (crash)."
      },
      "Assumed the common version (Striver / Coding Ninjas): only +1 steps are allowed and any valid result is accepted. If your version only CHECKS the property, test node == left + right at every non-leaf node."),

    F(234,
      "TREE",
      "Zig Zag or Spiral Traversal",
      "Return the level order of a binary tree, but flip the direction on every level: level 0 goes left to right, level 1 goes right to left, level 2 goes left to right, and so on.",
      "[3, 9, 20, null, null, 15, 7] → [[3], [20, 9], [15, 7]]",
      "Do a normal BFS. Only change where you write the value.",
      "zigzag; spiral; alternate direction on each level",
      "Do a normal level order (#225), then reverse every second list. It is O(n) too, but it needs a second pass over the levels.",
      "Run the same BFS as #225 and keep a flag left_to_right (start with true). For a level of size nodes, make an array of that size. The i-th node you pop goes to index i if the flag is true, or to index size − 1 − i if it is false. Push the children in the same order as always. Flip the flag after the level. No reverse is needed. O(n) time.",
      "O(n)",
      "O(n)  (queue and answer)",
      "Do NOT push the children in a different order on odd levels. Always push left, then right. Only the place where you WRITE the value changes. Flip the flag after each LEVEL, not after each node. Level 0 goes left to right.",
      [
        "level 0 (left to right): 3 → slot 0 → [3]",
        "level 1 (right to left): 9 → slot 1, 20 → slot 0 → [20, 9]",
        "level 2 (left to right): 15 → slot 0, 7 → slot 1 → [15, 7]",
        "result = [[3], [20, 9], [15, 7]] ✓"
      ],
      [
        "if root is null: return []",
        "queue = [root]; left_to_right = true",
        "while queue is not empty:",
        "    size = queue.size(); level = array of size",
        "    for i from 0 to size - 1:",
        "        node = queue.pop_front()",
        "        index = i if left_to_right else size - 1 - i",
        "        level[index] = node.val",
        "        if node.left: queue.push(node.left)    // always left, then right",
        "        if node.right: queue.push(node.right)",
        "    result.add(level)",
        "    left_to_right = not left_to_right          // flip after the level",
        "return result"
      ],
      "T23"),

    F(235,
      "TREE",
      "Boundary Traversal",
      "Print the boundary of a binary tree anti-clockwise, starting at the root: the root, then the left boundary from top to bottom, then the leaves from left to right, then the right boundary from bottom to top. No node is printed twice.",
      "[20, 8, 22, 4, 12, null, 25, null, null, 10, 14] → [20, 8, 4, 10, 14, 25, 22]",
      "Three parts: left edge, leaves, right edge",
      "boundary; anti-clockwise; outer edge of the tree",
      "For every node, find its path from the root and test whether the node is on the left edge, on the right edge or a leaf. Then print the groups in order. The path test costs O(h) per node: O(n · h).",
      "Split the work into three simple walks. 1) Left boundary: start at root.left. Add the node if it is not a leaf. Go to the left child, or to the right child if there is no left child. Stop at null. 2) Leaves: one DFS that adds every leaf from left to right. 3) Right boundary: start at root.right and do the same walk but prefer the right child. Collect the nodes and add them in REVERSE. Answer = root, left boundary, leaves, reversed right boundary. O(n) time.",
      "O(n)",
      "O(h)  (the DFS for leaves; the answer itself is O(n))",
      "Leave the leaves out of the two boundary walks, because the leaf step adds them; otherwise they appear twice. Add the right boundary in REVERSE. Start the walks at root.left and root.right, not at the root. If the root has no left child, the left boundary is empty. If the root is a leaf, print it once.",
      [
        "tree [20, 8, 22, 4, 12, null, 25, null, null, 10, 14]:",
        "root: [20]",
        "left boundary (leaves skipped): [8]",
        "leaves, left to right: [4, 10, 14, 25]",
        "right boundary, top to bottom: [22] → reversed: [22]",
        "answer = [20, 8, 4, 10, 14, 25, 22] ✓",
        "tree [1, null, 2, null, 3, null, 4] (no left child at the root):",
        "root: [1]",
        "left boundary (leaves skipped): []",
        "leaves, left to right: [4]",
        "right boundary, top to bottom: [2, 3] → reversed: [3, 2]",
        "answer = [1, 4, 3, 2] ✓"
      ],
      [
        "function is_leaf(n): return n.left is null and n.right is null",
        "if root is null: return []",
        "if not is_leaf(root): result.add(root.val)",
        "cur = root.left                          // 1) left boundary",
        "while cur is not null:",
        "    if not is_leaf(cur): result.add(cur.val)",
        "    cur = cur.left if cur.left else cur.right",
        "add_leaves(root)                         // 2) DFS: every leaf, left to right",
        "temp = []; cur = root.right              // 3) right boundary",
        "while cur is not null:",
        "    if not is_leaf(cur): temp.add(cur.val)",
        "    cur = cur.right if cur.right else cur.left",
        "result.add(reverse(temp))                // bottom to top",
        "return result"
      ],
      null,
      {
        "python": "A skewed tree is deep. Python stops near 1000 levels, so use a stack for the leaf step on big input."
      },
      "Assumed GeeksforGeeks 'Boundary Traversal': anti-clockwise, root first, no repeats. If the root has no left child, the left boundary is empty."),

    F(236,
      "TREE",
      "Vertical Order Traversal",
      "Return the nodes grouped by column, from the leftmost column to the rightmost. The root is in column 0, a left child is one column to the left, a right child is one column to the right. Inside a column go from top to bottom. If two nodes have the same row and the same column, the smaller value comes first.",
      "[3, 9, 20, null, null, 15, 7] → [[9], [3, 15], [20], [7]]",
      "Give every node a (row, column) pair",
      "vertical order; column; horizontal distance; line from top to bottom",
      "Find the smallest and the largest column. For each column, scan the whole tree, collect its (row, value) pairs and sort them. That is O(n · number of columns), which is O(n²) on a skewed tree.",
      "Do BFS with a queue of (node, row, col). The root is (0, 0). A left child is (row + 1, col − 1) and a right child is (row + 1, col + 1). Save (row, value) in a map: col → list. At the end, go through the columns from the smallest key to the largest, sort each list by (row, value), and output the values. O(n log n) time because of the sorting, O(n) space.",
      "O(n log n)",
      "O(n)",
      "Sort by row first and by value second. Two nodes in the same cell go by value, not by the order BFS met them. Print the columns in key order (a plain hash map has no order). Columns can be negative. Same column idea as #237 and #238.",
      [
        "tree [3, 9, 20, null, null, 15, 7]:",
        "BFS gives (value: row, col) → 3: row 0, col 0 | 9: row 1, col −1 | 20: row 1, col 1 | 15: row 2, col 0 | 7: row 2, col 2",
        "col −1: [(1, 9)] sorted by (row, value) → [9]",
        "col 0: [(0, 3), (2, 15)] sorted by (row, value) → [3, 15]",
        "col 1: [(1, 20)] sorted by (row, value) → [20]",
        "col 2: [(2, 7)] sorted by (row, value) → [7]",
        "answer = [[9], [3, 15], [20], [7]] ✓",
        "tie test, tree [1, 2, 3, 4, 6, 5, 7]: nodes 5 and 6 share row 2, col 0:",
        "col 0: [(0, 1), (2, 5), (2, 6)] sorted by (row, value) → [1, 5, 6]",
        "answer = [[4], [2], [1, 5, 6], [3], [7]] ✓"
      ],
      [
        "queue = [(root, 0, 0)]                   // (node, row, col)",
        "columns = map col -> list of (row, val)",
        "while queue is not empty:",
        "    (node, row, col) = queue.pop_front()",
        "    columns[col].add((row, node.val))",
        "    if node.left: queue.push((node.left, row + 1, col - 1))",
        "    if node.right: queue.push((node.right, row + 1, col + 1))",
        "for col from the smallest key to the largest:",
        "    sort columns[col] by (row, val)",
        "    result.add(the vals of columns[col])",
        "return result"
      ],
      "T26",
      {
        "java": "TreeMap<Integer, List<int[]>> keeps the columns sorted. Sort each list by row, then by value.",
        "cpp": "map<int, vector<pair<int,int>>> keeps the columns sorted. sort() on pairs orders by row, then by value."
      },
      "Assumed LeetCode 987: same row and same column → smaller value first. Some sites keep the BFS order (left to right) instead."),

    F(237,
      "TREE",
      "Top View of BT",
      "Return the top view of a binary tree: the nodes you can see when you look from above, from the leftmost column to the rightmost column. The root is in column 0.",
      "[1, 2, 3, 4, 5, 6, 7] → [4, 2, 1, 3, 7]",
      "Keep only the FIRST node you meet in each column",
      "top view; seen from above; one node per column",
      "DFS the whole tree and remember, for every column, the node with the smallest depth. It works, but you must store the depth and decide ties by hand. O(n) time (plus sorting the columns).",
      "Use BFS with columns: a queue of (node, col), root col = 0, left col − 1, right col + 1. BFS meets the nodes row by row from the top, so the first node that reaches a column is the top one. Save a node only if its column is still empty. At the end, print from the smallest column to the largest. O(n) time (plus sorting the columns).",
      "O(n)  (O(n log n) with a sorted map)",
      "O(n)",
      "Use BFS. A plain DFS can reach a deep node of a column before the shallow one. Save only if the column is NEW; if you overwrite, you get the bottom view (#238). Print the columns from left to right.",
      [
        "1: col 0 is new → take",
        "2: col −1 is new → take",
        "3: col 1 is new → take",
        "4: col −2 is new → take",
        "5: col 0 already has 1 → skip",
        "6: col 0 already has 1 → skip",
        "7: col 2 is new → take",
        "columns −2 to 2 → [4, 2, 1, 3, 7] ✓"
      ],
      [
        "seen = map col -> val",
        "queue = [(root, 0)]",
        "while queue is not empty:",
        "    (node, col) = queue.pop_front()",
        "    if col not in seen: seen[col] = node.val      // the first one is the topmost",
        "    if node.left: queue.push((node.left, col - 1))",
        "    if node.right: queue.push((node.right, col + 1))",
        "return seen[col] for col from the smallest to the largest"
      ],
      "T26",
      {
        "java": "Use TreeMap, or track the min and max column. HashMap has no order.",
        "cpp": "map<int,int> is ordered by key. unordered_map is not."
      },
      "Assumed: if two nodes share the same row and column, the first one in level order (the left one) is shown."),

    F(238,
      "TREE",
      "Bottom view of BT",
      "Return the bottom view of a binary tree: the nodes you can see when you look from below, from the leftmost column to the rightmost column. The root is in column 0.",
      "[1, 2, 3, 4, 5, 6, 7] → [4, 2, 6, 3, 7]",
      "Overwrite: keep the LAST node you meet in each column",
      "bottom view; seen from below; one node per column",
      "DFS the whole tree and remember, for every column, the node with the largest depth. You must store the depth and decide ties by hand. O(n) time (plus sorting the columns).",
      "Use the same BFS with columns as #237. BFS meets the rows from top to bottom, so the last node that reaches a column is the lowest one. Overwrite the value of the column every time you visit a node. At the end, print from the smallest column to the largest. O(n) time (plus sorting the columns).",
      "O(n)  (O(n log n) with a sorted map)",
      "O(n)",
      "Overwrite on every visit. This is the opposite of the top view (#237). Use BFS, not a plain DFS, so that 'last' means 'lowest'. If two nodes share the same row and column, the later one in level order (the right one) wins.",
      [
        "1: col 0: empty → 1",
        "2: col −1: empty → 2",
        "3: col 1: empty → 3",
        "4: col −2: empty → 4",
        "5: col 0: 1 → 5",
        "6: col 0: 5 → 6",
        "7: col 2: empty → 7",
        "columns −2 to 2 → [4, 2, 6, 3, 7] ✓"
      ],
      [
        "seen = map col -> val",
        "queue = [(root, 0)]",
        "while queue is not empty:",
        "    (node, col) = queue.pop_front()",
        "    seen[col] = node.val                          // always overwrite: the last is the lowest",
        "    if node.left: queue.push((node.left, col - 1))",
        "    if node.right: queue.push((node.right, col + 1))",
        "return seen[col] for col from the smallest to the largest"
      ],
      "T26",
      {},
      "Assumed GeeksforGeeks: for the same row and column, the later node in level order is shown."),

    F(239,
      "TREE",
      "Right/Left View of BT",
      "Return the right-side view of a binary tree: the nodes you see when you stand on the right side, from top to bottom. The left view is the same with left and right swapped.",
      "[1, 2, 3, 4] → right view [1, 3, 4];   left view [1, 2, 4]",
      "The first node you meet at each new depth",
      "right side view; left side view; visible from one side",
      "Do a full level order (#225). Keep the last value of each level for the right view (the first value for the left view). O(n) time, but it stores every level.",
      "DFS with a depth. Go to the RIGHT child first, then the left. The first node you meet at a new depth is the rightmost node of that level, so add it. A depth is new when depth == the length of the answer list. For the left view, go left first. O(n) time, O(h) space (plus the answer). The BFS way is to take the last node of each level (template T23).",
      "O(n)",
      "O(h)  (recursion, plus the answer)",
      "Visit the side you want FIRST (right first for the right view). Compare depth with the length of the answer to see a new depth. The right view can show a node of the LEFT subtree when the right side is shorter, so do not only walk down the right children.",
      [
        "right view of [1, 2, 3, 4], right child first:",
        "node 1 at depth 0: new depth → take",
        "node 3 at depth 1: new depth → take",
        "node 2 at depth 1: depth 1 already has 3 → skip",
        "node 4 at depth 2: new depth → take",
        "right view = [1, 3, 4] (node 4 is in the left subtree);  left view = [1, 2, 4] ✓"
      ],
      [
        "result = []",
        "function go(node, depth):",
        "    if node is null: return",
        "    if depth == result.size(): result.add(node.val)   // first node at this depth",
        "    go(node.right, depth + 1)                         // right view: right side first",
        "    go(node.left, depth + 1)                          // left view: swap these two lines",
        "go(root, 0)",
        "return result"
      ],
      "T23"),

    Mi(240,
      "TREE",
      "Print root to leaf path in BT",
      "Return every path from the root to a leaf. Each path is a list of values. List the paths from left to right.",
      "[1, 2, 3, 4] → [[1, 2, 4], [1, 3]]",
      "DFS with a path list. When you enter a node, append it. If the node is a leaf (no left and no right child), save a COPY of the path. Then go to both children. When you leave the node, remove it from the path (backtrack), so the path is right for the next branch. O(n · h) time, because each saved path is copied. The same walk finds the path to one node (see #241).",
      "Save a COPY of the path. The same list changes later, and a saved reference ends up empty. Remove the node after BOTH children are done. A leaf has NO children: a node with one child is not a leaf, so do not save it. An empty tree gives no paths.",
      [
        "tree [1, 2, 3, 4]:",
        "add 1: path = [1]",
        "add 2: path = [1, 2]",
        "add 4: path = [1, 2, 4] → leaf, save a COPY",
        "back from 4: path = [1, 2]",
        "back from 2: path = [1]",
        "add 3: path = [1, 3] → leaf, save a COPY",
        "back from 3: path = [1]",
        "paths = [[1, 2, 4], [1, 3]] ✓"
      ],
      [
        "result = []; path = []",
        "function go(node):",
        "    if node is null: return",
        "    path.add(node.val)",
        "    if node.left is null and node.right is null:",
        "        result.add(copy of path)         // a copy, not the same list",
        "    go(node.left); go(node.right)",
        "    path.remove_last()                   // backtrack",
        "go(root)",
        "return result"
      ],
      null,
      {
        "python": "Write result.append(path[:]) (a copy). result.append(path) stores the same list, which is emptied later.",
        "java": "Write result.add(new ArrayList<>(path)). result.add(path) stores the same list, which is changed later."
      },
      "Assumed: print ALL root-to-leaf paths (GeeksforGeeks / LeetCode 257). Not the 'path from the root to one given node' version."),

    F(241,
      "TREE",
      "LCA in BT",
      "Given the root of a binary tree and two nodes p and q, find their lowest common ancestor: the lowest node that has both p and q in its subtree. A node counts as a descendant of itself.",
      "[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p = 5, q = 1 → 3;   p = 5, q = 4 → 5",
      "Return the node when you find p or q",
      "lowest common ancestor; the first node above both",
      "Find the path from the root to p and the path from the root to q (the walk of #240). The LCA is the last node the two paths share. O(n) time, but it needs two walks and two stored paths: O(n) space.",
      "Use one recursion. lca(node): if node is null, or node is p or q, return node (stop, do not look deeper). Otherwise ask the left child and the right child. If BOTH answers are not null, then p and q are on different sides, so this node is the LCA. If only one answer is not null, return it. If both are null, return null. O(n) time, O(h) space.",
      "O(n)",
      "O(h)  (recursion)",
      "Stop at p or q at once: if q is below p, then p is already the answer. Look at BOTH sides before you decide; when only one side answers, pass that answer up unchanged. This needs p and q to be in the tree. Compare nodes by reference (or by a unique value).",
      [
        "p = 5, q = 1 in [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]:",
        "node 5 is p → return 5 at once",
        "node 1 is q → return 1 at once",
        "node 3: left = 5, right = 1 → return 3",
        "answer = 3 ✓",
        "p = 5, q = 4: node 5 is p, so lca(5) returns 5 at once and never looks at q below it",
        "right side of the root (node 1) returns null: no p and no q there",
        "root 3: left = 5, right = null → return 5 ✓"
      ],
      [
        "function lca(node, p, q):",
        "    if node is null or node == p or node == q: return node",
        "    L = lca(node.left, p, q)",
        "    R = lca(node.right, p, q)",
        "    if L is not null and R is not null: return node   // p and q on different sides",
        "    return L if L is not null else R"
      ],
      null,
      {},
      "Assumed LeetCode 236: p and q both exist in the tree and the values are unique. If one may be missing, count how many of them you found."),

    F(242,
      "TREE",
      "Maximum Width of BT",
      "The width of a level is the distance between its leftmost and its rightmost non-null node, counting the null gaps between them as if the tree were complete. Return the largest width over all levels.",
      "[1, 3, 2, 5, 3, null, 9] → 4;   [1, 3, 2, 5] → 2",
      "Number the nodes like a heap: left = 2i, right = 2i + 1",
      "width of a level; the gaps count; position as in a complete tree",
      "Build every level with null placeholders, as if the tree were complete, and count from the first non-null node to the last one. A tree with 60 nodes can have a level of width 2^30, so time and memory blow up.",
      "Do BFS and give every node an index: root = 0, left child = 2i, right child = 2i + 1 (the positions in a complete tree). For a level, width = last index − first index + 1. Keep the largest. To stop the indexes from growing without limit, subtract the first index of the level from every index of that level before you make the children. O(n) time, O(n) space.",
      "O(n)",
      "O(n)  (queue)",
      "Indexes double at every level. A chain that is 70 levels deep reaches 2^69, which is too big for 64 bits. Subtract the first index of the level (normalise) and the numbers stay small. Width = last − first + 1: do not forget the + 1. Do not skip null gaps: they count.",
      [
        "tree [1, 3, 2, 5, 3, null, 9]:",
        "level 0: indexes [0] → width 0 − 0 + 1 = 1",
        "level 1: indexes [0, 1] → width 1 − 0 + 1 = 2",
        "level 2: indexes [0, 1, 3] → width 3 − 0 + 1 = 4",
        "answer = 4 ✓",
        "chain of 70 nodes, no normalising: biggest index = 590295810358705651711, above the 64-bit limit 9223372036854775807",
        "chain of 70 nodes, with normalising: biggest index = 1, width = 1 ✓"
      ],
      [
        "if root is null: return 0",
        "best = 0; queue = [(root, 0)]",
        "while queue is not empty:",
        "    size = queue.size(); first = queue.front().index",
        "    best = max(best, queue.back().index - first + 1)",
        "    for i from 0 to size - 1:",
        "        (node, index) = queue.pop_front()",
        "        index = index - first                 // keep the numbers small",
        "        if node.left: queue.push((node.left, 2 * index))",
        "        if node.right: queue.push((node.right, 2 * index + 1))",
        "return best"
      ],
      "T23",
      {
        "java": "Use long for the index and subtract the first index of the level, or it overflows.",
        "cpp": "Use unsigned long long for the index and subtract the first index of the level, or it overflows."
      },
      "Assumed LeetCode 662: the null gaps between the two end nodes count in the width."),

    F(243,
      "TREE",
      "Print all nodes at a distance of K in BT",
      "Given the root of a binary tree, a target node and an integer k, return the values of all nodes that are exactly k edges away from the target. The nodes may be below the target or above it. Any order is fine.",
      "[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], target = 5, k = 2 → [7, 4, 1]",
      "Give every node a link to its parent",
      "distance k from a node; up and down; any direction",
      "For every node, find the path between that node and the target (go up from both until they meet) and keep the node if the path has k edges. Every node costs O(h): O(n · h).",
      "A tree node knows only its children, so first build a parent map (one BFS or DFS from the root). Now each node has three neighbours: left, right and parent, like a node in a graph. Start a BFS at the target with a seen set. After exactly k rounds, the nodes in the current level are the nodes at distance k. O(n) time, O(n) space.",
      "O(n)",
      "O(n)  (parent map and seen set)",
      "Keep a seen set. Without it, from a child you walk back to the parent and then to the child again, forever. Stop after exactly k rounds, not k + 1. k = 0 returns the target alone. If the level becomes empty before k rounds, the answer is empty.",
      [
        "tree [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], target 5, k = 2:",
        "distance 0: [5]",
        "distance 1: [6, 2, 3] (3 is the PARENT of 5)",
        "distance 2: [7, 4, 1] (1 is reached through the parent 3)",
        "k = 2 → answer [7, 4, 1] ✓"
      ],
      [
        "parent = map node -> parent                 // one pass from the root",
        "level = [target]; seen = {target}; dist = 0",
        "while level is not empty and dist < k:",
        "    next_level = []",
        "    for node in level:",
        "        for nb in [node.left, node.right, parent[node]]:",
        "            if nb is not null and nb not in seen:",
        "                seen.add(nb); next_level.add(nb)",
        "    level = next_level; dist++",
        "return the values of level if dist == k else []"
      ],
      "T27"),

    F(244,
      "TREE",
      "Minimum time taken to burn the BT from a given Node",
      "A fire starts at one node of a binary tree. Every minute the fire spreads from a burning node to its left child, its right child and its parent. Return the number of minutes until the whole tree is burning.",
      "[1, 5, 3, null, 4, 10, 6, 9, 2], start = 3 → 4;   [1], start = 1 → 0",
      "It is the farthest distance from the start node",
      "burn; infect; spread to all neighbours each minute; time to cover the whole tree",
      "Simulate it. Keep a set of burning nodes. Each minute, scan the whole tree and add every node that touches a burning node. Stop when all nodes burn. Each minute costs O(n) and there can be n minutes: O(n²).",
      "The time is the largest distance from the start node to any node. Build a parent map, then do a level BFS from the start with a seen set (as in #243). Each round of BFS is one minute. The answer is the number of rounds that find new nodes: (number of levels) − 1. O(n) time, O(n) space.",
      "O(n)",
      "O(n)  (parent map and seen set)",
      "The start burns at minute 0, so do not count the last empty round: answer = levels − 1. Keep the seen set, or the fire goes back to the parent forever. A tree with one node gives 0.",
      [
        "tree [1, 5, 3, null, 4, 10, 6, 9, 2], start = 3:",
        "minute 0: newly burning [3]",
        "minute 1: newly burning [10, 6, 1]",
        "minute 2: newly burning [5]",
        "minute 3: newly burning [4]",
        "minute 4: newly burning [9, 2]",
        "last minute with new nodes = 4 ✓"
      ],
      [
        "parent = map node -> parent                 // one pass from the root",
        "level = [start]; seen = {start}; minutes = -1",
        "while level is not empty:",
        "    minutes++                               // this level burns now",
        "    next_level = []",
        "    for node in level:",
        "        for nb in [node.left, node.right, parent[node]]:",
        "            if nb is not null and nb not in seen:",
        "                seen.add(nb); next_level.add(nb)",
        "    level = next_level",
        "return minutes"
      ],
      "T27",
      {},
      "Assumed LeetCode 2385: the start node burns at minute 0 and each step takes 1 minute. If your judge counts the start as minute 1, add 1."),

    F(245,
      "TREE",
      "Count total nodes in a complete BT",
      "A complete binary tree has all levels full except maybe the last one, and the last level is filled from the left. Count its nodes in less than O(n) time.",
      "[1, 2, 3, 4, 5, 6] → 6;   [1, 2, 3] → 3",
      "If the left and right heights are equal, the tree is full",
      "complete binary tree; count the nodes; faster than O(n)",
      "Visit every node with any traversal and count them: O(n).",
      "Walk down the leftmost path to get the left height, and down the rightmost path to get the right height. If they are equal, the tree is perfect and has 2^h − 1 nodes: answer at once. If not, answer = 1 + count(left) + count(right). In a complete tree, at every node at least one of the two subtrees is perfect, so one of the two calls ends at once. Only one path goes down: about log n calls, each walks about log n nodes: O(log² n).",
      "O(log² n)",
      "O(log n)  (recursion)",
      "This works ONLY for a complete tree. Heights count nodes, so a perfect tree with h levels has 2^h − 1 nodes: use 1 << h, not a float power. Get the left height by walking the LEFT edge and the right height by walking the RIGHT edge. If you compute them with a full recursion, it is O(n) again.",
      [
        "tree [1, 2, 3, 4, 5, 6]:",
        "node 1: left height 3 ≠ right height 2 → 1 + count(left) + count(right)",
        "node 2: left height 2 = right height 2 → perfect: 2^2 − 1 = 3",
        "node 3: left height 2 ≠ right height 1 → 1 + count(left) + count(right)",
        "node 6: left height 1 = right height 1 → perfect: 2^1 − 1 = 1",
        "total = 6 ✓",
        "n = 100000: the height walks took 540 steps; a full count visits 100000 nodes ✓"
      ],
      [
        "function count(node):",
        "    if node is null: return 0",
        "    lh = 0; x = node",
        "    while x is not null: lh++; x = x.left      // left edge",
        "    rh = 0; x = node",
        "    while x is not null: rh++; x = x.right     // right edge",
        "    if lh == rh: return (1 << lh) - 1          // perfect tree: 2^h - 1",
        "    return 1 + count(node.left) + count(node.right)"
      ],
      null,
      {
        "java": "Use (1 << h) - 1. Math.pow(2, h) returns a double.",
        "cpp": "Use (1 << h) - 1. pow(2, h) returns a double."
      }),

    F(246,
      "TREE",
      "Flatten Binary Tree to Linked List",
      "Change a binary tree in place into a 'linked list' that uses the right pointers only. The nodes must be in preorder order, and every left pointer must be null.",
      "[1, 2, 5, 3, 4, null, 6] → 1 → 2 → 3 → 4 → 5 → 6",
      "Hang the right subtree under the last node of the left subtree",
      "flatten in place; preorder order; O(1) extra space",
      "Do a preorder (#223) and keep all the nodes in a list. Then set each node's right to the next node and its left to null. O(n) time, O(n) space.",
      "Walk along the right chain with a pointer cur. If cur has a left child: find p, the last node (the rightmost) of the left subtree. Set p.right = cur.right, so the old right subtree follows the left subtree, as preorder wants. Then set cur.right = cur.left and cur.left = null. Move to cur.right. This is the Morris idea (#252): reuse empty pointers instead of a stack. O(n) time, O(1) space. Another way: visit right, then left, then the node, and set node.right = prev: O(h) space.",
      "O(n)",
      "O(1)",
      "Link the OLD right subtree to p BEFORE you overwrite cur.right, or you lose it. Set cur.left = null; a left pointer left behind breaks the list. If cur has no left child, just move to the right. The old left subtree must come BEFORE the old right subtree, because preorder is node, left, right.",
      [
        "tree [1, 2, 5, 3, 4, null, 6]:",
        "node 1: last node of its left subtree (2) is 4; hang the old right (5) under 4; move the left subtree to the right",
        "node 2: last node of its left subtree (3) is 3; hang the old right (4) under 3; move the left subtree to the right",
        "list = 1 → 2 → 3 → 4 → 5 → 6 ✓"
      ],
      [
        "cur = root",
        "while cur is not null:",
        "    if cur.left is not null:",
        "        p = cur.left",
        "        while p.right is not null: p = p.right   // last node of the left subtree",
        "        p.right = cur.right                      // the old right subtree follows it",
        "        cur.right = cur.left                     // the left subtree moves to the right",
        "        cur.left = null",
        "    cur = cur.right"
      ])

  ]);
})();
