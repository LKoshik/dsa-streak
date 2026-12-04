// DSA Streak flashcards, BLOCK 7: Linked List medium / hard + DLL medium. 22 cards (#127 to #148). Ids = sheet numbers.
//   Singly #127 to #145 (except #146 to #148 doubly): #142 Merge two Sorted Lists, #131 Reverse a LL (loop + recursive on one card).
// Same deck format as blocks 1 to 6. Pure data, no UI. Card id = sheet problem number.
// NEW templates: T9 (slow and fast pointers), T10 (dummy node), T11 (reverse a linked list).
// LOAD ORDER: after block1.js, because this file adds #148 and a variant to template T6.
// Conventions: "k" and "N" count from 1. A node has data, next (prev for doubly, bottom for #143, random for #145).
// Every algorithm here was run against a brute force on thousands of random lists; all traces come from those runs.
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

  addMembers("T6", 148);
  addVariant("T6", {
    label: "Sorted doubly linked list (like #148)",
    pseudo: [
      "left = head;  right = tail                    // walk once to find the tail",
      "while left != right and right.next != left:   // stop when they meet or cross",
      "    s = left.data + right.data",
      "    if s == target: save the pair;  left = left.next;  right = right.prev",
      "    else if s < target: left = left.next       // too small: need a bigger left",
      "    else:               right = right.prev     // too big: needs prev, so a DLL (not a singly list)"
    ]
  });

  // ---------- new templates ----------
  window.DSA_DECK.templates.push(...[

    {
      id: "T9",
      name: "Slow and fast pointers",
      block: 7,
      members: [130, 133, 134, 137, 138, 139, 144],
      useWhen: "You need the middle of a list, a loop in a list, or the Nth node from the end, in ONE pass and without knowing the length. Two pointers move at different speeds, or one starts ahead of the other.",
      pseudo: [
        "slow = head;  fast = head",
        "while fast != null and fast.next != null:     // check fast FIRST",
        "    slow = slow.next                         // 1 step",
        "    fast = fast.next.next                    // 2 steps",
        "// no loop: fast reached the end and slow is at the middle (the SECOND middle if the length is even)"
      ],
      variants: [
        {
          label: "Cycle: do the meeting check inside the loop (like #137 to #139)",
          pseudo: [
            "slow = head;  fast = head",
            "while fast != null and fast.next != null:",
            "    slow = slow.next;  fast = fast.next.next",
            "    if slow == fast: // cycle found (compare NODES, not values)",
            "        // length: walk once round the cycle and count",
            "        // start:  slow = head, then move slow and fast ONE step each until they meet"
          ]
        },
        {
          label: "FIRST middle, or a node BEFORE the middle (like #144 and #134)",
          pseudo: [
            "// first middle (to split a list in two):",
            "slow = head;  fast = head.next",
            "while fast != null and fast.next != null: slow = slow.next;  fast = fast.next.next",
            "// slow is the first middle. Cut with slow.next = null.",
            "// node before the middle (to delete it): start fast = head.next.next instead"
          ]
        },
        {
          label: "Gap of N: Nth node from the end (like #130)",
          pseudo: [
            "fast = head",
            "repeat N times: fast = fast.next               // build the gap",
            "if fast == null: // N = length: the target is the head",
            "slow = head",
            "while fast.next != null: slow = slow.next;  fast = fast.next",
            "// slow is the node just BEFORE the Nth from the end"
          ]
        }
      ],
      notes: "Fast moves twice as far, so when fast is at the end, slow is half way. In a cycle fast gains 1 step per round on slow, so it must hit slow.",
      bites: {
        python: "Compare nodes with 'is' (slow is fast), not their data.",
        java: "Check fast != null before you read fast.next. Reading fast.next.next when fast is null throws NullPointerException.",
        cpp: "Check fast != nullptr before fast->next. Reading through a null pointer crashes."
      }
    },

    {
      id: "T10",
      name: "Dummy node (build a list by attaching)",
      block: 7,
      members: [127, 129, 142, 143],
      useWhen: "You build a NEW list by attaching nodes one by one (merge, add digits, group by value), or the head itself can change. A dummy node before the head removes the 'empty list / first node' special case.",
      pseudo: [
        "dummy = new Node(0);  tail = dummy               // dummy's value is never used",
        "for each node (or value) to add:",
        "    tail.next = it;  tail = tail.next",
        "tail.next = null                                  // if you reused old nodes, end the chain",
        "return dummy.next                                 // the real head"
      ],
      variants: [
        {
          label: "Merge two sorted lists (see #142, used in #144 and #143)",
          pseudo: [
            "dummy = new Node(0);  tail = dummy",
            "while a != null and b != null:",
            "    if a.data <= b.data: tail.next = a;  a = a.next      // <= keeps it stable",
            "    else:                tail.next = b;  b = b.next",
            "    tail = tail.next",
            "tail.next = (a != null) ? a : b                          // attach the leftover",
            "return dummy.next"
          ]
        },
        {
          label: "Several chains at once (like #129)",
          pseudo: [
            "zero = Node(0);  one = Node(0);  two = Node(0)           // three dummies",
            "zt = zero;  ot = one;  tt = two                          // three tails",
            "for each node: append it to the chain of its value",
            "// join the chains, skipping an empty one, and end with tt.next = null"
          ]
        }
      ],
      notes: "Without the dummy you need 'if head == null' on the first insert. With it, every insert is the same two lines.",
      bites: {
        python: null,
        java: "The dummy is a normal object: Java cleans it up by itself.",
        cpp: "A dummy made on the stack (Node dummy(0)) needs no delete. If you use new, delete it at the end."
      }
    },

    {
      id: "T11",
      name: "Reverse a linked list",
      block: 7,
      members: [131, 132, 135, 140],
      useWhen: "You must read a list backward, or fix the order of a part of it (palindrome, add from the last digit, reverse in groups). A singly list cannot walk back, so you flip its links.",
      pseudo: [
        "prev = null;  curr = head",
        "while curr != null:",
        "    nxt = curr.next          // 1. save the rest FIRST",
        "    curr.next = prev         // 2. flip the link",
        "    prev = curr              // 3. move prev",
        "    curr = nxt               // 4. move curr",
        "return prev                  // the new head"
      ],
      variants: [
        {
          label: "Recursive (like #131)",
          pseudo: [
            "reverse(head):",
            "    if head == null or head.next == null: return head",
            "    newHead = reverse(head.next)",
            "    head.next.next = head        // the node after head points back to head",
            "    head.next = null",
            "    return newHead"
          ]
        },
        {
          label: "Reverse only a part (like #140)",
          pseudo: [
            "// 1. find the last node of the part (kth)",
            "// 2. save after = kth.next, then cut: kth.next = null",
            "// 3. reverse the part: its old first node becomes its tail",
            "// 4. connect: before.next = kth (new first),  oldFirst.next = after"
          ]
        }
      ],
      notes: "Palindrome (#135): reverse the second half and compare. Add 1 (#132): reverse, add with a carry, reverse back.",
      bites: {
        python: null,
        java: "Recursion on a very long list can overflow the stack: use the loop version.",
        cpp: "Recursion on a very long list can overflow the stack: use the loop version."
      }
    }

  ]);

  // ---------- helpers ----------
  const F = (id, group, name, question, example, hint, signal, brute, better, time, space, trap, lines, pseudo, template, bites, check) => ({
    id, type: "full", block: 7, group, name, question, example, hint, signal, brute, better, time, space, trap,
    steps: { lines, pseudo }, template: template || null, bites: bites || {}, ...(check ? { check } : {})
  });
  const Mi = (id, group, name, question, example, idea, trap, lines, pseudo, template, bites, check) => ({
    id, type: "mini", block: 7, group, name, question, example, idea, trap, template: template || null, bites: bites || {},
    steps: { lines, pseudo }, ...(check ? { check } : {})
  });

  const FREE = {
    java: "Java cleans up an unlinked node by itself (no delete needed).",
    cpp: "After you unlink a node, delete it to free the memory, and never touch it again."
  };

  window.DSA_DECK.cards.push(...[

    // ================= SINGLY LINKED LIST: MEDIUM =================

    F(127, "LL", "Add two numbers in Linked List",
      "Two lists hold the digits of two numbers in REVERSE order (the first node is the ones digit). Return their sum in the same format.",
      "[2, 4, 3] + [5, 6, 4] → [7, 0, 8]   (342 + 465 = 807)",
      "Digit by digit with a carry, dummy node",
      "add two numbers stored in lists, carry",
      "Turn both lists into integers, add them, and turn the sum back into a list. It is short, but it overflows for long lists.",
      "The ones digits come first, so add from the heads, like school addition. Walk both lists at once: sum = carry + digit of A + digit of B (a missing digit counts as 0). Append a new node with sum % 10 to the result, and carry = sum / 10. Keep going while A, B or the carry still exists. The dummy node (T10) removes the first-node special case. O(max(n, m)) time, and the same space for the new list.",
      "O(max(n, m))",
      "O(max(n, m))",
      "Keep looping while carry != 0 too, or 999 + 1 loses the last 1. A missing digit counts as 0. Move a and b forward only if they are not null.",
      [
        "[2, 4, 3] + [5, 6, 4]:",
        "2 + 5 = 7 → node 7, carry 0.   4 + 6 = 10 → node 0, carry 1.   3 + 4 + 1 = 8 → node 8, carry 0.",
        "7 → 0 → 8 ✓",
        "[9, 9, 9] + [1]: 9 + 1 = 10 → 0, carry 1.  9 + 0 + 1 = 10 → 0, carry 1.  9 + 0 + 1 = 10 → 0, carry 1.",
        "Both lists are finished but the carry is 1 → node 1. Result 0 → 0 → 0 → 1 ✓"
      ],
      [
        "dummy = Node(0);  tail = dummy;  carry = 0",
        "while a != null or b != null or carry != 0:",
        "    s = carry",
        "    if a != null: s = s + a.data;  a = a.next",
        "    if b != null: s = s + b.data;  b = b.next",
        "    tail.next = Node(s % 10);  tail = tail.next",
        "    carry = s / 10",
        "return dummy.next"
      ],
      "T10",
      {
        java: "Each digit sum is at most 19, so int is fine. Do not turn the whole list into a number.",
        cpp: "Each digit sum is at most 19, so int is fine. Do not turn the whole list into a number."
      },
      "Assumed digits in REVERSE order (like LeetCode 2). If the sheet gives the digits most significant first, reverse both lists first (#131) and reverse the answer."),

    F(128, "LL", "Segregate odd and even nodes in Linked List",
      "Group all nodes at odd positions first, then all nodes at even positions. Keep the order inside each group. Positions count from 1.",
      "1 → 2 → 3 → 4 → 5 becomes 1 → 3 → 5 → 2 → 4",
      "Two chains, then join them",
      "odd and even positions, in place, keep the order",
      "Copy the values into an array: odd positions first, then even positions. Write them back into the nodes. O(n) time, O(n) space.",
      "Make two chains with two pointers. odd starts at the head, even starts at head.next. Save evenHead (the start of the even chain). Each round: odd.next = even.next, move odd; even.next = odd.next, move even. At the end, odd.next = evenHead to join the chains. Only links change, no new nodes. O(n) time, O(1) space.",
      "O(n)",
      "O(1)",
      "Loop while even != null AND even.next != null. Save evenHead BEFORE the loop: you need it at the end. Join with odd.next = evenHead. An empty or one-node list: return head.",
      [
        "[1, 2, 3, 4, 5]: odd = 1, even = 2, evenHead = 2",
        "Round 1: 1.next = 3, odd = 3.  2.next = 4, even = 4.",
        "Round 2: 3.next = 5, odd = 5.  4.next = null, even = null → stop.",
        "odd.next = evenHead → 5 → 2",
        "1 → 3 → 5 → 2 → 4 ✓"
      ],
      [
        "if head == null or head.next == null: return head",
        "odd = head;  even = head.next;  evenHead = even",
        "while even != null and even.next != null:",
        "    odd.next = even.next;   odd = odd.next",
        "    even.next = odd.next;   even = even.next",
        "odd.next = evenHead",
        "return head"
      ],
      null,
      {},
      "Assumed the version by POSITION (like LeetCode 328: positions 1, 3, 5 then 2, 4). If the sheet means odd and even VALUES, use two dummy chains (T10) and test data % 2."),

    F(129, "LL", "Sort a Linked List of 0's 1's and 2's",
      "The list holds only the values 0, 1 and 2. Sort it in O(n).",
      "1 → 0 → 2 → 1 → 0 becomes 0 → 0 → 1 → 1 → 2",
      "Three dummy chains, then join",
      "only three different values, sort a list in one pass",
      "Merge sort the list (#144). O(n log n). Or count the 0s, 1s and 2s and overwrite the values in a second pass: O(n), but it changes data, not links.",
      "Relink the nodes. Keep three chains with dummy heads: zeros, ones, twos. Walk the list once and append every node to the chain of its value. Then join them: zeros → ones → twos, and make the last next null. One pass, O(n) time, O(1) extra space (only three dummy nodes).",
      "O(n)",
      "O(1)",
      "Join in the right order and handle an EMPTY chain: if there are no 1s, the zeros must connect to the twos. Set the last tail's next to null, or the old links can make a cycle.",
      [
        "[1, 0, 2, 1, 0]: walk once and append each node to its chain",
        "1 → ones.  0 → zeros.  2 → twos.  1 → ones.  0 → zeros.",
        "zeros: 0 → 0.   ones: 1 → 1.   twos: 2",
        "Join: 0 → 0 → 1 → 1 → 2, and the last next = null ✓"
      ],
      [
        "zero = Node(0);  one = Node(0);  two = Node(0)       // dummies",
        "zt = zero;  ot = one;  tt = two",
        "cur = head",
        "while cur != null:",
        "    if cur.data == 0: zt.next = cur;  zt = cur",
        "    else if cur.data == 1: ot.next = cur;  ot = cur",
        "    else: tt.next = cur;  tt = cur",
        "    cur = cur.next",
        "zt.next = (one.next != null) ? one.next : two.next   // skip an empty ones chain",
        "ot.next = two.next",
        "tt.next = null",
        "return zero.next"
      ],
      "T10",
      {}),

    F(130, "LL", "Remove Nth node from the back of the LL",
      "Remove the Nth node from the end of the list (N counts from 1: the last node is N = 1). Return the head.",
      "1 → 2 → 3 → 4 → 5, N = 2 → 1 → 2 → 3 → 5",
      "Two pointers with a gap of N",
      "Nth node from the end, in one pass",
      "Count the length L. Then walk L − N steps and unlink the next node. Two passes. O(n) time, O(1) space.",
      "One pass. Move fast N steps ahead first. Then move slow and fast together until fast is on the last node. The gap stays N, so slow is just BEFORE the node to remove. Set slow.next = slow.next.next. If fast is null after the first N steps, then N = length and the head is the one to remove: return head.next. O(n) time, O(1) space.",
      "O(n)",
      "O(1)",
      "If fast is null after N steps, remove the head (it has no node before it). Stop when fast.next is null (fast on the LAST node), so slow stands one node before the target.",
      [
        "[1, 2, 3, 4, 5], N = 2. Move fast 2 steps: fast = 3. slow = 1.",
        "Move together: slow 2, fast 4.",
        "Move together: slow 3, fast 5. fast.next is null → stop.",
        "slow.next is node 4, the 2nd from the end → slow.next = 5",
        "1 → 2 → 3 → 5 ✓",
        "[1, 2, 3], N = 3: fast is null after 3 steps → remove the head → 2 → 3 ✓"
      ],
      [
        "fast = head",
        "repeat N times: fast = fast.next",
        "if fast == null: return head.next          // the head is the Nth from the end",
        "slow = head",
        "while fast.next != null:",
        "    slow = slow.next;  fast = fast.next",
        "slow.next = slow.next.next",
        "return head"
      ],
      "T9",
      FREE),

    F(131, "LL", "Reverse a LL",
      "Reverse a singly linked list and return the new head.",
      "[1, 2, 3] → 3 → 2 → 1",
      "Three pointers: prev, curr, next",
      "reverse a linked list, or flip the direction of the links",
      "Copy the values into an array, then write them back from the end. O(n) time and O(n) space.",
      "Flip every link to point backward. Keep prev (starts as null) and curr (starts at head). For each node: first save nxt = curr.next (or you lose the rest of the list), then curr.next = prev, then prev = curr, then curr = nxt. When curr is null, prev is the new head. O(n) time, O(1) space. Recursive way (same result, O(n) stack): trust reverse(head.next) to reverse the rest and return the new head. Then head.next is the LAST node of the reversed part, so make it point back: head.next.next = head, and set head.next = null. Base case: empty list or one node → return head.",
      "O(n)",
      "O(1)",
      "Save curr.next BEFORE you change it. Return prev, not curr (curr is null at the end). The old head must end with next = null: that is why prev starts as null. Recursive: do both lines (head.next.next = head, then head.next = null). If you forget the second one you get a loop.",
      [
        "[1, 2, 3]: prev = null, curr = 1",
        "Node 1: nxt = 2. 1.next = null. prev = 1, curr = 2.",
        "Node 2: nxt = 3. 2.next = 1. prev = 2, curr = 3.",
        "Node 3: nxt = null. 3.next = 2. prev = 3, curr = null → stop.",
        "Return prev = node 3: 3 → 2 → 1 ✓",
        "Recursive on the same list: reverse(3) returns node 3. Node 2: 3.next = 2, 2.next = null. Node 1: 2.next = 1, 1.next = null. Returns 3 → 2 → 1 ✓"
      ],
      [
        "prev = null;  curr = head",
        "while curr != null:",
        "    nxt = curr.next          // save the rest first",
        "    curr.next = prev         // flip the link",
        "    prev = curr",
        "    curr = nxt",
        "return prev",
        "// recursive way:",
        "reverse(head):",
        "    if head == null or head.next == null: return head",
        "    newHead = reverse(head.next)",
        "    head.next.next = head        // the node after head now points back",
        "    head.next = null             // head becomes the tail",
        "    return newHead"
      ],
      "T11",
      {
        python: "The recursive way: Python's default recursion limit is about 1000, so a long list needs the loop version.",
        java: "The recursive way can overflow the stack at about 10^5 nodes. Use the loop version for long lists.",
        cpp: "The recursive way can overflow the stack at about 10^5 nodes. Use the loop version for long lists."
      },
      "The sheet has one 'Reverse a LL' entry, so the loop way and the recursive way are both on this card (the two old cards 128 and 129 were merged into it)."),

    F(132, "LL", "Add one to a number represented by LL",
      "A list holds the digits of a number, most significant digit first. Add 1 and return the new list.",
      "1 → 9 → 9 becomes 2 → 0 → 0.   9 → 9 becomes 1 → 0 → 0",
      "Reverse, add with a carry, reverse back",
      "digits in a list, add one, carry",
      "Read the digits into an array, add 1 from the back, and build a new list. O(n) time, O(n) space. (Do not turn the list into one big integer: it overflows.)",
      "Adding starts at the LAST digit, but a singly list only goes forward. So reverse the list (#131), add 1 from the front with a carry, then reverse it back. For each digit: sum = digit + carry, digit = sum % 10, carry = sum / 10. Stop when the carry is 0. If a carry is left after the last digit, add a new node with that carry. O(n) time, O(1) space.",
      "O(n)",
      "O(1)",
      "A carry can be left after the last digit (99 + 1 = 100): add a new node for it. Do not forget to reverse back at the end. Never convert the whole list to an int.",
      [
        "[1, 9, 9]: reverse → 9 → 9 → 1",
        "9 + 1 = 10 → digit 0, carry 1.",
        "9 + 1 = 10 → digit 0, carry 1.",
        "1 + 1 = 2 → digit 2, carry 0 → stop. The list is 0 → 0 → 2.",
        "Reverse back: 2 → 0 → 0 ✓",
        "[9, 9]: reverse → 9 → 9. Both digits become 0, carry 1 is left → new node 1 → 0 → 0 → 1. Reverse back: 1 → 0 → 0 ✓"
      ],
      [
        "head = reverse(head)                    // see T11",
        "curr = head;  carry = 1;  last = null",
        "while curr != null and carry > 0:",
        "    s = curr.data + carry",
        "    curr.data = s % 10;  carry = s / 10",
        "    last = curr;  curr = curr.next",
        "if carry > 0: last.next = Node(carry)   // a carry is left: add a node",
        "return reverse(head)"
      ],
      "T11",
      {
        java: "Do not read the list into an int or long: a list can have thousands of digits.",
        cpp: "Do not read the list into an int or long long: a list can have thousands of digits."
      }),

    Mi(133, "LL", "Find Middle of Linked List",
      "Return the middle node of a singly linked list. If there are two middle nodes, return the second one.",
      "[1, 2, 3, 4, 5] → node 3;   [1, 2, 3, 4, 5, 6] → node 4",
      "Use two pointers. slow moves 1 step and fast moves 2 steps. When fast reaches the end, slow is half way, because fast walked twice as far. O(n) time, O(1) space. (The simple way: count the nodes, then walk n / 2 steps. That needs two passes.)",
      "Loop while fast != null AND fast.next != null, and check fast first, or you read null.next and crash. With two middle nodes this gives the SECOND one. To get the first one, start fast at head.next (see #144).",
      [
        "[1, 2, 3, 4, 5, 6]: slow = 1, fast = 1",
        "Round 1: slow 2, fast 3.   Round 2: slow 3, fast 5.",
        "Round 3: slow 4, fast = null → stop. The middle is node 4 ✓",
        "[1, 2, 3, 4, 5]: slow 2, fast 3.  slow 3, fast 5.  fast.next is null → stop. The middle is node 3 ✓"
      ],
      [
        "slow = head;  fast = head",
        "while fast != null and fast.next != null:",
        "    slow = slow.next",
        "    fast = fast.next.next",
        "return slow"
      ],
      "T9",
      {},
      "Assumed the version that returns the SECOND middle for an even length (like LeetCode 876)."),

    Mi(134, "LL", "Delete the middle node in LL",
      "Delete the middle node (for an even length, the second of the two middle nodes). Return the head.",
      "[1, 2, 3, 4, 5] → 1 → 2 → 4 → 5;   [1, 2, 3, 4] → 1 → 2 → 4",
      "You need the node BEFORE the middle. Start fast two steps ahead (fast = head.next.next), then move slow 1 step and fast 2 steps. When fast cannot go on, slow stands just before the middle. Then slow.next = slow.next.next. O(n) time, O(1) space.",
      "A one-node list becomes empty: return null. Starting fast one step further is what makes slow stop BEFORE the middle. For two nodes, fast is null at once and slow = head, so the second node is deleted.",
      [
        "[1, 2, 3, 4, 5]: slow = 1, fast = 3",
        "slow 2, fast 5. fast.next is null → stop.",
        "slow.next is node 3, the middle → slow.next = node 4",
        "1 → 2 → 4 → 5 ✓",
        "[1, 2, 3, 4]: slow = 1, fast = 3 → slow 2, fast = null → delete node 3 → 1 → 2 → 4 ✓"
      ],
      [
        "if head == null or head.next == null: return null",
        "slow = head;  fast = head.next.next",
        "while fast != null and fast.next != null:",
        "    slow = slow.next;  fast = fast.next.next",
        "slow.next = slow.next.next",
        "return head"
      ],
      "T9",
      FREE,
      "Assumed the middle is the node at index n / 2 counting from 0 (second middle for an even length), like LeetCode 2095."),

    F(135, "LL", "Check if LL is palindrome or not",
      "Tell whether the values of the list read the same from the front and from the back.",
      "1 → 2 → 3 → 2 → 1: true.   1 → 2 → 3 → 1 → 1: false",
      "Find the middle, reverse the second half, compare",
      "palindrome list, with O(1) extra space",
      "Copy the values into an array and compare it with its reverse. O(n) time, O(n) space.",
      "Find the FIRST middle with slow and fast (the loop condition is fast.next and fast.next.next). Reverse the part after it (#131). Compare the first half with the reversed second half, node by node, until the second half ends. If all are equal, it is a palindrome. Then reverse the second half back to repair the list. O(n) time, O(1) space.",
      "O(n)",
      "O(1)",
      "For an odd length the middle node is not compared: the loop stops when the second half ends. Use the FIRST middle so the second half starts at slow.next. A list with 0 or 1 nodes is a palindrome. Repair the list if the caller still needs it.",
      [
        "[1, 2, 3, 2, 1]: slow stops on node 3 (the middle). The part after it is 2 → 1.",
        "Reverse that part: 1 → 2.",
        "Compare from the head: 1 = 1, 2 = 2 → the second half is finished and all matched → true ✓",
        "[1, 2, 3, 1, 1]: slow = node 3, the reversed second half is 1 → 1.",
        "Compare: 1 = 1 ok, then 2 ≠ 1 → false ✓"
      ],
      [
        "if head == null or head.next == null: return true",
        "slow = head;  fast = head",
        "while fast.next != null and fast.next.next != null:   // slow = FIRST middle",
        "    slow = slow.next;  fast = fast.next.next",
        "second = reverse(slow.next)                           // see T11",
        "a = head;  b = second;  ok = true",
        "while b != null:",
        "    if a.data != b.data: ok = false;  break",
        "    a = a.next;  b = b.next",
        "slow.next = reverse(second)                           // repair the list",
        "return ok"
      ],
      "T11",
      {
        java: "Compare data with == for int. If the data is an Integer object, use .equals.",
        cpp: "Compare a->data with b->data, not the node pointers."
      }),

    F(136, "LL", "Find the intersection point of Y LL",
      "Two lists can join into one shared tail (a Y shape). Return the first shared node, or null if they never meet.",
      "A: 3 → 1 → 8 → 4 → 5.  B: 9 → 6 → 2 → 8 → 4 → 5.  (8 → 4 → 5 is shared) → node 8",
      "When a pointer ends, switch to the other list",
      "the point where two lists meet",
      "Put all nodes of A in a hash set. Walk B: the first node found in the set is the answer. O(n + m) time, O(n) space. (Or: count both lengths, move the longer list's pointer ahead by the difference, then walk together.)",
      "Use two pointers: p on A and q on B. Move both one step at a time. When a pointer reaches the end (null), move it to the START of the OTHER list. Then both pointers walk the same total distance, so they stand on the same node at the same time: the intersection. If there is none, both become null together and the loop ends. O(n + m) time, O(1) space.",
      "O(n + m)",
      "O(1)",
      "Compare NODES, not values (different nodes can hold equal values). Going to null counts as one step: that is what makes both pointers hit null together when there is no intersection. Return null at once if one list is empty.",
      [
        "A = 3, 1, 8, 4, 5 (5 nodes).  B = 9, 6, 2, 8, 4, 5 (6 nodes).  Shared: 8, 4, 5.",
        "Pairs (p, q) after each step: (3, 9) (1, 6) (8, 2) (4, 8) (5, 4)",
        "Next (null, 5): p went past the end of A, q is on B's last node.",
        "Next (9, null): p jumped to the start of B, q went past the end of B.",
        "Next (6, 3) (2, 1): q jumped to the start of A.",
        "Next (8, 8): the same node → return 8 ✓  (both walked the same total distance, so they line up)"
      ],
      [
        "if a == null or b == null: return null",
        "p = a;  q = b",
        "while p != q:",
        "    p = (p == null) ? b : p.next        // at the end, go to the other list",
        "    q = (q == null) ? a : q.next",
        "return p                                // the shared node, or null"
      ],
      null,
      {
        python: "Use p is not q when you compare nodes.",
        java: "p != q compares references: correct. Do not compare the data.",
        cpp: "p != q compares addresses: correct. Do not compare ->data."
      },
      "Assumed 'intersection' means the same NODE (same memory), not just equal values."),

    F(137, "LL", "Detect a loop in LL",
      "A singly linked list may have a cycle: the last node points back to an earlier node. Tell whether the list has a cycle.",
      "1 → 2 → 3 → 4 → 5 → back to 3: true.   1 → 2 → 3 → null: false",
      "Tortoise and hare (Floyd)",
      "a cycle or loop in a linked list, with O(1) extra space",
      "Put every visited node in a hash set. If you see a node twice, there is a cycle. O(n) time, O(n) space.",
      "slow moves 1 step, fast moves 2 steps. With no cycle, fast reaches null. With a cycle, both go round and round, and fast gains 1 step on slow every round, so it must land on slow. If slow == fast, there is a cycle. O(n) time, O(1) space.",
      "O(n)",
      "O(1)",
      "Compare the NODES, not the values (values can repeat). Check fast and fast.next for null before you move. Test slow == fast AFTER moving (at the start both are on the head).",
      [
        "1 → 2 → 3 → 4 → 5 → (back to 3). slow = 1, fast = 1.",
        "Step 1: slow 2, fast 3.   Step 2: slow 3, fast 5.",
        "Step 3: slow 4, fast 4 (5 → 3 → 4). They are the same node → true ✓",
        "1 → 2 → 3 → null: fast reaches null → false ✓"
      ],
      [
        "slow = head;  fast = head",
        "while fast != null and fast.next != null:",
        "    slow = slow.next",
        "    fast = fast.next.next",
        "    if slow == fast: return true          // same node",
        "return false"
      ],
      "T9",
      {
        python: "Write slow is fast. It compares the node objects, not their data.",
        java: "slow == fast compares references: correct. Do not compare the data.",
        cpp: "slow == fast compares addresses: correct. Do not compare ->data."
      }),

    F(138, "LL", "Find the starting point in LL",
      "The list has a cycle. Return the node where the cycle starts. If there is no cycle, return null.",
      "1 → 2 → 3 → 4 → 5 → back to 3: node 3",
      "Floyd, then restart one pointer from the head",
      "where the cycle begins",
      "Put every visited node in a hash set. The first node you see twice is the start. O(n) time, O(n) space.",
      "Run slow and fast until they meet (#137). Then put slow back on the head and move BOTH pointers one step at a time. They meet at the cycle start. Why: let a = steps from the head to the cycle start, and x = steps from the cycle start to the meeting point. Slow walked a + x, fast walked twice that, so a + x is a whole number of rounds. Walking a more steps from the meeting point ends at the cycle start. The pointer from the head also needs a steps. O(n) time, O(1) space.",
      "O(n)",
      "O(1)",
      "In the second walk BOTH pointers move one step (fast is no longer fast). Return the node where they meet again. No meeting in the first walk → return null.",
      [
        "1 → 2 → 3 → 4 → 5 → (back to 3).  Walk 1: they meet at node 4 (see #137).",
        "Walk 2: slow = head (node 1), fast stays on node 4.",
        "Move both one step: slow 2, fast 5.",
        "Move both one step: slow 3, fast 3 (5 → 3). Same node → the cycle starts at node 3 ✓",
        "Check: a = 2, x = 1, cycle length = 3, and a + x = 3 is one whole round"
      ],
      [
        "slow = head;  fast = head",
        "while fast != null and fast.next != null:",
        "    slow = slow.next;  fast = fast.next.next",
        "    if slow == fast:                      // walk 1: they met inside the cycle",
        "        slow = head",
        "        while slow != fast:               // walk 2: one step each",
        "            slow = slow.next;  fast = fast.next",
        "        return slow                       // the cycle start",
        "return null"
      ],
      "T9",
      {
        python: "Compare nodes with is / is not, not their data."
      }),

    Mi(139, "LL", "Length of loop in LL",
      "Return the number of nodes inside the cycle of the list (0 if there is no cycle).",
      "1 → 2 → 3 → 4 → 5 → back to 3 → 3  (the cycle is 3, 4, 5)",
      "Find a meeting node with slow and fast (#137). Keep that node fixed, and walk a temp pointer round the cycle, counting steps, until it is back at the meeting node. O(n) time, O(1) space. (Hash map way: store the step number of every node, then the length is the difference between the two visits.)",
      "No cycle → return 0. Start the count at 1 (the meeting node itself counts). Compare nodes, not values.",
      [
        "1 → 2 → 3 → 4 → 5 → (back to 3). slow and fast meet at node 4.",
        "count = 1, temp = node 5 (the next of 4)",
        "temp = 5, not node 4 → count 2, temp = node 3",
        "temp = 3, not node 4 → count 3, temp = node 4",
        "temp is the meeting node → stop. Length 3 ✓"
      ],
      [
        "slow = head;  fast = head",
        "while fast != null and fast.next != null:",
        "    slow = slow.next;  fast = fast.next.next",
        "    if slow == fast:",
        "        count = 1;  temp = slow.next",
        "        while temp != slow: count++;  temp = temp.next",
        "        return count",
        "return 0"
      ],
      "T9"),

    F(140, "LL", "Reverse LL in group of given size K",
      "Reverse the nodes of the list in groups of k. If the last group has fewer than k nodes, leave it as it is. Return the head.",
      "1 → 2 → 3 → 4 → 5, k = 2 → 2 → 1 → 4 → 3 → 5.   k = 3 → 3 → 2 → 1 → 4 → 5",
      "Find the kth node, cut, reverse, reconnect",
      "reverse nodes in groups of k",
      "Copy the values into an array, reverse each full block of k, and write the values back. O(n) time, O(n) space.",
      "Go group by group. For each group, find its kth node. If there is none, it is the short last group: connect it and stop. Otherwise save the start of the next group, cut the group off (kth.next = null), and reverse it with #131. Connect the previous group's tail to kth (the new first node). The old first node of the group is now its tail: it is the next 'previous tail'. O(n) time, O(1) space.",
      "O(n)",
      "O(1)",
      "Check for the kth node BEFORE you reverse: a short last group must stay as it is. Save the next group's start BEFORE you cut. The first group's kth node becomes the new head. The old first node of a group is its new tail, so link the next group to it.",
      [
        "[1, 2, 3, 4, 5], k = 2",
        "Group 1: temp = 1, kth = 2, next group starts at 3. Cut, reverse → 2 → 1. First group → head = 2. prevLast = node 1.",
        "Group 2: temp = 3, kth = 4, next group starts at 5. Reverse → 4 → 3. prevLast.next = 4 (1 → 4). prevLast = node 3.",
        "Group 3: temp = 5, there is no 2nd node → stop. prevLast.next = 5 (3 → 5).",
        "2 → 1 → 4 → 3 → 5 ✓.   With k = 3: first group becomes 3 → 2 → 1, then temp = 4 has no 3rd node → stays: 3 → 2 → 1 → 4 → 5 ✓"
      ],
      [
        "prevLast = null;  temp = head;  newHead = head",
        "while temp != null:",
        "    kth = temp;  move kth forward k - 1 times (stop if it becomes null)",
        "    if kth == null:                       // short last group",
        "        if prevLast != null: prevLast.next = temp",
        "        break",
        "    nextGroup = kth.next;  kth.next = null    // cut the group off",
        "    reverse(temp)                         // temp is now the tail of the group",
        "    if prevLast == null: newHead = kth",
        "    else:                prevLast.next = kth",
        "    prevLast = temp",
        "    temp = nextGroup",
        "return newHead"
      ],
      "T11",
      {}),

    F(141, "LL", "Rotate a LL",
      "Rotate the list to the right by k places: the last k nodes move to the front. k can be bigger than the length.",
      "1 → 2 → 3 → 4 → 5, k = 2 → 4 → 5 → 1 → 2 → 3",
      "Make a circle, then cut at the right place",
      "rotate a list by k",
      "Do k single rotations: take the last node and put it in front. O(n × k) time. Or copy the values into an array and rotate it: O(n) space.",
      "Find the length n and the tail. Use k = k % n, because rotating by n changes nothing. Join tail.next = head to make a circle. The new tail is the node at position n − k, so walk n − k − 1 steps from the head. The new head is newTail.next. Cut the circle: newTail.next = null. O(n) time, O(1) space.",
      "O(n)",
      "O(1)",
      "Do k % n first (k = 7 with n = 5 is k = 2). If k % n == 0, return head unchanged. An empty or one-node list: return head. Cut the circle (newTail.next = null) or you leave a cycle.",
      [
        "[1, 2, 3, 4, 5], k = 2. n = 5, tail = node 5. k % n = 2.",
        "Circle: 5.next = node 1.",
        "New tail is at position n − k = 3: walk 2 steps from the head → node 3. New head = 3.next = node 4.",
        "Cut: 3.next = null. Result 4 → 5 → 1 → 2 → 3 ✓",
        "k = 7: 7 % 5 = 2 → same answer ✓"
      ],
      [
        "if head == null or head.next == null or k == 0: return head",
        "n = 1;  tail = head",
        "while tail.next != null: tail = tail.next;  n++",
        "k = k % n",
        "if k == 0: return head",
        "tail.next = head                          // make a circle",
        "newTail = head",
        "repeat n - k - 1 times: newTail = newTail.next",
        "newHead = newTail.next",
        "newTail.next = null                       // cut the circle",
        "return newHead"
      ],
      null,
      {},
      "Assumed rotate to the RIGHT (like LeetCode 61). Rotating left by k is the same as rotating right by n − k."),

    Mi(142, "LL", "Merge two Sorted Lists",
      "Merge two sorted linked lists into one sorted list by re-linking the existing nodes. Return the head.",
      "[1, 2, 4] and [1, 3, 4] → 1 → 1 → 2 → 3 → 4 → 4",
      "Make a dummy node and a tail pointer that starts on it. While both lists have nodes, compare the two front values. Attach the smaller node to tail, move that list one step, then move tail. When one list ends, attach the rest of the other list in one step, because it is already sorted. Return dummy.next. O(n + m) time, O(1) space (the nodes are re-used). This is the base of #144 and #143.",
      "Use <= (not <) to take from a on a tie: equal values keep their order. Do not forget the leftover: tail.next = (a != null) ? a : b. Do not copy values into new nodes, and do not return dummy itself.",
      [
        "a = 1 → 2 → 4, b = 1 → 3 → 4",
        "1 vs 1: take 1 from a.   2 vs 1: take 1 from b.   2 vs 3: take 2 from a.",
        "4 vs 3: take 3 from b.   4 vs 4: take 4 from a.",
        "a is empty. Leftover from b: 4 → attach it.",
        "dummy.next = 1 → 1 → 2 → 3 → 4 → 4 ✓",
        "a = empty, b = 2 → 5: the loop does not run. Leftover: 2 → 5 ✓"
      ],
      [
        "dummy = new Node(0);  tail = dummy",
        "while a != null and b != null:",
        "    if a.data <= b.data: tail.next = a;  a = a.next",
        "    else:                tail.next = b;  b = b.next",
        "    tail = tail.next",
        "tail.next = (a != null) ? a : b       // attach the leftover",
        "return dummy.next"
      ],
      "T10",
      {},
      "Assumed LeetCode 21 (re-link the given nodes, non-decreasing order)."),

    F(143, "LL", "Flattening of LL",
      "Each node has next (the next list header) and bottom (a sorted list going down). Flatten everything into ONE sorted list that is connected only by bottom pointers.",
      "Headers 5 → 10 → 19 → 28. Bottoms: 5: 7, 8, 30.  10: 20.  19: 22, 50.  28: 35, 40, 45 → 5, 7, 8, 10, 19, 20, 22, 28, 30, 35, 40, 45, 50",
      "Merge two sorted lists, from the right",
      "sorted lists hanging down from the nodes of a list",
      "Collect all values in an array, sort it, and build a new list. O(N log N) time, O(N) space (N = all nodes).",
      "Each bottom list is already sorted, so merge them like in merge sort. Recursion: flatten the rest (head.next) first. Then merge the head's own bottom list with that result, using the two-list merge with a dummy node (T10) on the bottom pointers. Set head.next = null on the way, because the answer uses only bottom. O(N × k) time (k = number of bottom lists), O(k) stack.",
      "O(N × k)",
      "O(k)",
      "Merge with the bottom pointers, and set next = null for every node, or the result still has old next links. Base case: no next list → return head. Compare with <=. A min-heap of the list heads would give O(N log k).",
      [
        "Bottom lists: [5, 7, 8, 30], [10, 20], [19, 22, 50], [28, 35, 40, 45]",
        "From the right: merge [19, 22, 50] and [28, 35, 40, 45] → [19, 22, 28, 35, 40, 45, 50]",
        "Merge [10, 20] with that → [10, 19, 20, 22, 28, 35, 40, 45, 50]",
        "Merge [5, 7, 8, 30] with that → [5, 7, 8, 10, 19, 20, 22, 28, 30, 35, 40, 45, 50] ✓"
      ],
      [
        "flatten(head):",
        "    if head == null or head.next == null: return head",
        "    rest = flatten(head.next)                 // flatten everything on the right first",
        "    head.next = null",
        "    return mergeBottom(head, rest)            // merge two sorted lists using bottom",
        "",
        "mergeBottom(a, b):                            // see T10",
        "    dummy = Node(0);  tail = dummy",
        "    while a != null and b != null:",
        "        if a.data <= b.data: tail.bottom = a;  a = a.bottom",
        "        else:                tail.bottom = b;  b = b.bottom",
        "        tail = tail.bottom",
        "    tail.bottom = (a != null) ? a : b",
        "    return dummy.bottom"
      ],
      "T10",
      {},
      "Assumed the GeeksforGeeks version: the answer is linked through bottom only, and every bottom list is sorted."),

    F(144, "LL", "Sort LL",
      "Sort a singly linked list in increasing order and return the head.",
      "4 → 2 → 1 → 3 becomes 1 → 2 → 3 → 4",
      "Merge sort on a list",
      "sort a linked list in O(n log n)",
      "Copy the values into an array, sort it, write it back. O(n log n) time, O(n) space.",
      "Merge sort fits lists: no random access is needed and merging needs no extra array. Find the FIRST middle with slow and fast (fast starts at head.next). Cut the list after slow. Sort both halves by recursion. Then merge the two sorted lists with a dummy node (T10). O(n log n) time, O(log n) stack space.",
      "O(n log n)",
      "O(log n)",
      "Cut the list (slow.next = null) before you sort the halves, or the same nodes are sorted again and again. fast = head.next gives the FIRST middle: with fast = head, a 2-node list never gets smaller (endless recursion). Base case: 0 or 1 node. Merge with <= to keep it stable.",
      [
        "[4, 2, 1, 3]: slow = 4, fast = 2 → slow = 2, fast = 3 → stop. Cut after node 2.",
        "Left half [4, 2], right half [1, 3].",
        "Sort [4, 2] → [2, 4].   Sort [1, 3] → [1, 3].",
        "Merge [2, 4] and [1, 3]: take 1, then 2, then 3, then 4",
        "1 → 2 → 3 → 4 ✓"
      ],
      [
        "sortList(head):",
        "    if head == null or head.next == null: return head",
        "    slow = head;  fast = head.next                // slow = FIRST middle",
        "    while fast != null and fast.next != null:",
        "        slow = slow.next;  fast = fast.next.next",
        "    right = slow.next;  slow.next = null          // cut",
        "    return merge(sortList(head), sortList(right)) // merge: see T10"
      ],
      "T9",
      {}),

    F(145, "LL", "Clone a LL with random and next pointer",
      "Each node has next and random (random points to any node of the list, or null). Make a deep copy: new nodes with the same values and the same shape. No new node may point to an old node.",
      "7 → 13 → 11. random: 7 → null, 13 → 7, 11 → 11 (itself). The copy has the same shape, all new nodes.",
      "Put each copy right after its original",
      "deep copy of a list with an extra pointer",
      "Use a hash map old → new. Pass 1: make a copy of every node and store it in the map. Pass 2: copy.next = map[old.next] and copy.random = map[old.random]. O(n) time, O(n) space.",
      "Weave the copies into the list. Pass 1: after every original node insert its copy (7 → 7' → 13 → 13' → ...). Now the copy of any node is simply node.next. Pass 2: copy.random = original.random.next (that is the copy of the random node). Pass 3: split the two lists: restore the original next pointers and link the copies. O(n) time, O(1) extra space (the copies themselves are the answer).",
      "O(n)",
      "O(1)",
      "In pass 2 check random != null. Finish pass 2 completely BEFORE you split. In pass 3 restore the original list too (the caller still uses it) and end the copy with next = null.",
      [
        "7 → 13 → 11.  random: 13 → 7, 11 → 11, 7 → null.",
        "Pass 1 (weave): 7 → 7' → 13 → 13' → 11 → 11'",
        "Pass 2 (random): 13'.random = 13.random.next = 7'.   11'.random = 11.random.next = 11'.   7'.random stays null.",
        "Pass 3 (split): originals 7 → 13 → 11 again, copies 7' → 13' → 11'",
        "Copy: 7' → 13' → 11' with random 7' → null, 13' → 7', 11' → 11' ✓ (no pointer goes to an old node)"
      ],
      [
        "if head == null: return null",
        "c = head                                     // pass 1: weave",
        "while c != null:",
        "    copy = Node(c.data);  copy.next = c.next;  c.next = copy;  c = copy.next",
        "c = head                                     // pass 2: randoms",
        "while c != null:",
        "    if c.random != null: c.next.random = c.random.next",
        "    c = c.next.next",
        "dummy = Node(0);  tail = dummy;  c = head    // pass 3: split",
        "while c != null:",
        "    copy = c.next",
        "    c.next = copy.next                       // restore the original",
        "    tail.next = copy;  tail = copy",
        "    c = c.next",
        "return dummy.next"
      ],
      null,
      {},
      "Assumed the usual version (LeetCode 138): random points to a node of the same list or null."),

    Mi(146, "DLL", "Delete all occurrences of a key in DLL",
      "Delete every node whose value is key from a doubly linked list. Return the head.",
      "1 ⇄ 2 ⇄ 1 ⇄ 3 ⇄ 1, key = 1 → 2 ⇄ 3",
      "Walk with temp. Save n = temp.next first. If temp.data == key, unlink it with the rule from #115: p.next = n and n.prev = p. If it was the head, head = n. Then continue from n. O(n) time, O(1) space.",
      "Save the next node BEFORE you unlink, then move to it. Many keys at the head in a row: the head moves each time. Do not forget n.prev = p. Check p and n for null.",
      [
        "[1, 2, 1, 3, 1], key = 1",
        "node 1 (head): key → head = node 2, node 2's prev = null",
        "node 2: keep.   node 1: key → p = 2, n = 3 → 2.next = 3, 3.prev = 2",
        "node 3: keep.   node 1 (last): key → p = 3, n = null → 3.next = null",
        "2 ⇄ 3 ✓ (walking back gives 3, 2).   [2, 2, 3], key = 2: the head moves twice → 3 ✓"
      ],
      [
        "temp = head",
        "while temp != null:",
        "    n = temp.next                          // save BEFORE unlinking",
        "    if temp.data == key:",
        "        p = temp.prev",
        "        if p != null: p.next = n",
        "        else:         head = n",
        "        if n != null: n.prev = p",
        "    temp = n",
        "return head"
      ],
      null,
      FREE),

    Mi(147, "DLL", "Remove duplicates from sorted DLL",
      "Remove the duplicate values from a sorted doubly linked list, so each value stays once.",
      "1 ⇄ 1 ⇄ 2 ⇄ 3 ⇄ 3 ⇄ 3 ⇄ 4 → 1 ⇄ 2 ⇄ 3 ⇄ 4",
      "Equal values sit next to each other. For each node cur: while cur.next has the same value, unlink cur.next (cur.next = dup.next, and dup.next.prev = cur if it exists). Move cur forward only when the next value is different. The head never changes. O(n) time, O(1) space.",
      "Move cur only when the next value is different (there can be many duplicates in a row). Fix the prev of the node after the removed one. It works only because the list is sorted.",
      [
        "1 ⇄ 1 ⇄ 2 ⇄ 3 ⇄ 3 ⇄ 3 ⇄ 4",
        "cur = 1: next is 1 → unlink it. Now next is 2, different → move.",
        "cur = 2: next is 3, different → move.",
        "cur = 3: next is 3 → unlink. Next is 3 again → unlink. Next is 4 → move.",
        "cur = 4: no next → stop. 1 ⇄ 2 ⇄ 3 ⇄ 4 ✓"
      ],
      [
        "cur = head",
        "while cur != null and cur.next != null:",
        "    if cur.next.data == cur.data:",
        "        dup = cur.next",
        "        cur.next = dup.next",
        "        if dup.next != null: dup.next.prev = cur",
        "    else:",
        "        cur = cur.next",
        "return head"
      ],
      null,
      FREE),

    F(148, "DLL", "Find Pairs with Given Sum in Doubly Linked List",
      "A doubly linked list is sorted in increasing order and all values are different. Find all pairs of nodes whose values add up to target.",
      "1 ⇄ 2 ⇄ 4 ⇄ 5 ⇄ 6 ⇄ 8 ⇄ 9, target = 7 → (1, 6) and (2, 5)",
      "Two pointers: head and tail",
      "pairs with a given sum in a SORTED list",
      "Two loops over all pairs. O(n²) time, O(1) space.",
      "Same as two-sum on a sorted array (T6). Put left on the head and right on the tail (walk once to find the tail). If the sum is too small, move left forward. If it is too big, move right BACK: this needs prev, which is why it works on a doubly list. If equal, save the pair and move both. Stop when the pointers meet or cross. O(n) time, O(1) space.",
      "O(n)",
      "O(1)",
      "Stop when left == right OR right.next == left (they crossed). After a match, move BOTH pointers, or you loop forever. A singly list cannot do this, because right cannot go back.",
      [
        "[1, 2, 4, 5, 6, 8, 9], target 7. left = 1, right = 9.",
        "1 + 9 = 10 > 7 → right back to 8.   1 + 8 = 9 > 7 → right back to 6.",
        "1 + 6 = 7 → save (1, 6). left → 2, right → 5.",
        "2 + 5 = 7 → save (2, 5). left → 4, right → 4: the same node → stop.",
        "Pairs: (1, 6) and (2, 5) ✓"
      ],
      [
        "right = head",
        "while right.next != null: right = right.next      // find the tail",
        "left = head;  result = []",
        "while left != right and right.next != left:",
        "    s = left.data + right.data",
        "    if s == target:",
        "        result.add((left.data, right.data))",
        "        left = left.next;  right = right.prev",
        "    else if s < target: left = left.next",
        "    else:               right = right.prev",
        "return result"
      ],
      "T6",
      {
        java: "If the values are big, add them as long (left.data + right.data can overflow an int).",
        cpp: "If the values are big, add them as long long."
      },
      "Assumed the GeeksforGeeks version: a SORTED list with positive, DIFFERENT values. With repeated values, pairs can be missed.")

  ]);
})();
