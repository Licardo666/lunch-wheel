const defaultFoods = [
  "麻辣烫",
  "黄焖鸡",
  "螺蛳粉",
  "米线",
  "炒饭",
  "盖浇饭",
  "沙县小吃",
  "兰州拉面",
  "饺子",
  "汉堡",
  "寿司",
  "冒菜",
  "酸菜鱼",
  "烤肉饭",
  "云吞面"
];

const gentleMessages = [
  "好好吃饭，不许随便糊弄自己。",
  "今天也要照顾好自己的胃。",
  "吃完饭休息一下，下午别太累。",
  "不知道吃什么的时候，就让转盘替你决定。",
  "要吃热乎一点，心情也会跟着变软。",
  "认真吃饭的人，今天也很可爱。"
];

const wheelColors = ["#ff8fa6", "#ffc58a", "#9bd8c1", "#c8b5ff", "#ffe08a", "#ffa6d1"];
const storageKey = "lunch-wheel-for-her-menu";

const canvas = document.querySelector("#wheelCanvas");
const ctx = canvas.getContext("2d");
const spinBtn = document.querySelector("#spinBtn");
const editBtn = document.querySelector("#editBtn");
const resetBtn = document.querySelector("#resetBtn");
const editorPanel = document.querySelector("#editorPanel");
const closeEditorBtn = document.querySelector("#closeEditorBtn");
const addForm = document.querySelector("#addForm");
const foodInput = document.querySelector("#foodInput");
const menuList = document.querySelector("#menuList");
const resultModal = document.querySelector("#resultModal");
const resultFood = document.querySelector("#resultFood");
const surpriseText = document.querySelector("#surpriseText");
const spinAgainBtn = document.querySelector("#spinAgainBtn");
const closeModalBtn = document.querySelector("#closeModalBtn");

let foods = loadFoods();
let rotation = 0;
let isSpinning = false;

function loadFoods() {
  try {
    const savedFoods = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(savedFoods) && savedFoods.length >= 2) {
      return savedFoods;
    }
  } catch (error) {
    console.warn("读取菜单失败，使用默认菜单。", error);
  }
  return [...defaultFoods];
}

function saveFoods() {
  localStorage.setItem(storageKey, JSON.stringify(foods));
}

function drawWheel() {
  const size = canvas.width;
  const center = size / 2;
  const radius = size * 0.45;
  const segmentAngle = (Math.PI * 2) / foods.length;

  ctx.clearRect(0, 0, size, size);

  foods.forEach((food, index) => {
    const start = index * segmentAngle - Math.PI / 2;
    const end = start + segmentAngle;

    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.arc(center, center, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = wheelColors[index % wheelColors.length];
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
    ctx.lineWidth = 5;
    ctx.stroke();

    drawFoodLabel(food, start + segmentAngle / 2, radius, center);
  });

  // 外圈和中心圆让转盘更像一个完整的小玩具。
  ctx.beginPath();
  ctx.arc(center, center, radius, 0, Math.PI * 2);
  ctx.lineWidth = 14;
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(center, center, radius * 0.18, 0, Math.PI * 2);
  ctx.fillStyle = "#fff8fb";
  ctx.fill();
}

function drawFoodLabel(food, angle, radius, center) {
  const label = food.length > 5 ? `${food.slice(0, 5)}…` : food;

  ctx.save();
  ctx.translate(center, center);
  ctx.rotate(angle);
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 28px Microsoft YaHei, PingFang SC, sans-serif";
  ctx.shadowColor = "rgba(96, 43, 58, 0.2)";
  ctx.shadowBlur = 4;
  ctx.fillText(label, radius - 28, 0);
  ctx.restore();
}

function renderMenu() {
  menuList.innerHTML = "";

  foods.forEach((food, index) => {
    const item = document.createElement("div");
    item.className = "menu-item";

    const name = document.createElement("span");
    name.textContent = food;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.textContent = "×";
    removeBtn.setAttribute("aria-label", `删除${food}`);
    removeBtn.addEventListener("click", () => removeFood(index));

    item.append(name, removeBtn);
    menuList.appendChild(item);
  });
}

function addFood(food) {
  const cleanFood = food.trim();
  if (!cleanFood || foods.includes(cleanFood)) {
    return;
  }

  foods.push(cleanFood);
  saveFoods();
  drawWheel();
  renderMenu();
}

function removeFood(index) {
  if (foods.length <= 2) {
    alert("至少留两个选项，转盘才转得起来。");
    return;
  }

  foods.splice(index, 1);
  saveFoods();
  drawWheel();
  renderMenu();
}

function resetFoods() {
  foods = [...defaultFoods];
  saveFoods();
  drawWheel();
  renderMenu();
}

function randomIndex(max) {
  return Math.floor(Math.random() * max);
}

function spinWheel() {
  if (isSpinning || foods.length < 2) {
    return;
  }

  const selectedIndex = randomIndex(foods.length);
  const segmentDegree = 360 / foods.length;
  const selectedCenterDegree = selectedIndex * segmentDegree + segmentDegree / 2;
  const extraRounds = 5 + randomIndex(3);
  const finalDegree = extraRounds * 360 + 360 - selectedCenterDegree;

  isSpinning = true;
  spinBtn.disabled = true;
  resultModal.hidden = true;

  rotation += finalDegree - (rotation % 360);
  canvas.style.transform = `rotate(${rotation}deg)`;

  window.setTimeout(() => {
    showResult(foods[selectedIndex]);
    isSpinning = false;
    spinBtn.disabled = false;
  }, 4600);
}

function showResult(food) {
  resultFood.textContent = food;
  surpriseText.textContent = gentleMessages[randomIndex(gentleMessages.length)];
  resultModal.hidden = false;
}

function closeResult() {
  resultModal.hidden = true;
}

editBtn.addEventListener("click", () => {
  editorPanel.hidden = !editorPanel.hidden;
  if (!editorPanel.hidden) {
    foodInput.focus();
  }
});

closeEditorBtn.addEventListener("click", () => {
  editorPanel.hidden = true;
});

addForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addFood(foodInput.value);
  foodInput.value = "";
});

resetBtn.addEventListener("click", resetFoods);
spinBtn.addEventListener("click", spinWheel);
spinAgainBtn.addEventListener("click", () => {
  closeResult();
  spinWheel();
});
closeModalBtn.addEventListener("click", closeResult);

resultModal.addEventListener("click", (event) => {
  if (event.target.dataset.close) {
    closeResult();
  }
});

drawWheel();
renderMenu();
