// DSA Streak flashcards, BLOCK 6: Linked List fundamentals. 27 cards.
//   Singly (#100 to #113, group "LL") and Doubly (#114 to #126, group "DLL").
// Same deck format as blocks 1 to 5. Pure data, no UI. Card id = sheet problem number.
// No templates in this block (the dummy-node / slow-fast patterns come with block 7).
// Conventions: "k" counts from 1. A node has data, next (and prev for doubly). null = None in Python.
// Every operation here was run against a plain list model on thousands of random lists; traces come from those runs.
(function () {
  window.DSA_DECK = window.DSA_DECK || { templates: [], cards: [] };

  const F = (id, group, name, question, example, hint, signal, brute, better, time, space, trap, lines, pseudo, template, bites, check) => ({
    id, type: "full", block: 6, group, name, question, example, hint, signal, brute, better, time, space, trap,
    steps: { lines, pseudo }, template: template || null, bites: bites || {}, ...(check ? { check } : {})
  });
  const Mi = (id, group, name, question, example, idea, trap, lines, pseudo, template, bites, check) => ({
    id, type: "mini", block: 6, group, name, question, example, idea, trap, template: template || null, bites: bites || {},
    steps: { lines, pseudo }, ...(check ? { check } : {})
  });

  const FREE = {
    java: "Java cleans up an unlinked node by itself (no delete needed).",
    cpp: "After you unlink a node, delete it to free the memory, and never touch it again."
  };

  window.DSA_DECK.cards.push(...[

    // ================= SINGLY LINKED LIST =================

    Mi(100, "LL", "Introduction to Singly LinkedList",
      "Build a singly linked list from an array and return its head.",
      "[2, 5, 8] → 2 → 5 → 8 → null",
      "A node holds a value (data) and a pointer to the next node (next). The whole list is just the head pointer. Make the first node the head. Then keep a 'mover' at the last node and attach each new node to mover.next. O(n) time.",
      "Set the head only once, for the first element. An empty array gives null. Keep the head in its own variable: if you move it, you lose the list.",
      [
        "[2, 5, 8]",
        "First value 2: make a node. It is the head, and mover points to it.",
        "Value 5: make a node, mover.next = it, mover moves to it.",
        "Value 8: same. Result 2 → 5 → 8 → null ✓"
      ],
      [
        "head = null;  mover = null",
        "for x in array:",
        "    node = new Node(x)                 // node.next starts as null",
        "    if head == null: head = node;  mover = node",
        "    else:            mover.next = node;  mover = node",
        "return head"
      ],
      null,
      {
        python: "class Node with data and next = None. Python uses None, not null.",
        java: "class Node { int data; Node next; Node(int d) { data = d; } }",
        cpp: "struct Node { int data; Node* next; Node(int d) : data(d), next(nullptr) {} };  Nodes made with new stay in memory until you delete them."
      }),

    Mi(101, "LL", "Traversal in Linked List",
      "Visit every node from the head and print (or collect) the values.",
      "1 → 2 → 3 → 4 → null prints 1 2 3 4",
      "Use a temp pointer that starts at head. While temp is not null: use temp.data, then move temp = temp.next. O(n) time, O(1) space.",
      "Loop while temp != null (not temp.next, or you skip the last node). Move temp, never head: if you move head, you lose the list.",
      [
        "temp = head (node 1)",
        "print 1, temp moves to 2",
        "print 2, temp moves to 3",
        "print 3, temp moves to 4",
        "print 4, temp becomes null → stop ✓"
      ],
      [
        "temp = head",
        "while temp != null:",
        "    visit temp.data",
        "    temp = temp.next"
      ]),

    Mi(102, "LL", "Deletion in Linked List",
      "Remove one node from a singly linked list. What is the one rule behind every deletion?",
      "[1, 2, 3, 4], remove 3 → 1 → 2 → 4",
      "To remove a node X, make the node BEFORE X point to the node AFTER X (prev.next = X.next). Nothing points to X any more, so it is gone. The only special case is the head, which has no node before it: then the head moves (head = head.next). #104 to #107 are this rule in four versions.",
      "You need the previous node, so stop one step early or keep a prev pointer. Check the head case first. Check that a node exists before you read its .next.",
      [
        "1 → 2 → 3 → 4, remove 3",
        "prev is node 2, X is node 3",
        "prev.next = X.next → node 2 now points to node 4",
        "1 → 2 → 4 ✓ (node 3 is left behind, nothing points to it)"
      ],
      [
        "// remove node X, whose previous node is prev",
        "if prev == null: head = X.next        // X was the head",
        "else:            prev.next = X.next   // skip over X"
      ],
      null,
      FREE),

    Mi(103, "LL", "Insertion in Linked List",
      "Add a new node into a singly linked list. What is the one rule behind every insertion, and why does the order of the two steps matter?",
      "[1, 2, 4], insert 3 after 2 → 1 → 2 → 3 → 4",
      "To put NEW after node P: first NEW.next = P.next, then P.next = NEW. Only the head has no node before it: then NEW.next = head and head = NEW. #108 to #111 use this rule.",
      "Order matters. If you do P.next = NEW first, nothing points to the old P.next any more and the rest of the list is lost. Always connect the new node FORWARD first.",
      [
        "1 → 2 → 4, insert 3 after node 2",
        "Step 1: NEW.next = P.next → node 3 points to node 4",
        "Step 2: P.next = NEW → node 2 points to node 3",
        "1 → 2 → 3 → 4 ✓",
        "Wrong order: 2.next = 3 first → nothing points to node 4 any more, it is lost"
      ],
      [
        "// insert NEW after node P",
        "NEW.next = P.next        // step 1: connect forward FIRST",
        "P.next = NEW             // step 2: now connect P to NEW"
      ]),

    Mi(104, "LL", "Deletion of the head of LL",
      "Delete the first node and return the new head.",
      "[1, 2, 3] → 2 → 3",
      "The new head is the old second node: head = head.next. O(1).",
      "An empty list has nothing to delete: return null. A one-node list becomes empty (head.next is null, which is correct). Return the new head.",
      [
        "head → 1 → 2 → 3",
        "head = head.next",
        "head → 2 → 3 ✓ (node 1 can no longer be reached)"
      ],
      [
        "if head == null: return null",
        "head = head.next",
        "return head"
      ],
      null,
      {
        java: FREE.java,
        cpp: "Keep the old head in a temp pointer, move head, then delete the temp."
      }),

    Mi(105, "LL", "Deletion of the tail of Linked List",
      "Delete the last node.",
      "[1, 2, 3] → 1 → 2",
      "Walk until temp is the second last node (temp.next.next == null), then set temp.next = null. O(n).",
      "An empty or one-node list becomes empty: return null before the loop. Stop at the SECOND LAST node, not the last, or you cannot cut the last one off.",
      [
        "1 → 2 → 3",
        "temp = 1: temp.next.next is node 3, not null → move",
        "temp = 2: temp.next.next is null → stop",
        "temp.next = null → 1 → 2 ✓"
      ],
      [
        "if head == null or head.next == null: return null",
        "temp = head",
        "while temp.next.next != null: temp = temp.next      // stop at the second last node",
        "temp.next = null",
        "return head"
      ],
      null,
      FREE),

    Mi(106, "LL", "Deletion of the Kth element of Linked List",
      "Delete the Kth node (counting from 1). If k is bigger than the length, change nothing.",
      "[1, 2, 3, 4], k = 3 → 1 → 2 → 4;   k = 9 → unchanged",
      "If k = 1, delete the head. Otherwise walk with a counter and a prev pointer. When the counter reaches k, set prev.next = curr.next. If the list ends first, k was too big and nothing changes. O(n).",
      "k = 1 is its own case (there is no prev). Count from 1, not 0. Do not change the list if k is too big.",
      [
        "1 → 2 → 3 → 4, k = 3",
        "count 1: curr = 1 → move.   count 2: curr = 2 → move.",
        "count 3: curr = 3, prev = 2 → prev.next = curr.next",
        "1 → 2 → 4 ✓",
        "With k = 9 the loop ends before the counter reaches 9 → the list is unchanged"
      ],
      [
        "if head == null: return null",
        "if k == 1: return head.next",
        "count = 0;  curr = head;  prev = null",
        "while curr != null:",
        "    count++",
        "    if count == k:",
        "        prev.next = curr.next;  break",
        "    prev = curr;  curr = curr.next",
        "return head"
      ],
      null,
      FREE),

    Mi(107, "LL", "Delete the element with value X",
      "Delete the first node whose value is X. If X is not in the list, change nothing.",
      "[1, 2, 3, 2], X = 2 → 1 → 3 → 2",
      "If the head has value X, return head.next. Otherwise walk with prev and curr. When curr.data == X, set prev.next = curr.next and stop. O(n).",
      "Check the head first. Stop after the first removal (this card deletes only the first match). Move prev only when you did not delete.",
      [
        "1 → 2 → 3 → 2, X = 2",
        "The head is 1, not 2. Start with prev = 1, curr = 2.",
        "curr.data == 2 → prev.next = curr.next → node 1 now points to node 3",
        "1 → 3 → 2 ✓ (the second 2 stays)"
      ],
      [
        "if head == null: return null",
        "if head.data == X: return head.next",
        "prev = head;  curr = head.next",
        "while curr != null:",
        "    if curr.data == X:",
        "        prev.next = curr.next;  break",
        "    prev = curr;  curr = curr.next",
        "return head"
      ],
      null,
      FREE),

    Mi(108, "LL", "Insertion at the head of Linked List",
      "Insert a value at the front and return the new head.",
      "[2, 3], x = 1 → 1 → 2 → 3",
      "Make a new node, set new.next = head, then head = new. O(1). It works for an empty list too.",
      "Connect new.next = head BEFORE you move head. Return the new head: the caller's head has changed.",
      [
        "head → 2 → 3, x = 1",
        "new node 1: new.next = head (points to node 2)",
        "head = new",
        "1 → 2 → 3 ✓"
      ],
      [
        "new = Node(x)",
        "new.next = head          // connect forward first",
        "head = new",
        "return head"
      ]),

    Mi(109, "LL", "Insertion at the tail of Linked List",
      "Insert a value at the end and return the head.",
      "[1, 2], x = 3 → 1 → 2 → 3",
      "If the list is empty, the new node is the head. Otherwise walk to the last node (temp.next == null) and set temp.next = new. O(n), or O(1) if you keep a tail pointer.",
      "An empty list is its own case. Stop ON the last node (while temp.next != null), not after it.",
      [
        "1 → 2, x = 3",
        "temp = 1: temp.next is not null → move.  temp = 2: temp.next is null → stop",
        "temp.next = new node 3",
        "1 → 2 → 3 ✓"
      ],
      [
        "new = Node(x)",
        "if head == null: return new",
        "temp = head",
        "while temp.next != null: temp = temp.next      // stop on the last node",
        "temp.next = new",
        "return head"
      ]),

    Mi(110, "LL", "Insertion at the Kth position of Linked List",
      "Insert x so that it becomes the Kth node (counting from 1). If k is more than length + 1, change nothing.",
      "[1, 2, 4], x = 3, k = 3 → 1 → 2 → 3 → 4",
      "k = 1 is insert at the head. Otherwise walk to the (k − 1)th node and insert after it (new.next = temp.next, then temp.next = new). O(n).",
      "Stop at node k − 1, not node k. Connect the new node forward first (see #103). k = length + 1 is allowed: it inserts at the tail. An empty list accepts only k = 1.",
      [
        "1 → 2 → 4, x = 3, k = 3",
        "Walk to node k − 1 = 2",
        "new.next = temp.next → node 3 points to node 4",
        "temp.next = new → node 2 points to node 3",
        "1 → 2 → 3 → 4 ✓"
      ],
      [
        "if head == null: return (k == 1) ? Node(x) : null",
        "if k == 1: new = Node(x);  new.next = head;  return new",
        "count = 1;  temp = head",
        "while temp != null:",
        "    if count == k - 1:",
        "        new = Node(x);  new.next = temp.next;  temp.next = new",
        "        break",
        "    temp = temp.next;  count++",
        "return head"
      ]),

    Mi(111, "LL", "Insertion before the value X in Linked List",
      "Insert a new value y just before the first node that has value X. If X is not in the list, change nothing.",
      "[1, 2, 4], y = 3, X = 4 → 1 → 2 → 3 → 4",
      "If the head has value X, insert at the head. Otherwise stand on temp and look one step ahead: if temp.next.data == X, insert after temp. O(n).",
      "Look at temp.next, so you stand on the node BEFORE X. Check the head first, because no node is before it. An empty list returns null.",
      [
        "1 → 2 → 4, y = 3, X = 4",
        "The head is 1, not 4.",
        "temp = 1: temp.next is 2, not 4 → move.   temp = 2: temp.next is 4 = X ✓",
        "new.next = temp.next, then temp.next = new",
        "1 → 2 → 3 → 4 ✓"
      ],
      [
        "if head == null: return null",
        "if head.data == X: new = Node(y);  new.next = head;  return new",
        "temp = head",
        "while temp.next != null:",
        "    if temp.next.data == X:",
        "        new = Node(y);  new.next = temp.next;  temp.next = new",
        "        break",
        "    temp = temp.next",
        "return head"
      ]),

    Mi(112, "LL", "Find the length of the Linked List",
      "Return the number of nodes in the list.",
      "1 → 2 → 3 → 4 → null → 4",
      "Walk from the head with a temp pointer and add 1 for every node. O(n). (Keep a length field if you need it very often.)",
      "An empty list gives 0. Start the count at 0 and count a node before you move on.",
      [
        "1 → 2 → 3 → 4, count = 0",
        "node 1 → count 1.  node 2 → count 2.  node 3 → count 3.  node 4 → count 4.",
        "temp is null → stop. Length 4 ✓"
      ],
      [
        "count = 0;  temp = head",
        "while temp != null:",
        "    count++",
        "    temp = temp.next",
        "return count"
      ]),

    Mi(113, "LL", "Search in Linked List",
      "Tell whether a value x is in the list.",
      "1 → 2 → 3 → 4, x = 3 → true;   x = 9 → false",
      "Walk through the list. Return true at the first node whose data equals x. If you reach null, return false. O(n) time, O(1) space.",
      "Return false only AFTER the loop. Compare the data, not the node pointers.",
      [
        "1 → 2 → 3 → 4, x = 3",
        "1 ≠ 3, move.  2 ≠ 3, move.  3 = 3 → return true ✓",
        "With x = 9: no node matches, temp becomes null → return false"
      ],
      [
        "temp = head",
        "while temp != null:",
        "    if temp.data == x: return true",
        "    temp = temp.next",
        "return false                  // only after the whole loop"
      ]),

    // ================= DOUBLY LINKED LIST =================

    Mi(114, "DLL", "Introduction to Doubly LL",
      "Print a doubly linked list from the head to the tail, and then from the tail back to the head.",
      "1 ⇄ 2 ⇄ 3 → forward 1 2 3, backward 3 2 1",
      "A doubly linked list node has data, next and prev. For two neighbours a and b: a.next = b AND b.prev = a. Walk forward with next and remember the last node you saw: that is the tail. Then walk back with prev. O(n).",
      "Two pointers must agree: every change to a.next needs a matching change to b.prev. The head's prev and the tail's next are null. Remember the last node during the forward walk, because you need it to start going backward.",
      [
        "1 ⇄ 2 ⇄ 3",
        "Forward: 1, 2, 3. The last node seen is 3 (the tail).",
        "Backward from 3: print 3, prev → 2, print 2, prev → 1, print 1, prev = null → stop",
        "Forward 1 2 3, backward 3 2 1 ✓"
      ],
      [
        "temp = head;  last = null",
        "while temp != null:",
        "    visit temp.data;  last = temp;  temp = temp.next",
        "temp = last                          // the tail",
        "while temp != null:",
        "    visit temp.data;  temp = temp.prev"
      ],
      null,
      {
        python: "class Node with data, next = None, prev = None.",
        java: "class Node { int data; Node next, prev; Node(int d) { data = d; } }",
        cpp: "struct Node { int data; Node* next; Node* prev; ... }  Set both pointers to nullptr in the constructor."
      }),

    Mi(115, "DLL", "Deletion in Doubly LL",
      "Remove a node X from a doubly linked list. Which pointers must change?",
      "1 ⇄ 2 ⇄ 3 ⇄ 4, remove 3 → 1 ⇄ 2 ⇄ 4",
      "X has a node before it (p) and a node after it (n). Join them: p.next = n and n.prev = p. Two pointers change, because both directions must agree. If p is null, X was the head, so head = n. If n is null, X was the tail, so only p.next changes. #118 to #120 and #125 use this rule.",
      "Check p and n for null before you use them. If you forget n.prev = p, the backward walk still goes through the deleted node.",
      [
        "1 ⇄ 2 ⇄ 3 ⇄ 4, remove node 3.  p = node 2, n = node 4.",
        "p.next = n → node 2 points forward to node 4",
        "n.prev = p → node 4 points back to node 2",
        "1 ⇄ 2 ⇄ 4 ✓ (both directions agree)"
      ],
      [
        "p = X.prev;  n = X.next",
        "if p != null: p.next = n",
        "else:         head = n               // X was the head",
        "if n != null: n.prev = p             // skip if X was the tail"
      ],
      null,
      FREE),

    Mi(116, "DLL", "Insertion in DLL",
      "Insert a new node between two neighbours p and n of a doubly linked list. Which pointers change?",
      "1 ⇄ 2 ⇄ 4, insert 3 between 2 and 4 → 1 ⇄ 2 ⇄ 3 ⇄ 4",
      "Four pointers change: NEW.prev = p, NEW.next = n, p.next = NEW, n.prev = NEW. Set NEW's own two pointers first, then fix the neighbours. If p is null, NEW becomes the head. If n is null, NEW becomes the tail. #121 to #124 use this rule.",
      "Four pointers, not two. Set NEW's pointers before you change the neighbours. Check p and n for null.",
      [
        "1 ⇄ 2 ⇄ 4, insert 3.  p = node 2, n = node 4.",
        "NEW.prev = p and NEW.next = n (NEW knows both neighbours)",
        "p.next = NEW → node 2 points forward to node 3",
        "n.prev = NEW → node 4 points back to node 3",
        "1 ⇄ 2 ⇄ 3 ⇄ 4 ✓"
      ],
      [
        "NEW.prev = p;  NEW.next = n          // NEW's own pointers first",
        "if p != null: p.next = NEW",
        "else:         head = NEW             // nothing before it: new head",
        "if n != null: n.prev = NEW"
      ]),

    Mi(117, "DLL", "Convert Array to Doubly Linked List",
      "Build a doubly linked list from an array and return the head.",
      "[2, 5, 8] → 2 ⇄ 5 ⇄ 8",
      "Make the first node the head. Keep a pointer 'back' to the last node built. For each new node: node.prev = back, back.next = node, then back = node. O(n).",
      "Set BOTH directions for every new node. The head's prev stays null. An empty array gives null.",
      [
        "[2, 5, 8]",
        "2: make a node. It is the head, back = it.",
        "5: node.prev = back, back.next = node, back = node.",
        "8: same. Result 2 ⇄ 5 ⇄ 8, and walking back from 8 gives 8, 5, 2 ✓"
      ],
      [
        "head = null;  back = null",
        "for x in array:",
        "    node = new Node(x);  node.prev = back",
        "    if back != null: back.next = node",
        "    else:            head = node",
        "    back = node",
        "return head"
      ]),

    Mi(118, "DLL", "Delete Tail of Doubly Linked List",
      "Delete the last node of a doubly linked list.",
      "[1, 2, 3] → 1 ⇄ 2",
      "Walk to the tail (temp.next == null). Its previous node becomes the last one: temp.prev.next = null. Clear temp.prev too. O(n), or O(1) if you keep a tail pointer.",
      "An empty or one-node list becomes empty: return null first (the tail has no prev there). Cut BOTH ways: the new tail's next must be null.",
      [
        "1 ⇄ 2 ⇄ 3",
        "Walk until temp.next is null: temp = node 3 (the tail)",
        "temp.prev.next = null → node 2 no longer points to node 3",
        "temp.prev = null → node 3 is fully cut off",
        "1 ⇄ 2 ✓"
      ],
      [
        "if head == null or head.next == null: return null",
        "temp = head",
        "while temp.next != null: temp = temp.next      // temp is the tail",
        "temp.prev.next = null",
        "temp.prev = null",
        "return head"
      ],
      null,
      FREE),

    Mi(119, "DLL", "Delete Kth Element of Doubly Linked List",
      "Delete the Kth node (counting from 1) of a doubly linked list. If k is bigger than the length, change nothing.",
      "[1, 2, 3, 4], k = 3 → 1 ⇄ 2 ⇄ 4",
      "Walk with a counter to the Kth node. Then use the unlink rule from #115: p.next = n and n.prev = p, with the head and tail cases. No extra prev pointer is needed, because the node knows its own prev. O(n).",
      "Three cases: head (k = 1), tail, and middle. Count from 1. If you run off the end, change nothing.",
      [
        "1 ⇄ 2 ⇄ 3 ⇄ 4, k = 3",
        "Counter reaches 3 at node 3.  p = node 2, n = node 4.",
        "p.next = n and n.prev = p",
        "1 ⇄ 2 ⇄ 4 ✓"
      ],
      [
        "count = 0;  temp = head",
        "while temp != null:",
        "    count++",
        "    if count == k:",
        "        p = temp.prev;  n = temp.next",
        "        if p != null: p.next = n",
        "        else:         head = n",
        "        if n != null: n.prev = p",
        "        break",
        "    temp = temp.next",
        "return head"
      ],
      null,
      FREE),

    Mi(120, "DLL", "Removing given node in Doubly Linked List",
      "You are given a pointer to a node X inside a doubly linked list (and the head). Remove X in O(1).",
      "[1, 2, 3, 4], X = node 3 → 1 ⇄ 2 ⇄ 4",
      "No walk is needed, because X already knows both neighbours. p = X.prev, n = X.next, then p.next = n and n.prev = p (null cases as in #115). In a singly list you would need the node before X, which costs O(n). A doubly list does not.",
      "X may be the head or the tail: check p and n for null. Return the head, since it can change.",
      [
        "1 ⇄ 2 ⇄ 3 ⇄ 4, X = node 3",
        "p = X.prev = node 2,  n = X.next = node 4  (no walking)",
        "p.next = n,  n.prev = p",
        "1 ⇄ 2 ⇄ 4 ✓ in O(1)"
      ],
      [
        "removeNode(head, X):",
        "    p = X.prev;  n = X.next",
        "    if p != null: p.next = n",
        "    else:         head = n",
        "    if n != null: n.prev = p",
        "    return head"
      ],
      null,
      FREE),

    Mi(121, "DLL", "Insert node before head in Doubly Linked List",
      "Insert a value before the head and return the new head.",
      "[2, 3], x = 1 → 1 ⇄ 2 ⇄ 3",
      "new.next = head, head.prev = new, then the new node is the head. O(1).",
      "Set head.prev (the old head must point back to the new node). If the list is empty, the new node is just the head. Return the new head.",
      [
        "head → 2 ⇄ 3, x = 1",
        "new.next = head → node 1 points forward to node 2",
        "head.prev = new → node 2 points back to node 1",
        "new head is node 1: 1 ⇄ 2 ⇄ 3 ✓"
      ],
      [
        "new = Node(x);  new.next = head",
        "if head != null: head.prev = new",
        "return new"
      ]),

    Mi(122, "DLL", "Insert node before tail in Doubly Linked List",
      "Insert a value just before the last node.",
      "[1, 2, 4], x = 3 → 1 ⇄ 2 ⇄ 3 ⇄ 4",
      "Walk to the tail. Insert between tail.prev and the tail (the rule from #116 with p = tail.prev and n = tail). If the list has one node, the tail is also the head, so the new node becomes the head. O(n).",
      "One-node list: the tail has no prev, so the new node becomes the new head. Empty list: the new node is the whole list.",
      [
        "1 ⇄ 2 ⇄ 4, x = 3",
        "Walk to the tail: node 4.  p = tail.prev = node 2.",
        "new.prev = p, new.next = tail, tail.prev = new, p.next = new",
        "1 ⇄ 2 ⇄ 3 ⇄ 4 ✓"
      ],
      [
        "if head == null: return Node(x)",
        "tail = head",
        "while tail.next != null: tail = tail.next",
        "p = tail.prev",
        "new = Node(x);  new.prev = p;  new.next = tail;  tail.prev = new",
        "if p != null: p.next = new",
        "else:         head = new                // the tail was also the head",
        "return head"
      ]),

    Mi(123, "DLL", "Insert node before (kth node) in Doubly Linked List",
      "Insert x so that it comes just before the Kth node (counting from 1). If k is bigger than the length, change nothing.",
      "[1, 2, 4], x = 3, k = 3 → 1 ⇄ 2 ⇄ 3 ⇄ 4",
      "Walk to the Kth node, then insert between its prev and itself (#116). k = 1 means before the head. The node has its own prev, so no extra pointer is needed. O(n).",
      "k = 1 changes the head. Count from 1. If k is too big, change nothing.",
      [
        "1 ⇄ 2 ⇄ 4, x = 3, k = 3",
        "Counter reaches 3 at node 4.  p = node 4's prev = node 2.",
        "new.prev = p, new.next = node 4, node 4.prev = new, p.next = new",
        "1 ⇄ 2 ⇄ 3 ⇄ 4 ✓"
      ],
      [
        "count = 0;  temp = head",
        "while temp != null:",
        "    count++",
        "    if count == k:",
        "        p = temp.prev",
        "        new = Node(x);  new.prev = p;  new.next = temp;  temp.prev = new",
        "        if p != null: p.next = new",
        "        else:         head = new",
        "        break",
        "    temp = temp.next",
        "return head"
      ]),

    Mi(124, "DLL", "Insert before given node in Doubly Linked List",
      "You get a pointer to a node X (and the head). Insert x just before X in O(1).",
      "[1, 2, 4], X = node 4, x = 3 → 1 ⇄ 2 ⇄ 3 ⇄ 4",
      "p = X.prev. Then new.prev = p, new.next = X, X.prev = new, and p.next = new if p exists (otherwise new is the new head). No walk is needed. In a singly list you would not know the node before X.",
      "If X is the head, p is null: the new node becomes the head. Set the new node's pointers before you change X.prev.",
      [
        "1 ⇄ 2 ⇄ 4, X = node 4, x = 3",
        "p = X.prev = node 2 (no walking)",
        "new.prev = p, new.next = X, X.prev = new, p.next = new",
        "1 ⇄ 2 ⇄ 3 ⇄ 4 ✓ in O(1)"
      ],
      [
        "insertBefore(head, X, x):",
        "    p = X.prev",
        "    new = Node(x);  new.prev = p;  new.next = X;  X.prev = new",
        "    if p != null: p.next = new",
        "    else:         head = new",
        "    return head"
      ]),

    Mi(125, "DLL", "Delete head of Doubly Linked List",
      "Delete the head of a doubly linked list and return the new head.",
      "[1, 2, 3] → 2 ⇄ 3",
      "head = head.next, then head.prev = null, so the new head does not point back to the deleted node. O(1).",
      "If you forget head.prev = null, the old head is still reachable backward. A one-node list becomes empty: return null before touching head.next.prev.",
      [
        "head → 1 ⇄ 2 ⇄ 3",
        "head = head.next → head is node 2",
        "head.prev = null → node 2 no longer points back to node 1",
        "2 ⇄ 3 ✓"
      ],
      [
        "if head == null or head.next == null: return null",
        "head = head.next",
        "head.prev = null",
        "return head"
      ],
      null,
      FREE),

    F(126, "DLL", "Reverse a Doubly Linked List",
      "Reverse a doubly linked list and return the new head.",
      "1 ⇄ 2 ⇄ 3 → 3 ⇄ 2 ⇄ 1",
      "Swap next and prev in every node",
      "reverse a doubly linked list",
      "Copy the values into an array (or onto a stack), then write them back from the end. O(n) time and O(n) space.",
      "Every node swaps its prev and next. After the swap, the old next is stored in prev, so to go to the next node you move to curr.prev. The last node you swap is the old tail, which is the new head. O(n) time, O(1) space.",
      "O(n)",
      "O(1)",
      "After the swap, move with curr = curr.prev (curr.next now points backward). Remember the last node you processed: it is the new head. An empty list returns null.",
      [
        "1 ⇄ 2 ⇄ 3  (each node: prev, next)",
        "Node 1: swap → prev = node 2, next = null. Move to curr.prev = node 2.",
        "Node 2: swap → prev = node 3, next = node 1. Move to curr.prev = node 3.",
        "Node 3: swap → prev = null, next = node 2. Move to curr.prev = null → stop.",
        "The last node processed was node 3 → it is the new head.  3 → 2 → 1 ✓"
      ],
      [
        "curr = head;  last = null",
        "while curr != null:",
        "    swap(curr.prev, curr.next)",
        "    last = curr",
        "    curr = curr.prev                 // this is the OLD next",
        "return last                          // the old tail is the new head"
      ],
      null,
      {
        python: "curr.prev, curr.next = curr.next, curr.prev swaps both in one line.",
        java: "Use a temp variable to swap the two pointers.",
        cpp: "std::swap(curr->prev, curr->next) works on the two pointers."
      })

  ]);
})();
