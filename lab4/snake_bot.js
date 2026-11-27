
// Автоматически сгенерировано из Lab4.ipynb. Требует snake_weights.js (W1, b1, W2, b2).
// MLP 11 -> 16 (ReLU) -> 3. Ожидает snake{x,y,dx,dy,cells:[{x,y}...],maxCells}, apple{x,y},
// глобальные grid и canvas.
var SNAKE_BOT = (function () {
  function mod(a, n) { return ((a % n) + n) % n; }

  function wrappedDelta(a, b, size) {
    var d = mod(b - a, size);
    return d <= size / 2 ? d : d - size;
  }

  function blockedSet(snake) {
    var cells = snake.cells, set = {};
    var body = cells.slice(1);
    if (cells.length >= snake.maxCells && body.length) body = body.slice(0, body.length - 1);
    for (var i = 0; i < body.length; i++) set[body[i].x + ',' + body[i].y] = true;
    return set;
  }

  function features(snake, apple, W_, H_) {
    var x = snake.x, y = snake.y, dx = snake.dx, dy = snake.dy;
    var blocked = blockedSet(snake);
    function danger(mx, my) { return blocked[mod(x + mx, W_) + ',' + mod(y + my, H_)] ? 1 : 0; }
    var fx = wrappedDelta(x, apple.x, W_), fy = wrappedDelta(y, apple.y, H_);
    return [
      danger(dx, dy), danger(-dy, dx), danger(dy, -dx),
      dx < 0 ? 1 : 0, dx > 0 ? 1 : 0, dy < 0 ? 1 : 0, dy > 0 ? 1 : 0,
      fx < 0 ? 1 : 0, fx > 0 ? 1 : 0, fy < 0 ? 1 : 0, fy > 0 ? 1 : 0
    ];
  }

  function forward(x) {
    var h = [], i, j, k, s;
    for (j = 0; j < b1.length; j++) {
      s = b1[j];
      for (i = 0; i < x.length; i++) s += x[i] * W1[i][j];
      h.push(s > 0 ? s : 0);
    }
    var out = [];
    for (k = 0; k < b2.length; k++) {
      s = b2[k];
      for (j = 0; j < h.length; j++) s += h[j] * W2[j][k];
      out.push(s);
    }
    return out;
  }

  // возвращает id действия 0..3 (0 влево, 1 вверх, 2 вправо, 3 вниз)
  function action(snake, apple, g, W_, H_) {
    var out = forward(features(snake, apple, W_, H_));
    var best = 0;
    for (var k = 1; k < out.length; k++) if (out[k] > out[best]) best = k;   // как np.argmax
    var moves = [[snake.dy, -snake.dx], [snake.dx, snake.dy], [-snake.dy, snake.dx]];
    var mx = moves[best][0], my = moves[best][1];
    if (mx < 0) return 0;
    if (my < 0) return 1;
    if (mx > 0) return 2;
    return 3;
  }

  return { action: action, features: features, forward: forward };
})();

function snakeBotAction(snake, apple) {
  return SNAKE_BOT.action(snake, apple, grid, canvas.width, canvas.height);
}
