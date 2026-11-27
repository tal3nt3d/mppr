var SNAKE_BOT = (function () {
  var SPACE_DEPTH = 5;
  var SPACE_MAX = 2 * SPACE_DEPTH * SPACE_DEPTH + 2 * SPACE_DEPTH;

  function mod(a, n) { return ((a % n) + n) % n; }

  function torusDist(x1, y1, x2, y2, g, W_, H_) {
    var cols = W_ / g, rows = H_ / g;
    var dx = Math.abs(x2 - x1) / g, dy = Math.abs(y2 - y1) / g;
    return Math.min(dx, cols - dx) + Math.min(dy, rows - dy);
  }

  function blockedSet(snake) {
    var cells = snake.cells, set = {};
    var body = cells.slice(1);
    if (cells.length >= snake.maxCells && body.length) body = body.slice(0, body.length - 1);
    for (var i = 0; i < body.length; i++) set[body[i].x + ',' + body[i].y] = true;
    return set;
  }

  function freeSpace(sx, sy, blocked, g, W_, H_) {
    var seen = {}; seen[sx + ',' + sy] = true;
    var q = [[sx, sy, 0]], head = 0, n = 0;
    var dirs = [[g, 0], [-g, 0], [0, g], [0, -g]];
    while (head < q.length) {
      var cur = q[head++];
      if (cur[2] >= SPACE_DEPTH) continue;
      for (var i = 0; i < 4; i++) {
        var nx = mod(cur[0] + dirs[i][0], W_), ny = mod(cur[1] + dirs[i][1], H_);
        var key = nx + ',' + ny;
        if (seen[key] || blocked[key]) continue;
        seen[key] = true; n++;
        q.push([nx, ny, cur[2] + 1]);
      }
    }
    return n / SPACE_MAX;
  }

  // ���������� id �������� 0..3 (0 �����, 1 �����, 2 ������, 3 ����)
  function action(snake, apple, w, g, W_, H_) {
    var moves = [[snake.dx, snake.dy], [snake.dy, -snake.dx], [-snake.dy, snake.dx]];
    var blocked = blockedSet(snake);
    var cur = torusDist(snake.x, snake.y, apple.x, apple.y, g, W_, H_);
    var best = -Infinity, bestK = 0;
    for (var k = 0; k < 3; k++) {
      var nx = mod(snake.x + moves[k][0], W_), ny = mod(snake.y + moves[k][1], H_);
      var nd = torusDist(nx, ny, apple.x, apple.y, g, W_, H_);
      var danger = blocked[nx + ',' + ny] ? 1 : 0;
      var f = [cur - nd, nd === 0 ? 1 : 0, danger,
               danger ? 0 : freeSpace(nx, ny, blocked, g, W_, H_)];
      var s = 0;
      for (var j = 0; j < f.length; j++) s += f[j] * w[j];
      if (s > best) { best = s; bestK = k; }   // ��� ��������� ��������� ������� ������, ��� argmax � numpy
    }
    var mx = moves[bestK][0], my = moves[bestK][1];
    if (mx < 0) return 0;
    if (my < 0) return 1;
    if (mx > 0) return 2;
    return 3;
  }

  return { action: action };
})();

function snakeBotAction(snake, apple) {
  return SNAKE_BOT.action(snake, apple, W, grid, canvas.width, canvas.height);
}
