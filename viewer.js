let jsonData = null;
let treeState = new Map();
let matchCaseEnabled = false;
let matchExactEnabled = false;

document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.local.get(['jsonData'], (result) => {
    if (result.jsonData) {
      try {
        jsonData = JSON.parse(result.jsonData);
        renderBothViews();
        updateStats();
        switchTab('tree');
      } catch (error) {
        showToast('Invalid JSON: ' + error.message, 'error');
      }
    } else {
      showEmptyState();
    }
  });

  document.getElementById('expandAll').addEventListener('click', expandAll);
  document.getElementById('collapseAll').addEventListener('click', collapseAll);
  document.getElementById('closeJson').addEventListener('click', closeViewer);

  document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', (e) => {
      switchTab(e.currentTarget.dataset.tab);
    });
  });

  var searchInput = document.getElementById('searchInput');
  var searchTimer;
  var focusedViaShortcut = false;

  searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => handleSearch(e.target.value), 200);
  });

  searchInput.addEventListener('focus', function () {
    if (focusedViaShortcut && searchInput.value.length > 0) {
      setTimeout(function () { searchInput.select(); }, 0);
    }
    focusedViaShortcut = false;
  });

  document.getElementById('clearSearch').addEventListener('click', () => {
    searchInput.value = '';
    clearSearchHighlights();
  });

  document.getElementById('searchPrev').addEventListener('click', function () { navigateMatch(-1); });
  document.getElementById('searchNext').addEventListener('click', function () { navigateMatch(1); });

  document.getElementById('matchCase').addEventListener('click', function () {
    matchCaseEnabled = !matchCaseEnabled;
    this.classList.toggle('active', matchCaseEnabled);
    handleSearch(searchInput.value);
  });

  document.getElementById('matchExact').addEventListener('click', function () {
    matchExactEnabled = !matchExactEnabled;
    this.classList.toggle('active', matchExactEnabled);
    handleSearch(searchInput.value);
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
      e.preventDefault();
      focusedViaShortcut = true;
      searchInput.focus();
    }
    if (e.key === 'Escape' && document.activeElement === searchInput) {
      searchInput.value = '';
      searchInput.blur();
      clearSearchHighlights();
    }
    if (document.activeElement === searchInput && e.key === 'Enter') {
      e.preventDefault();
      navigateMatch(e.shiftKey ? -1 : 1);
    }
    if (e.altKey && e.key === 'c') {
      e.preventDefault();
      document.getElementById('matchCase').click();
    }
    if (e.altKey && e.key === 'w') {
      e.preventDefault();
      document.getElementById('matchExact').click();
    }
  });
});

// ── Rendering ──

function renderBothViews() {
  renderFormattedView();
  renderTreeView();
}

function renderFormattedView() {
  var raw = JSON.stringify(jsonData, null, 2);
  var highlighted = syntaxHighlight(raw);
  var lines = highlighted.split('\n');
  var html = lines.map(function (line) {
    return '<span class="fmt-line">' + (line || ' ') + '\n</span>';
  }).join('');
  document.getElementById('formattedView').innerHTML = html;
}

function syntaxHighlight(json) {
  json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return json.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    function (match) {
      var cls = 'json-number';
      if (/^"/.test(match)) {
        cls = /:$/.test(match) ? 'json-key' : 'json-string';
      } else if (/true|false/.test(match)) {
        cls = 'json-boolean';
      } else if (/null/.test(match)) {
        cls = 'json-null';
      }
      return '<span class="' + cls + '">' + match + '</span>';
    }
  );
}

function renderTreeView() {
  var treeView = document.getElementById('treeView');
  treeView.innerHTML = '';
  treeView.appendChild(createTreeNode('root', jsonData, '', true));
}

// ── Tree ──

function createTreeNode(key, value, parentPath, isRoot) {
  var nodePath = parentPath ? parentPath + '.' + key : String(key);
  var isExpandable = value !== null && typeof value === 'object';

  var nodeDiv = document.createElement('div');
  nodeDiv.className = isRoot ? 'tree-node root' : 'tree-node';
  nodeDiv.dataset.path = nodePath;

  var keyDiv = document.createElement('div');
  keyDiv.className = 'tree-key';

  if (!treeState.has(nodePath)) {
    treeState.set(nodePath, !!isRoot);
  }
  var isExpanded = treeState.get(nodePath);

  // Toggle +/-
  var toggleBtn = document.createElement('span');
  if (isExpandable) {
    toggleBtn.className = isExpanded ? 'toggle-btn expanded' : 'toggle-btn collapsed';
  } else {
    toggleBtn.className = 'toggle-btn leaf';
  }
  keyDiv.appendChild(toggleBtn);

  // Type icon for containers, colored dot for primitives
  if (isExpandable) {
    var icon = document.createElement('span');
    icon.className = 'type-icon';
    icon.textContent = Array.isArray(value) ? '[ ]' : '{ }';
    keyDiv.appendChild(icon);
  } else {
    var dot = document.createElement('span');
    var dotType = value === null ? 'null' : typeof value;
    dot.className = 'value-dot ' + dotType;
    keyDiv.appendChild(dot);
  }

  // Key name
  if (!isRoot) {
    var keyName = document.createElement('span');
    keyName.className = 'key-name copyable';
    keyName.textContent = key;
    keyName.title = 'Double-click to copy key';
    keyName.addEventListener('dblclick', function (e) {
      e.stopPropagation();
      e.preventDefault();
      selectElement(keyName);
      copyAndToast(String(key), 'Key copied');
    });
    keyDiv.appendChild(keyName);

    var sep = document.createElement('span');
    sep.className = 'key-separator';
    sep.textContent = ':';
    keyDiv.appendChild(sep);
  } else {
    var rootLabel = document.createElement('span');
    rootLabel.className = 'key-name';
    rootLabel.textContent = 'JSON';
    keyDiv.appendChild(rootLabel);
  }

  // Value display
  if (value === null) {
    var v = document.createElement('span');
    v.className = 'key-value null copyable';
    v.textContent = 'null';
    v.title = 'Double-click to copy value';
    v.addEventListener('dblclick', function (e) {
      e.stopPropagation();
      e.preventDefault();
      selectElement(v);
      copyAndToast('null', 'Value copied');
    });
    keyDiv.appendChild(v);
  } else if (Array.isArray(value)) {
    var t = document.createElement('span');
    t.className = 'key-type';
    t.textContent = '(' + value.length + ')';
    keyDiv.appendChild(t);
  } else if (typeof value === 'object') {
    var t = document.createElement('span');
    t.className = 'key-type';
    t.textContent = '(' + Object.keys(value).length + ')';
    keyDiv.appendChild(t);
  } else {
    var v = document.createElement('span');
    v.className = 'key-value ' + typeof value + ' copyable';
    v.textContent = typeof value === 'string' ? '"' + value + '"' : String(value);
    v.title = 'Double-click to copy value';
    var rawVal = typeof value === 'string' ? value : String(value);
    v.addEventListener('dblclick', (function (rv, el) {
      return function (e) {
        e.stopPropagation();
        e.preventDefault();
        selectElement(el);
        copyAndToast(rv, 'Value copied');
      };
    })(rawVal, v));
    keyDiv.appendChild(v);
  }

  nodeDiv.appendChild(keyDiv);

  // Children
  if (isExpandable) {
    var childrenDiv = document.createElement('div');
    childrenDiv.className = isExpanded ? 'tree-children' : 'tree-children collapsed';

    var childrenInner = document.createElement('div');
    childrenInner.className = 'tree-children-inner';

    var entries = Array.isArray(value)
      ? value.map(function (item, i) { return [i, item]; })
      : Object.entries(value);

    for (var i = 0; i < entries.length; i++) {
      childrenInner.appendChild(createTreeNode(entries[i][0], entries[i][1], nodePath));
    }

    childrenDiv.appendChild(childrenInner);
    nodeDiv.appendChild(childrenDiv);

    keyDiv.addEventListener('click', (function (path, toggle, children) {
      return function (e) {
        e.stopPropagation();
        toggleNode(path, toggle, children);
      };
    })(nodePath, toggleBtn, childrenDiv));
  }

  return nodeDiv;
}

// ── Toggle ──

function toggleNode(path, toggleBtn, childrenDiv) {
  var expanded = treeState.get(path);
  var next = !expanded;
  treeState.set(path, next);

  toggleBtn.className = next ? 'toggle-btn expanded' : 'toggle-btn collapsed';
  if (next) {
    childrenDiv.classList.remove('collapsed');
  } else {
    childrenDiv.classList.add('collapsed');
  }
}

function expandAll() {
  treeState.forEach(function (_, key) { treeState.set(key, true); });
  document.querySelectorAll('.tree-children.collapsed').forEach(function (el) {
    el.classList.remove('collapsed');
  });
  document.querySelectorAll('.toggle-btn.collapsed').forEach(function (el) {
    el.className = 'toggle-btn expanded';
  });
}

function collapseAll() {
  treeState.forEach(function (_, key) { treeState.set(key, key === 'root'); });
  document.querySelectorAll('.tree-children').forEach(function (el) {
    var parent = el.closest('.tree-node');
    if (parent && !parent.classList.contains('root')) {
      el.classList.add('collapsed');
    }
  });
  document.querySelectorAll('.toggle-btn.expanded').forEach(function (el) {
    var parent = el.closest('.tree-node');
    if (parent && !parent.classList.contains('root')) {
      el.className = 'toggle-btn collapsed';
    }
  });
}

// ── Selection ──

function selectElement(el) {
  var range = document.createRange();
  range.selectNodeContents(el);
  var sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}

// ── Copy & Toast ──

function copyAndToast(text, message) {
  copyToClipboard(text).then(function () {
    showToast(message);
  }).catch(function () {
    showToast('Copy failed', 'error');
  });
}

// ── Close ──

function closeViewer() {
  window.close();
}

// ── Clipboard (used by click-to-copy on leaf values) ──

function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }
  var textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  return new Promise(function (resolve, reject) {
    if (document.execCommand('copy')) {
      resolve();
    } else {
      reject(new Error('Copy failed'));
    }
    document.body.removeChild(textarea);
  });
}

// ── Tabs ──

function switchTab(tabName) {
  document.querySelectorAll('.tab').forEach(function (b) { b.classList.remove('active'); });
  document.querySelectorAll('.panel').forEach(function (p) { p.classList.remove('active'); });

  var activeBtn = document.querySelector('.tab[data-tab="' + tabName + '"]');
  var activePanel = document.getElementById(tabName + 'Tab');

  if (activeBtn) activeBtn.classList.add('active');
  if (activePanel) activePanel.classList.add('active');

  var query = document.getElementById('searchInput').value;
  if (query.trim()) {
    handleSearch(query);
  }
}

// ── Stats ──

function updateStats() {
  if (!jsonData || typeof jsonData !== 'object') return;
  var stats = document.getElementById('stats');

  if (Array.isArray(jsonData)) {
    var n = jsonData.length;
    stats.innerHTML = '<span class="stat-badge">Array</span> ' + n + ' item' + (n !== 1 ? 's' : '');
  } else {
    var n = Object.keys(jsonData).length;
    stats.innerHTML = '<span class="stat-badge">Object</span> ' + n + ' key' + (n !== 1 ? 's' : '');
  }
}

// ── Search ──

var searchMatches = [];
var currentMatchIndex = -1;

function textMatches(text, query) {
  if (matchExactEnabled) {
    var flags = matchCaseEnabled ? '' : 'i';
    var escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var regex = new RegExp('\\b' + escaped + '\\b', flags);
    return regex.test(text);
  }
  if (matchCaseEnabled) {
    return text.indexOf(query) !== -1;
  }
  return text.toLowerCase().indexOf(query.toLowerCase()) !== -1;
}

function getActiveTab() {
  var activeBtn = document.querySelector('.tab.active');
  return activeBtn ? activeBtn.dataset.tab : 'tree';
}

function handleSearch(query) {
  clearSearchHighlights();
  if (!query.trim()) return;

  searchMatches = [];

  if (getActiveTab() === 'tree') {
    searchTreeView(query);
  } else {
    searchFormattedView(query);
  }

  var countEl = document.getElementById('searchCount');
  document.getElementById('searchControls').classList.remove('hidden');
  countEl.classList.remove('hidden');

  if (searchMatches.length > 0) {
    currentMatchIndex = 0;
    updateMatchHighlight();
  } else {
    currentMatchIndex = -1;
    countEl.textContent = 'No matches';
  }
}

function searchTreeView(query) {
  document.querySelectorAll('.tree-node').forEach(function (node) {
    var keyEl = node.querySelector(':scope > .tree-key .key-name');
    var valueEl = node.querySelector(':scope > .tree-key .key-value');

    if (keyEl && textMatches(keyEl.textContent, query)) {
      keyEl.classList.add('search-highlight');
      searchMatches.push(keyEl);
      expandParents(node);
    }
    if (valueEl && textMatches(valueEl.textContent, query)) {
      valueEl.classList.add('search-highlight');
      searchMatches.push(valueEl);
      expandParents(node);
    }
  });
}

function searchFormattedView(query) {
  var lines = document.querySelectorAll('.fmt-line');
  var escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  var flags = matchCaseEnabled ? 'g' : 'gi';
  if (matchExactEnabled) {
    escaped = '\\b' + escaped + '\\b';
  }
  var regex = new RegExp(escaped, flags);

  lines.forEach(function (line) {
    var html = line.innerHTML;
    var textOnly = line.textContent;

    if (!regex.test(textOnly)) return;
    regex.lastIndex = 0;

    var newHtml = html.replace(/(<span[^>]*>)(.*?)(<\/span>)/g, function (full, open, content, close) {
      var replaced = content.replace(regex, function (m) {
        return '<mark class="search-highlight">' + m + '</mark>';
      });
      return open + replaced + close;
    });

    var remaining = newHtml.replace(/<span[^>]*>.*?<\/span>/g, '\x00');
    var parts = remaining.split('\x00');
    var spans = newHtml.match(/<span[^>]*>.*?<\/span>/g) || [];
    var rebuilt = '';
    for (var i = 0; i < parts.length; i++) {
      rebuilt += parts[i].replace(regex, function (m) {
        return '<mark class="search-highlight">' + m + '</mark>';
      });
      if (i < spans.length) rebuilt += spans[i];
    }

    line.innerHTML = rebuilt;

    line.querySelectorAll('mark.search-highlight').forEach(function (mark) {
      searchMatches.push(mark);
    });
  });
}

function navigateMatch(direction) {
  if (searchMatches.length === 0) return;
  currentMatchIndex = (currentMatchIndex + direction + searchMatches.length) % searchMatches.length;
  updateMatchHighlight();
}

function updateMatchHighlight() {
  document.querySelectorAll('.active-match').forEach(function (el) {
    el.classList.remove('active-match');
  });

  var el = searchMatches[currentMatchIndex];
  if (!el) return;

  el.classList.add('active-match');
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });

  var countEl = document.getElementById('searchCount');
  countEl.textContent = (currentMatchIndex + 1) + ' of ' + searchMatches.length;
}

function expandParents(node) {
  var el = node.parentElement;
  while (el) {
    if (el.classList.contains('tree-children') && el.classList.contains('collapsed')) {
      el.classList.remove('collapsed');
      var toggle = el.parentElement
        ? el.parentElement.querySelector(':scope > .tree-key .toggle-btn')
        : null;
      if (toggle) toggle.className = 'toggle-btn expanded';
      var path = el.parentElement ? el.parentElement.dataset.path : null;
      if (path) treeState.set(path, true);
    }
    el = el.parentElement;
  }
}

function clearSearchHighlights() {
  document.querySelectorAll('.search-highlight').forEach(function (el) {
    el.classList.remove('search-highlight');
    el.classList.remove('active-match');
  });
  document.querySelectorAll('mark.search-highlight').forEach(function (mark) {
    var parent = mark.parentNode;
    parent.replaceChild(document.createTextNode(mark.textContent), mark);
    parent.normalize();
  });
  searchMatches = [];
  currentMatchIndex = -1;
  document.getElementById('searchCount').classList.add('hidden');
  document.getElementById('searchControls').classList.add('hidden');
}

// ── Empty State ──

function showEmptyState() {
  var tree = document.getElementById('treeView');
  tree.innerHTML =
    '<div class="empty-state">' +
    '<div class="empty-state-icon">{ }</div>' +
    '<div class="empty-state-text">No JSON data loaded.<br>Select JSON text on a page, right-click, and choose "View JSON".</div>' +
    '</div>';
  switchTab('tree');
}

// ── Toast ──

var toastTimer = null;

function showToast(message, type) {
  var toast = document.getElementById('toast');
  var text = document.getElementById('toastText');

  clearTimeout(toastTimer);
  text.textContent = message;
  toast.className = 'toast is-visible' + (type ? ' ' + type : '');

  var duration = type === 'error' ? 5000 : 1500;
  toastTimer = setTimeout(function () {
    toast.classList.remove('is-visible');
  }, duration);
}
