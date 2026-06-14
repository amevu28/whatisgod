let qualities = [
  "peace",
  "love",
  "joy",
  "healing",
  "truth",
  "presence",
  "stillness",
  "the holy spirit",
  "wholeness",
  "forgiveness",
  "new perception",
  "awakening"
];

let userWords = [];

let palette = [
  "#D49E9C",
  "#C9A7BC",
  "#A4B1C8",
  "#DCC7B6",
  "#D576B5",
  "#C3A9A1",
  "#7F8E78",
  "#8A756B",
  "#E787C8",
  "#B68F78",
  "#C46F73",
  "#acd00aff"
];

let synth;

let wordNotes = {
  "peace": "G5",
  "love": "A5",
  "joy": "G5",
  "healing": "E5",
  "truth": "G5",
  "presence": "A5",
  "stillness": "G5",
  "the holy spirit": "E5",
  "wholeness": "D5",
  "forgiveness": "D5",
  "new perception": "B4",
  "awakening": "C5"
};

let notesForUserWords = [
  "G5",
  "A5",
  "G5",
  "E5",
  "D5",
  "D5",
  "B4",
  "C5"
];

let effects = [];
let points = [];

let triggerDelay = 220;
let minDragDistance = 90;

let lastTrigger = 0;
let lastSpawnX = 0;
let lastSpawnY = 0;

let currentFontSize = 24;

let maxPoints = 10;
let userWordChance = 0.5;

// nhỏ hơn = vệt lưu lâu hơn
// lớn hơn = vệt tan nhanh hơn
let fadeAlpha = 2;

let inputBox;
let submitButton;

function setup() {
  let canvas = createCanvas(windowWidth, windowHeight);
  canvas.style("position", "fixed");
  canvas.style("top", "0");
  canvas.style("left", "0");
  canvas.style("z-index", "1");
  canvas.style("pointer-events", "auto");

  clear();

  textAlign(CENTER, CENTER);

  synth = new p5.PolySynth();

  inputBox = document.getElementById("god-input");
  submitButton = document.getElementById("submit-button");

  submitButton.addEventListener("click", submitWord);

  inputBox.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      submitWord();
    }
  });
}

function draw() {
  fadeCanvasToTransparent();

  drawConnections();

  for (let i = effects.length - 1; i >= 0; i--) {
    effects[i].update();
    effects[i].display();

    if (effects[i].dead()) {
      effects.splice(i, 1);
    }
  }

  noStroke();
  fill("#8A7F7C");
  textSize(14);
  text("drag to reveal", width / 2, height - 40);
}

function fadeCanvasToTransparent() {
  drawingContext.save();

  drawingContext.globalCompositeOperation = "destination-out";

  noStroke();
  fill(0, 0, 0, fadeAlpha);
  rect(0, 0, width, height);

  drawingContext.restore();

  drawingContext.globalCompositeOperation = "source-over";
}

function submitWord() {
  let value = inputBox.value.trim();

  if (value === "") {
    return;
  }

  userWords.push(value.toLowerCase());
  inputBox.value = "";
}

function mousePressed() {
  if (isClickingInputPanel()) {
    return;
  }

  userStartAudio();

  currentFontSize = 24;

  spawn(mouseX, mouseY);

  lastTrigger = millis();
  lastSpawnX = mouseX;
  lastSpawnY = mouseY;
}

function mouseDragged() {
  if (isClickingInputPanel()) {
    return;
  }

  let distance = dist(mouseX, mouseY, lastSpawnX, lastSpawnY);
  let speed = dist(mouseX, mouseY, pmouseX, pmouseY);

  currentFontSize = map(speed, 0, 22, 22, 30, true);

  if (
    millis() - lastTrigger > triggerDelay &&
    distance > minDragDistance
  ) {
    spawn(mouseX, mouseY);

    lastTrigger = millis();
    lastSpawnX = mouseX;
    lastSpawnY = mouseY;
  }
}

function isClickingInputPanel() {
  return mouseY < 190;
}

function spawn(x, y) {
  let circleColor = random(palette);
  let word;

  if (userWords.length > 0 && random() < userWordChance) {
    word = random(userWords);
  } else {
    word = random(qualities);
  }

  playWordSound(word);

  effects.push(new BlurCircle(x, y, circleColor));
  effects.push(new GodWord(x, y, word, currentFontSize));

  points.push({
    x: x,
    y: y,
    color: circleColor,
    alpha: 150
  });

  if (points.length > maxPoints) {
    points.shift();
  }
}

function playWordSound(word) {
  let note;

  if (wordNotes[word]) {
    note = wordNotes[word];
  } else {
    note = getNoteFromUserWord(word);
  }

  let velocity = map(currentFontSize, 22, 30, 0.08, 0.22, true);
  let duration = map(currentFontSize, 22, 30, 0.8, 1.8, true);

  synth.play(note, velocity, 0, duration);
}

function getNoteFromUserWord(word) {
  let total = 0;

  for (let i = 0; i < word.length; i++) {
    total += word.charCodeAt(i);
  }

  let index = total % notesForUserWords.length;

  return notesForUserWords[index];
}

function drawConnections() {
  if (points.length < 2) {
    return;
  }

  noFill();

  for (let i = 1; i < points.length; i++) {
    let p1 = points[i - 1];
    let p2 = points[i];

    let lineColor = color(p2.color);
    lineColor.setAlpha(p2.alpha);

    stroke(lineColor);
    strokeWeight(0.1);

    drawingContext.shadowBlur = 8;
    drawingContext.shadowColor = p2.color;

    beginShape();

    for (let t = 0; t <= 1; t += 0.1) {
      let x = lerp(p1.x, p2.x, t);
      let y = lerp(p1.y, p2.y, t);

      x += random(-2, 2);
      y += random(-2, 2);

      curveVertex(x, y);
    }

    endShape();

    p1.alpha -= 0.4;
  }

  points[points.length - 1].alpha -= 0.7;
  points = points.filter(p => p.alpha > 0);

  drawingContext.shadowBlur = 0;
}

class BlurCircle {
  constructor(x, y, colorValue) {
    this.x = x;
    this.y = y;
    this.colorValue = colorValue;

    this.radius = 14;
    this.alpha = 220;
  }

  update() {
    this.radius += 1;
    this.alpha -= 2;
  }

  display() {
    noFill();

    let mainColor = color(this.colorValue);
    mainColor.setAlpha(this.alpha);

    drawingContext.shadowBlur = 90;
    drawingContext.shadowColor = this.colorValue;

    stroke(mainColor);
    strokeWeight(4);
    ellipse(this.x, this.y, this.radius);

    let outerColor = color(this.colorValue);
    outerColor.setAlpha(this.alpha * 0.22);

    stroke(outerColor);
    strokeWeight(14);
    ellipse(this.x, this.y, this.radius + 18);

    drawingContext.shadowBlur = 0;
  }

  dead() {
    return this.alpha <= 12;
  }
}

class GodWord {
  constructor(x, y, word, fontSize) {
    this.x = x;
    this.y = y;
    this.word = word;

    this.alpha = 255;
    this.size = fontSize;
    this.angle = random(-0.08, 0.08);
  }

  update() {
    this.y -= 0.1;
    this.alpha -= 1.7;
  }

  display() {
    push();

    translate(this.x, this.y);
    rotate(this.angle);

    let textColor = color("#2D1E14");
    textColor.setAlpha(this.alpha);

    drawingContext.shadowBlur = 1;
    drawingContext.shadowColor = "rgba(0,0,0,0.15)";

    noStroke();
    fill(textColor);
    textSize(this.size);
    text(this.word, 0, 0);

    drawingContext.shadowBlur = 0;

    pop();
  }

  dead() {
    return this.alpha <= 0;
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}