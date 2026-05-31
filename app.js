(() => {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const DEMO_VALUES = [
    [50, 90],
    [25, 72],
    [75, 64],
    [10, 48],
    [33, 55],
    [60, 51],
    [85, 38],
    [5, 24],
    [15, 35],
    [30, 31],
    [40, 29],
  ];

  class TreapNode {
    constructor(key, priority) {
      this.key = key;
      this.priority = priority;
      this.left = null;
      this.right = null;
    }
  }

  const state = {
    root: null,
    history: [],
    future: [],
    selectedKey: null,
    foundKey: null,
    pathKeys: [],
    splitCache: null,
    lastRotations: 0,
    zoom: 1,
  };

  const els = {
    keyInput: document.querySelector("#keyInput"),
    priorityInput: document.querySelector("#priorityInput"),
    randomPriorityToggle: document.querySelector("#randomPriorityToggle"),
    bulkInput: document.querySelector("#bulkInput"),
    queryInput: document.querySelector("#queryInput"),
    insertBtn: document.querySelector("#insertBtn"),
    deleteBtn: document.querySelector("#deleteBtn"),
    searchBtn: document.querySelector("#searchBtn"),
    randomPriorityBtn: document.querySelector("#randomPriorityBtn"),
    buildBtn: document.querySelector("#buildBtn"),
    addBulkBtn: document.querySelector("#addBulkBtn"),
    randomTreapBtn: document.querySelector("#randomTreapBtn"),
    resetDemoBtn: document.querySelector("#resetDemoBtn"),
    clearBtn: document.querySelector("#clearBtn"),
    minBtn: document.querySelector("#minBtn"),
    maxBtn: document.querySelector("#maxBtn"),
    predecessorBtn: document.querySelector("#predecessorBtn"),
    successorBtn: document.querySelector("#successorBtn"),
    splitBtn: document.querySelector("#splitBtn"),
    validateBtn: document.querySelector("#validateBtn"),
    undoBtn: document.querySelector("#undoBtn"),
    redoBtn: document.querySelector("#redoBtn"),
    zoomOutBtn: document.querySelector("#zoomOutBtn"),
    zoomInBtn: document.querySelector("#zoomInBtn"),
    fitBtn: document.querySelector("#fitBtn"),
    useLeftBtn: document.querySelector("#useLeftBtn"),
    useRightBtn: document.querySelector("#useRightBtn"),
    mergeHalvesBtn: document.querySelector("#mergeHalvesBtn"),
    statusTitle: document.querySelector("#statusTitle"),
    statusDetail: document.querySelector("#statusDetail"),
    nodeCount: document.querySelector("#nodeCount"),
    treeHeight: document.querySelector("#treeHeight"),
    rotationCount: document.querySelector("#rotationCount"),
    treeSvg: document.querySelector("#treeSvg"),
    svgWrap: document.querySelector("#svgWrap"),
    selectedDetails: document.querySelector("#selectedDetails"),
    inorderList: document.querySelector("#inorderList"),
    preorderList: document.querySelector("#preorderList"),
    levelorderList: document.querySelector("#levelorderList"),
    splitOutput: document.querySelector("#splitOutput"),
  };

  function randomPriority() {
    return Math.floor(Math.random() * 999) + 1;
  }

  function readNumber(input, label) {
    const value = Number(input.value);
    if (!Number.isFinite(value)) {
      throw new Error(`${label} must be a number.`);
    }
    return Math.trunc(value);
  }

  function rotateRight(node) {
    const nextRoot = node.left;
    node.left = nextRoot.right;
    nextRoot.right = node;
    return nextRoot;
  }

  function rotateLeft(node) {
    const nextRoot = node.right;
    node.right = nextRoot.left;
    nextRoot.left = node;
    return nextRoot;
  }

  function insertNode(node, key, priority, stats) {
    if (!node) {
      return new TreapNode(key, priority);
    }

    if (key < node.key) {
      node.left = insertNode(node.left, key, priority, stats);
      if (node.left.priority > node.priority) {
        stats.rotations += 1;
        return rotateRight(node);
      }
    } else if (key > node.key) {
      node.right = insertNode(node.right, key, priority, stats);
      if (node.right.priority > node.priority) {
        stats.rotations += 1;
        return rotateLeft(node);
      }
    } else {
      node.priority = priority;
    }

    return node;
  }

  function mergeTreaps(left, right) {
    if (!left) return right;
    if (!right) return left;

    if (left.priority > right.priority) {
      left.right = mergeTreaps(left.right, right);
      return left;
    }

    right.left = mergeTreaps(left, right.left);
    return right;
  }

  function deleteNode(node, key) {
    if (!node) {
      return null;
    }

    if (key < node.key) {
      node.left = deleteNode(node.left, key);
      return node;
    }

    if (key > node.key) {
      node.right = deleteNode(node.right, key);
      return node;
    }

    return mergeTreaps(node.left, node.right);
  }

  function splitTreap(node, pivot) {
    if (!node) {
      return [null, null];
    }

    if (node.key <= pivot) {
      const [leftOfRight, right] = splitTreap(node.right, pivot);
      node.right = leftOfRight;
      return [node, right];
    }

    const [left, rightOfLeft] = splitTreap(node.left, pivot);
    node.left = rightOfLeft;
    return [left, node];
  }

  function cloneTree(node) {
    if (!node) return null;
    const cloned = new TreapNode(node.key, node.priority);
    cloned.left = cloneTree(node.left);
    cloned.right = cloneTree(node.right);
    return cloned;
  }

  function serialize(node) {
    if (!node) return null;
    return {
      key: node.key,
      priority: node.priority,
      left: serialize(node.left),
      right: serialize(node.right),
    };
  }

  function deserialize(data) {
    if (!data) return null;
    const node = new TreapNode(data.key, data.priority);
    node.left = deserialize(data.left);
    node.right = deserialize(data.right);
    return node;
  }

  function countNodes(node) {
    if (!node) return 0;
    return 1 + countNodes(node.left) + countNodes(node.right);
  }

  function height(node) {
    if (!node) return 0;
    return 1 + Math.max(height(node.left), height(node.right));
  }

  function findNode(node, key) {
    let current = node;
    while (current) {
      if (key === current.key) return current;
      current = key < current.key ? current.left : current.right;
    }
    return null;
  }

  function searchPath(node, key) {
    const path = [];
    let current = node;
    while (current) {
      path.push(current.key);
      if (key === current.key) break;
      current = key < current.key ? current.left : current.right;
    }
    return path;
  }

  function inorder(node, result = []) {
    if (!node) return result;
    inorder(node.left, result);
    result.push(node);
    inorder(node.right, result);
    return result;
  }

  function preorder(node, result = []) {
    if (!node) return result;
    result.push(node);
    preorder(node.left, result);
    preorder(node.right, result);
    return result;
  }

  function levelorder(node) {
    if (!node) return [];
    const result = [];
    const queue = [node];
    for (let index = 0; index < queue.length; index += 1) {
      const current = queue[index];
      result.push(current);
      if (current.left) queue.push(current.left);
      if (current.right) queue.push(current.right);
    }
    return result;
  }

  function minNode(node) {
    let current = node;
    while (current && current.left) current = current.left;
    return current;
  }

  function maxNode(node) {
    let current = node;
    while (current && current.right) current = current.right;
    return current;
  }

  function predecessor(node, key) {
    let current = node;
    let candidate = null;
    while (current) {
      if (current.key < key) {
        candidate = current;
        current = current.right;
      } else {
        current = current.left;
      }
    }
    return candidate;
  }

  function successor(node, key) {
    let current = node;
    let candidate = null;
    while (current) {
      if (current.key > key) {
        candidate = current;
        current = current.left;
      } else {
        current = current.right;
      }
    }
    return candidate;
  }

  function validateTreap(node, low = -Infinity, high = Infinity, parentPriority = Infinity) {
    if (!node) {
      return { ok: true, message: "Empty subtree is valid." };
    }

    if (node.key <= low || node.key >= high) {
      return {
        ok: false,
        message: `BST violation at key ${node.key}; expected ${low} < key < ${high}.`,
      };
    }

    if (node.priority > parentPriority) {
      return {
        ok: false,
        message: `Heap violation at key ${node.key}; child priority ${node.priority} exceeds parent priority ${parentPriority}.`,
      };
    }

    const left = validateTreap(node.left, low, node.key, node.priority);
    if (!left.ok) return left;
    return validateTreap(node.right, node.key, high, node.priority);
  }

  function valuesLabel(nodes) {
    if (!nodes.length) return "Empty";
    return nodes.map((node) => `${node.key}:${node.priority}`).join(", ");
  }

  function remember() {
    state.history.push(serialize(state.root));
    if (state.history.length > 50) {
      state.history.shift();
    }
    state.future = [];
  }

  function resetHighlights() {
    state.foundKey = null;
    state.pathKeys = [];
  }

  function clearSplitPreview() {
    state.splitCache = null;
    els.splitOutput.className = "empty-state";
    els.splitOutput.textContent = 'Run "Preview split" to inspect the halves.';
  }

  function setStatus(title, detail) {
    els.statusTitle.textContent = title;
    els.statusDetail.textContent = detail;
  }

  function setError(error) {
    setStatus("Check your input", error.message || String(error));
  }

  function parseBulkValues(text) {
    const tokens = text
      .split(/[\s,;]+/)
      .map((token) => token.trim())
      .filter(Boolean);

    if (!tokens.length) {
      throw new Error("Add at least one key or key:priority pair.");
    }

    return tokens.map((token) => {
      const [rawKey, rawPriority] = token.split(/[:/@]/);
      const key = Number(rawKey);
      const priority = rawPriority === undefined || rawPriority === "" ? randomPriority() : Number(rawPriority);

      if (!Number.isFinite(key) || !Number.isFinite(priority)) {
        throw new Error(`Could not parse "${token}". Use key or key:priority.`);
      }

      return [Math.trunc(key), Math.trunc(priority)];
    });
  }

  function buildTreap(values, baseRoot = null) {
    let nextRoot = baseRoot;
    let rotations = 0;

    values.forEach(([key, priority]) => {
      const stats = { rotations: 0 };
      nextRoot = deleteNode(nextRoot, key);
      nextRoot = insertNode(nextRoot, key, priority, stats);
      rotations += stats.rotations;
    });

    return { root: nextRoot, rotations };
  }

  function makeRandomValues(size = 12) {
    const keys = new Set();
    while (keys.size < size) {
      keys.add(Math.floor(Math.random() * 98) + 1);
    }
    return [...keys].map((key) => [key, randomPriority()]);
  }

  function describeNode(node) {
    return node ? `key ${node.key}, priority ${node.priority}` : "none";
  }

  function drawSvg() {
    const svg = els.treeSvg;
    svg.replaceChildren();

    const total = countNodes(state.root);
    if (!state.root) {
      svg.setAttribute("viewBox", "0 0 680 360");
      svg.style.width = "100%";
      svg.style.height = "360px";
      const text = svgElement("text", {
        x: 340,
        y: 180,
        class: "empty-tree",
      });
      text.textContent = "The treap is empty. Insert a key to begin.";
      svg.appendChild(text);
      return;
    }

    const xGap = total > 22 ? 72 : 90;
    const yGap = 96;
    const nodes = [];
    let cursor = 0;

    function assign(node, depth) {
      if (!node) return;
      assign(node.left, depth + 1);
      cursor += 1;
      nodes.push({
        node,
        x: cursor * xGap,
        y: 62 + depth * yGap,
      });
      assign(node.right, depth + 1);
    }

    assign(state.root, 0);
    const positions = new Map(nodes.map((entry) => [entry.node.key, entry]));
    const width = Math.max(680, (total + 1) * xGap);
    const treeHeightPx = Math.max(360, height(state.root) * yGap + 90);
    svg.setAttribute("viewBox", `0 0 ${width} ${treeHeightPx}`);
    svg.style.width = `${Math.max(width * state.zoom, 560)}px`;
    svg.style.height = `${Math.max(treeHeightPx * state.zoom, 360)}px`;

    const highlightedEdges = new Set();
    state.pathKeys.forEach((key, index) => {
      if (index > 0) highlightedEdges.add(`${state.pathKeys[index - 1]}:${key}`);
    });

    function drawEdges(node) {
      if (!node) return;
      const from = positions.get(node.key);
      [node.left, node.right].forEach((child) => {
        if (!child) return;
        const to = positions.get(child.key);
        const edge = svgElement("line", {
          x1: from.x,
          y1: from.y + 31,
          x2: to.x,
          y2: to.y - 31,
          class: highlightedEdges.has(`${node.key}:${child.key}`) ? "edge path" : "edge",
        });
        svg.appendChild(edge);
      });
      drawEdges(node.left);
      drawEdges(node.right);
    }

    drawEdges(state.root);

    nodes.forEach(({ node, x, y }) => {
      const isPath = state.pathKeys.includes(node.key);
      const isFound = state.foundKey === node.key;
      const isSelected = state.selectedKey === node.key;
      const group = svgElement("g", {
        class: [
          "tree-node",
          isPath ? "path" : "",
          isFound ? "found" : "",
          isSelected ? "selected" : "",
        ]
          .filter(Boolean)
          .join(" "),
        tabindex: "0",
        role: "button",
        "aria-label": `Key ${node.key}, priority ${node.priority}`,
      });
      group.addEventListener("click", () => selectKey(node.key));
      group.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectKey(node.key);
        }
      });

      group.appendChild(svgElement("circle", { cx: x, cy: y, r: 31 }));

      const keyText = svgElement("text", { x, y: y - 5, class: "node-key" });
      keyText.textContent = node.key;
      group.appendChild(keyText);

      const priorityText = svgElement("text", {
        x,
        y: y + 17,
        class: "node-priority",
      });
      priorityText.textContent = `p ${node.priority}`;
      group.appendChild(priorityText);
      svg.appendChild(group);
    });
  }

  function svgElement(name, attrs) {
    const element = document.createElementNS(SVG_NS, name);
    Object.entries(attrs).forEach(([key, value]) => {
      element.setAttribute(key, value);
    });
    return element;
  }

  function renderSelectedDetails() {
    const selected = state.selectedKey === null ? null : findNode(state.root, state.selectedKey);
    if (!selected) {
      els.selectedDetails.className = "empty-state";
      els.selectedDetails.textContent = "Tap a node or search for a key.";
      return;
    }

    els.selectedDetails.className = "node-detail-grid";
    els.selectedDetails.innerHTML = `
      <div><small>Key</small><strong>${selected.key}</strong></div>
      <div><small>Priority</small><strong>${selected.priority}</strong></div>
      <div><small>Left child</small><strong>${describeNode(selected.left)}</strong></div>
      <div><small>Right child</small><strong>${describeNode(selected.right)}</strong></div>
      <div><small>Predecessor</small><strong>${describeNode(predecessor(state.root, selected.key))}</strong></div>
      <div><small>Successor</small><strong>${describeNode(successor(state.root, selected.key))}</strong></div>
    `;
  }

  function renderTraversals() {
    els.inorderList.textContent = valuesLabel(inorder(state.root));
    els.preorderList.textContent = valuesLabel(preorder(state.root));
    els.levelorderList.textContent = valuesLabel(levelorder(state.root));
  }

  function renderButtons() {
    els.undoBtn.disabled = state.history.length === 0;
    els.redoBtn.disabled = state.future.length === 0;
    const hasSplit = Boolean(state.splitCache);
    els.useLeftBtn.disabled = !hasSplit;
    els.useRightBtn.disabled = !hasSplit;
    els.mergeHalvesBtn.disabled = !hasSplit;
  }

  function render() {
    els.nodeCount.textContent = countNodes(state.root);
    els.treeHeight.textContent = height(state.root);
    els.rotationCount.textContent = state.lastRotations;
    drawSvg();
    renderSelectedDetails();
    renderTraversals();
    renderButtons();
  }

  function selectKey(key) {
    const node = findNode(state.root, key);
    if (!node) return;
    state.selectedKey = key;
    state.foundKey = key;
    state.pathKeys = searchPath(state.root, key);
    els.keyInput.value = key;
    els.queryInput.value = key;
    els.priorityInput.value = node.priority;
    setStatus("Node selected", `Selected key ${key} with priority ${node.priority}.`);
    render();
  }

  function handleInsert() {
    try {
      const key = readNumber(els.keyInput, "Key");
      const priority =
        els.randomPriorityToggle.checked || els.priorityInput.value.trim() === ""
          ? randomPriority()
          : readNumber(els.priorityInput, "Priority");
      const existed = Boolean(findNode(state.root, key));
      const stats = { rotations: 0 };

      remember();
      state.root = deleteNode(state.root, key);
      state.root = insertNode(state.root, key, priority, stats);
      state.lastRotations = stats.rotations;
      state.selectedKey = key;
      state.foundKey = key;
      state.pathKeys = searchPath(state.root, key);
      state.splitCache = null;
      clearSplitPreview();
      els.priorityInput.value = priority;
      els.queryInput.value = key;
      setStatus(
        existed ? "Node updated" : "Node inserted",
        `Key ${key} now has priority ${priority}; ${stats.rotations} rotation(s) restored heap order.`
      );
      render();
    } catch (error) {
      setError(error);
    }
  }

  function handleDelete() {
    try {
      const key = readNumber(els.keyInput, "Key");
      const existed = Boolean(findNode(state.root, key));
      if (!existed) {
        resetHighlights();
        state.pathKeys = searchPath(state.root, key);
        setStatus("Delete skipped", `Key ${key} is not in the treap.`);
        render();
        return;
      }

      remember();
      state.root = deleteNode(state.root, key);
      state.lastRotations = 0;
      state.selectedKey = null;
      state.foundKey = null;
      state.pathKeys = [];
      state.splitCache = null;
      clearSplitPreview();
      els.queryInput.value = key;
      setStatus("Node deleted", `Removed key ${key} and merged its left and right subtrees.`);
      render();
    } catch (error) {
      setError(error);
    }
  }

  function handleSearch() {
    try {
      const key = readNumber(els.keyInput, "Key");
      const node = findNode(state.root, key);
      state.pathKeys = searchPath(state.root, key);
      state.foundKey = node ? key : null;
      state.selectedKey = node ? key : null;
      els.queryInput.value = key;
      setStatus(
        node ? "Key found" : "Key not found",
        node
          ? `Found key ${key} with priority ${node.priority}.`
          : `Followed ${state.pathKeys.length} node(s); key ${key} is absent.`
      );
      render();
    } catch (error) {
      setError(error);
    }
  }

  function handleBuild({ append }) {
    try {
      const values = parseBulkValues(els.bulkInput.value);
      remember();
      const built = buildTreap(values, append ? state.root : null);
      state.root = built.root;
      state.lastRotations = built.rotations;
      resetHighlights();
      state.selectedKey = null;
      state.splitCache = null;
      clearSplitPreview();
      setStatus(
        append ? "List added" : "Treap built",
        `${values.length} value(s) processed with ${built.rotations} rotation(s).`
      );
      render();
    } catch (error) {
      setError(error);
    }
  }

  function replaceWithValues(values, title) {
    remember();
    const built = buildTreap(values);
    state.root = built.root;
    state.lastRotations = built.rotations;
    resetHighlights();
    state.selectedKey = null;
    state.splitCache = null;
    clearSplitPreview();
    setStatus(title, `${values.length} node(s), ${built.rotations} insertion rotation(s).`);
    render();
  }

  function handleClear() {
    remember();
    state.root = null;
    state.lastRotations = 0;
    state.selectedKey = null;
    resetHighlights();
    state.splitCache = null;
    clearSplitPreview();
    setStatus("Treap cleared", "The structure is empty.");
    render();
  }

  function handleMinMax(kind) {
    const node = kind === "min" ? minNode(state.root) : maxNode(state.root);
    if (!node) {
      setStatus("Treap is empty", "Insert a node before running min or max.");
      return;
    }
    selectKey(node.key);
    setStatus(kind === "min" ? "Minimum key" : "Maximum key", describeNode(node));
  }

  function handleNeighbor(kind) {
    try {
      const key = readNumber(els.queryInput, "Query key");
      const node = kind === "predecessor" ? predecessor(state.root, key) : successor(state.root, key);
      resetHighlights();
      state.selectedKey = node ? node.key : null;
      state.foundKey = node ? node.key : null;
      state.pathKeys = searchPath(state.root, key);
      setStatus(
        kind === "predecessor" ? "Predecessor query" : "Successor query",
        node ? describeNode(node) : `No ${kind} exists for key ${key}.`
      );
      render();
    } catch (error) {
      setError(error);
    }
  }

  function handleValidate() {
    const validation = validateTreap(state.root);
    setStatus(
      validation.ok ? "Treap is valid" : "Treap invariant failed",
      validation.ok
        ? "Every key satisfies BST order and every priority satisfies max-heap order."
        : validation.message
    );
  }

  function handleSplit() {
    try {
      if (!state.root) {
        setStatus("Split skipped", "Insert nodes before splitting.");
        return;
      }

      const pivot = readNumber(els.queryInput, "Split pivot");
      const [left, right] = splitTreap(cloneTree(state.root), pivot);
      state.splitCache = {
        left: serialize(left),
        right: serialize(right),
      };

      const leftNodes = inorder(left);
      const rightNodes = inorder(right);
      els.splitOutput.className = "split-result";
      els.splitOutput.innerHTML = `
        <div class="split-box">
          <small>Left treap: keys <= ${pivot}</small>
          <strong>${leftNodes.length} node(s)</strong>
          <p>${valuesLabel(leftNodes)}</p>
        </div>
        <div class="split-box">
          <small>Right treap: keys > ${pivot}</small>
          <strong>${rightNodes.length} node(s)</strong>
          <p>${valuesLabel(rightNodes)}</p>
        </div>
      `;

      resetHighlights();
      state.pathKeys = searchPath(state.root, pivot);
      setStatus(
        "Split preview ready",
        `Pivot ${pivot} yields ${leftNodes.length} left node(s) and ${rightNodes.length} right node(s).`
      );
      render();
    } catch (error) {
      setError(error);
    }
  }

  function applySplitHalf(side) {
    if (!state.splitCache) return;
    remember();
    state.root = deserialize(state.splitCache[side]);
    state.lastRotations = 0;
    state.selectedKey = null;
    resetHighlights();
    setStatus(
      side === "left" ? "Using left half" : "Using right half",
      "The selected split half is now the active treap."
    );
    render();
  }

  function mergeSplitHalves() {
    if (!state.splitCache) return;
    remember();
    const left = deserialize(state.splitCache.left);
    const right = deserialize(state.splitCache.right);
    state.root = mergeTreaps(left, right);
    state.lastRotations = 0;
    state.selectedKey = null;
    resetHighlights();
    setStatus("Halves merged", "The split halves were merged back into one valid treap.");
    render();
  }

  function handleUndo() {
    if (!state.history.length) return;
    state.future.push(serialize(state.root));
    state.root = deserialize(state.history.pop());
    state.lastRotations = 0;
    state.selectedKey = null;
    resetHighlights();
    state.splitCache = null;
    clearSplitPreview();
    setStatus("Undo", "Restored the previous treap state.");
    render();
  }

  function handleRedo() {
    if (!state.future.length) return;
    state.history.push(serialize(state.root));
    state.root = deserialize(state.future.pop());
    state.lastRotations = 0;
    state.selectedKey = null;
    resetHighlights();
    state.splitCache = null;
    clearSplitPreview();
    setStatus("Redo", "Reapplied the next treap state.");
    render();
  }

  function updateZoom(nextZoom) {
    state.zoom = Math.min(2.2, Math.max(0.65, nextZoom));
    drawSvg();
  }

  function bindEvents() {
    els.insertBtn.addEventListener("click", handleInsert);
    els.deleteBtn.addEventListener("click", handleDelete);
    els.searchBtn.addEventListener("click", handleSearch);
    els.randomPriorityBtn.addEventListener("click", () => {
      els.priorityInput.value = randomPriority();
      els.randomPriorityToggle.checked = false;
    });
    els.buildBtn.addEventListener("click", () => handleBuild({ append: false }));
    els.addBulkBtn.addEventListener("click", () => handleBuild({ append: true }));
    els.randomTreapBtn.addEventListener("click", () => replaceWithValues(makeRandomValues(), "Random treap"));
    els.resetDemoBtn.addEventListener("click", () => replaceWithValues(DEMO_VALUES, "Demo reset"));
    els.clearBtn.addEventListener("click", handleClear);
    els.minBtn.addEventListener("click", () => handleMinMax("min"));
    els.maxBtn.addEventListener("click", () => handleMinMax("max"));
    els.predecessorBtn.addEventListener("click", () => handleNeighbor("predecessor"));
    els.successorBtn.addEventListener("click", () => handleNeighbor("successor"));
    els.splitBtn.addEventListener("click", handleSplit);
    els.validateBtn.addEventListener("click", handleValidate);
    els.undoBtn.addEventListener("click", handleUndo);
    els.redoBtn.addEventListener("click", handleRedo);
    els.zoomOutBtn.addEventListener("click", () => updateZoom(state.zoom - 0.15));
    els.zoomInBtn.addEventListener("click", () => updateZoom(state.zoom + 0.15));
    els.fitBtn.addEventListener("click", () => updateZoom(1));
    els.useLeftBtn.addEventListener("click", () => applySplitHalf("left"));
    els.useRightBtn.addEventListener("click", () => applySplitHalf("right"));
    els.mergeHalvesBtn.addEventListener("click", mergeSplitHalves);

    [els.keyInput, els.priorityInput].forEach((input) => {
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          handleInsert();
        }
      });
    });

    els.queryInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        els.keyInput.value = els.queryInput.value;
        handleSearch();
      }
    });
  }

  bindEvents();
  els.bulkInput.value = DEMO_VALUES.map(([key, priority]) => `${key}:${priority}`).join(", ");
  replaceWithValues(DEMO_VALUES, "Demo loaded");
  state.history = [];
  render();
})();
