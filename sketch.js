let video;
let step = 10; // 샘플 간격

// 감정 데이터 카운트
let totalCount = 0;
let warmCount = 0;   // Excited
let coolCount = 0;   // Calm
let darkCount = 0;   // Heavy
let vividCount = 0;  // Clear

function setup() {
  createCanvas(800, 600);
  pixelDensity(1);

  video = createCapture(VIDEO);
  video.size(320, 240);
  video.hide();

  colorMode(HSB, 255);
  noStroke();
}

function draw() {
  background(0, 0, 0, 30);  // 잔상 느낌

  video.loadPixels();
  if (video.pixels.length === 0) return;

  totalCount = 0;
  warmCount = 0;
  coolCount = 0;
  darkCount = 0;
  vividCount = 0;

  step = map(mouseX, 0, width, 63, 243);
  step = constrain(step, 6, 24);

  push();
  translate(width, 0);
  scale(-1, 1); // 거울 효과

  for (let y = 0; y < video.height; y += step) {
    for (let x = 0; x < video.width; x += step) {

      let index = (x + y * video.width) * 4;
      let r = video.pixels[index + 0];
      let g = video.pixels[index + 1];
      let b = video.pixels[index + 2];

      let bright = (r + g + b) / 2;
      let maxRGB = max(r, g, b);
      let minRGB = min(r, g, b);
      let satRGB = maxRGB - minRGB; // 채도

      totalCount++;

      if (bright < 80) darkCount++;
      if (bright >= 0) {
        if (r > g && r > b) warmCount++; // Excited
        if (b > r && b > g) coolCount++; // Calm
      }
      if (satRGB > 60 && bright > 100) vividCount++; // Clear

      let hue = map(x, 0, video.width, 0,455);
      let sat = map(satRGB, 0, 155, 80, 75);
      let val = map(bright, 0, 255, 80, 255);

      let size = map(bright, 0, 255, 2, step * 1.8);
      let alpha = map(bright, 0, 255, 60, 220);

      let drawX = map(x, 0, video.width, 0, width);
      let drawY = map(y, 0, video.height, 0, height);

      fill(hue, sat, val, alpha);
      ellipse(drawX, drawY, size, size);
    }
  }
  pop();

  drawEmotionHUD();
}

function drawEmotionHUD() {
  let calm = totalCount > 0 ? coolCount / totalCount : 0;
  let excited = totalCount > 0 ? warmCount / totalCount : 0;
  let heavy = totalCount > 0 ? darkCount / totalCount : 0;
  let clear = totalCount > 0 ? vividCount / totalCount : 0;

  resetMatrix();
  textAlign(LEFT, CENTER);
  textSize(14);

  let baseX = 20;
  let baseY = height - 170;
  let barWidthMax = 220;
  let barHeight = 18;
  let gap = 36;

  noStroke();
  fill(0, 180);
  rect(baseX - 10, baseY - 30, barWidthMax + 80, 160, 10);

  fill(255);
  textSize(16);
  text("Emotional Data", baseX, baseY - 50);

  textSize(13);
  drawEmotionBar(baseX, baseY + gap * 0, "Calm",   calm,   color(200, 40, 220));
  drawEmotionBar(baseX, baseY + gap * 1, "Excited", excited, color(10, 120, 240));
  drawEmotionBar(baseX, baseY + gap * 2, "Heavy",   heavy,   color(80, 90, 220));
  drawEmotionBar(baseX, baseY + gap * 3, "Clear",   clear,   color(150, 160, 240));
}

function drawEmotionBar(x, y, label, value, col) {
  let barWidthMax = 280;
  let barHeight = 18;

  fill(255, 40);
  rect(x, y - barHeight / 2, barWidthMax, barHeight, 10);

  let w = barWidthMax * constrain(value, 0, 1);
  fill(col);
  rect(x, y - barHeight / 2, w, barHeight, 6);

  fill(255);
  textAlign(LEFT, CENTER);
  text(label, x, y - 18);

  textAlign(RIGHT, CENTER);
  text(nf(value * 100, 2, 0) + "%", x + barWidthMax, y);
}
