const ctx = document.getElementById("game").getContext("2d");

class Bot {
  constructor(x, y, mass=40, speed=2, vision=100, age=0, efficiency=0.5) {
    this.x = x;
    this.y = y;
    this.mass = mass;
    this.radius = Math.sqrt(mass);
    this.baseSpeed = speed;
    this.visionRange = vision;
    this.efficiency = efficiency; // energy efficiency (0.1-0.9)

    this.age = age;
    this.maxAge = 3000 + Math.random()*2000; // increased random lifespan

    this.dirX = Math.random() - 0.5;
    this.dirY = Math.random() - 0.5;
    
    // Color based on traits
    this.color = this.calculateColor();
  }
  
  get speed() {
    return this.baseSpeed / (1 + this.mass * 0.05);
  }

  calculateColor() {
    // Red component based on speed (faster = more red)
    const r = Math.floor(this.baseSpeed * 60);
    // Green component based on efficiency (more efficient = more green)
    const g = Math.floor(this.efficiency * 255);
    // Blue component based on vision (better vision = more blue)
    const b = Math.floor(this.visionRange);
    return `rgb(${r}, ${g}, ${b})`;
  }

  update(foods, bots) {
    // Mass decay affected by efficiency (lower efficiency = higher mass loss)
    // Reduced decay rate for better survival chances
    const baseMassLoss = this.mass * 0.0002; // Reduced from 0.0005
    const adjustedMassLoss = baseMassLoss * (1.5 - this.efficiency);
    this.mass -= adjustedMassLoss;
    
    if (this.mass < 0) this.mass = 0;
    this.radius = Math.sqrt(this.mass);
    this.age++;

    // reproduction - lowered threshold and increased chance
    if (this.mass > 15 && Math.random() < 0.002) {
      this.clone(bots);
    }

    // look for nearest food
    let nearest = null;
    let nearestDist = this.visionRange;
    for (let food of foods) {
      let dx = food.x - this.x;
      let dy = food.y - this.y;
      let dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = food;
      }
    }

    if (nearest) {
      // move towards food
      let dx = nearest.x - this.x;
      let dy = nearest.y - this.y;
      let length = Math.sqrt(dx*dx + dy*dy);
      this.dirX = dx / length;
      this.dirY = dy / length;
    } else {
      // wander randomly
      if (Math.random() < 0.02) {
        this.dirX = Math.random() - 0.5;
        this.dirY = Math.random() - 0.5;
      }
    }

    // move
    this.x += this.dirX * this.speed;
    this.y += this.dirY * this.speed;

    // keep inside bounds
    this.x = Math.max(this.radius, Math.min(800 - this.radius, this.x));
    this.y = Math.max(this.radius, Math.min(600 - this.radius, this.y));
  }

  clone(bots) {
    const childMass = this.mass / 2;
    this.mass = childMass; // parent loses half its mass

    // mutation - each trait can mutate slightly
    const newSpeed = this.baseSpeed * (1 + (Math.random()-0.5) * 0.2);
    const newVision = this.visionRange * (1 + (Math.random()-0.5) * 0.2);
    
    // Efficiency mutation with constraints
    let newEfficiency = this.efficiency * (1 + (Math.random()-0.5) * 0.2);
    newEfficiency = Math.max(0.1, Math.min(0.9, newEfficiency)); // Keep between 0.1 and 0.9
    
    bots.push(new Bot(
      this.x + 10, 
      this.y + 10, 
      childMass, 
      newSpeed, 
      newVision, 
      0, // age
      newEfficiency
    ));
  }

  isDead() {
    return this.mass <= 0 || this.age > this.maxAge;
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI*2);
    ctx.fillStyle = this.color;
    ctx.fill();

    // vision (debug)
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.visionRange, 0, Math.PI*2);
    ctx.strokeStyle = "rgba(0,0,255,0.1)";
    ctx.stroke();
  }
}

class Food {
  constructor(x, y, value=3) { // Increased default value from 2 to 3
    this.x = x;
    this.y = y;
    this.radius = 3;
    this.value = value;
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI*2);
    ctx.fillStyle = "green";
    ctx.fill();
  }
}

// Create bots with equal counts of each type
let bots = [];
const totalBots = 32; // 8 of each type (fast, efficient, perceptive, balanced)
const botsPerType = totalBots / 4;

// Timer for periodic culling of poor performers
let lastCullTime = Date.now();
let cullInterval = 3 * 60 * 1000; // 3 minutes in milliseconds
let cullAnnounceTime = null; // For displaying announcement

// Create fast bots (high speed, medium-low efficiency, medium-low vision)
for (let i = 0; i < botsPerType; i++) {
  const x = Math.random() * 800;
  const y = Math.random() * 600;
  const mass = 40 + Math.random() * 20; // Increased starting mass
  const speed = 2.5 + Math.random() * 0.5; // High speed
  const vision = 60 + Math.random() * 30;  // Medium-low vision
  const efficiency = 0.2 + Math.random() * 0.3; // Medium-low efficiency
  
  bots.push(new Bot(x, y, mass, speed, vision, 0, efficiency));
}

// Create efficient bots (low-medium speed, high efficiency, medium-low vision)
for (let i = 0; i < botsPerType; i++) {
  const x = Math.random() * 800;
  const y = Math.random() * 600;
  const mass = 40 + Math.random() * 20; // Increased starting mass
  const speed = 1.2 + Math.random() * 0.5; // Low-medium speed
  const vision = 60 + Math.random() * 30;  // Medium-low vision
  const efficiency = 0.7 + Math.random() * 0.2; // High efficiency
  
  bots.push(new Bot(x, y, mass, speed, vision, 0, efficiency));
}

// Create perceptive bots (medium speed, medium efficiency, high vision)
for (let i = 0; i < botsPerType; i++) {
  const x = Math.random() * 800;
  const y = Math.random() * 600;
  const mass = 40 + Math.random() * 20; // Increased starting mass
  const speed = 1.7 + Math.random() * 0.5; // Medium speed
  const vision = 100 + Math.random() * 20; // High vision
  const efficiency = 0.4 + Math.random() * 0.3; // Medium efficiency
  
  bots.push(new Bot(x, y, mass, speed, vision, 0, efficiency));
}

// Create balanced bots (medium in all traits)
for (let i = 0; i < botsPerType; i++) {
  const x = Math.random() * 800;
  const y = Math.random() * 600;
  const mass = 40 + Math.random() * 20; // Increased starting mass
  const speed = 1.8 + Math.random() * 0.4; // Medium speed
  const vision = 80 + Math.random() * 20;  // Medium vision
  const efficiency = 0.4 + Math.random() * 0.2; // Medium efficiency
  
  bots.push(new Bot(x, y, mass, speed, vision, 0, efficiency));
}
let foods = [];

// random food generator - increased spawn rate
setInterval(() => {
  foods.push(new Food(Math.random()*800, Math.random()*600));
}, 1000); // Reduced from 2000ms to 1000ms

// Add initial food to give bots a better start
for (let i = 0; i < 50; i++) {
  foods.push(new Food(Math.random()*800, Math.random()*600));
}

// Function to categorize bots by their dominant trait
function categorizeBots(bots) {
  const categories = {
    fast: 0,       // Speed-dominant bots
    efficient: 0,  // Efficiency-dominant bots
    perceptive: 0, // Vision-dominant bots
    balanced: 0    // No dominant trait
  };
  
  let highestMass = 0;
  let totalBots = bots.length;
  
  bots.forEach(bot => {
    // Track highest mass
    if (bot.mass > highestMass) {
      highestMass = bot.mass;
    }
    
    // Normalize traits to compare them
    const speedNorm = bot.baseSpeed / 3;           // Assuming max speed ~3
    const efficiencyNorm = bot.efficiency / 0.9;   // Max efficiency 0.9
    const visionNorm = bot.visionRange / 120;      // Assuming max vision ~120
    
    // Determine dominant trait
    // Calculate how much each trait dominates the others
    const speedDominance = speedNorm - Math.max(efficiencyNorm, visionNorm);
    const efficiencyDominance = efficiencyNorm - Math.max(speedNorm, visionNorm);
    const visionDominance = visionNorm - Math.max(speedNorm, efficiencyNorm);
    
    // A trait is dominant if it exceeds others by at least 0.15 (15%)
    const dominanceThreshold = 0.15;
    
    if (speedDominance > dominanceThreshold) {
      categories.fast++;
    } else if (efficiencyDominance > dominanceThreshold) {
      categories.efficient++;
    } else if (visionDominance > dominanceThreshold) {
      categories.perceptive++;
    } else {
      // If no trait dominates by the threshold, it's balanced
      categories.balanced++;
    }
  });
  
  return { categories, highestMass, totalBots };
}

// Function to cull poor-performing bots
function cullPoorPerformers() {
  if (bots.length <= 5) return; // Don't cull if too few bots
  
  // Sort bots by mass (poor performers have less mass)
  bots.sort((a, b) => a.mass - b.mass);
  
  // Remove the bottom half
  const halfCount = Math.floor(bots.length / 2);
  const culledBots = bots.splice(0, halfCount);
  
  // Turn culled bots into food
  culledBots.forEach(bot => {
    foods.push(new Food(bot.x, bot.y, 3));
  });
  
  // Set time for next cull
  lastCullTime = Date.now();
  
  // Set announcement time
  cullAnnounceTime = Date.now();
  
  console.log(`Culled ${halfCount} poor-performing bots`);
}

function update() {
  ctx.clearRect(0,0,800,600);
  
  // Check if it's time to cull poor performers
  const currentTime = Date.now();
  if (currentTime - lastCullTime >= cullInterval) {
    cullPoorPerformers();
  }

  bots.forEach(bot => {
    bot.update(foods, bots);
    bot.draw();

    // check food collisions
    foods = foods.filter(food => {
      const dx = bot.x - food.x;
      const dy = bot.y - food.y;
      if (Math.sqrt(dx*dx + dy*dy) < bot.radius + food.radius) {
        bot.mass += food.value;
        bot.radius = Math.sqrt(bot.mass);
        return false; // eaten
      }
      return true;
    });
  });

  // handle dead bots -> turn into food
  bots = bots.filter(bot => {
    if (bot.isDead()) {
      foods.push(new Food(bot.x, bot.y, 3)); // dead bot becomes food
      return false;
    }
    return true;
  });

  // draw food
  foods.forEach(food => food.draw());
  
  // Display statistics
  const stats = categorizeBots(bots);
  displayStats(stats);

  requestAnimationFrame(update);
}

// Function to display statistics on the canvas
function displayStats(stats) {
  ctx.fillStyle = "black";
  ctx.font = "14px Arial";
  
  // Display bot counts by type
  ctx.fillText(`Total Bots: ${stats.totalBots}`, 10, 20);
  ctx.fillText(`Highest Mass: ${stats.highestMass.toFixed(1)}`, 10, 40);
  ctx.fillText(`Food Count: ${foods.length}`, 10, 60);
  
  // Display bot types with color coding
  ctx.fillStyle = "rgb(200, 50, 50)";
  ctx.fillText(`Fast: ${stats.categories.fast}`, 10, 90);
  
  ctx.fillStyle = "rgb(50, 200, 50)";
  ctx.fillText(`Efficient: ${stats.categories.efficient}`, 10, 110);
  
  ctx.fillStyle = "rgb(50, 50, 200)";
  ctx.fillText(`Perceptive: ${stats.categories.perceptive}`, 10, 130);
  
  ctx.fillStyle = "rgb(150, 150, 150)";
  ctx.fillText(`Balanced: ${stats.categories.balanced}`, 10, 150);
  
  // Display selected bot info
  if (selectedBot) {
    ctx.fillStyle = "black";
    ctx.fillText("Selected Bot:", 10, 180);
    ctx.fillText(`Mass: ${selectedBot.mass.toFixed(1)}`, 20, 200);
    ctx.fillText(`Speed: ${selectedBot.baseSpeed.toFixed(2)}`, 20, 220);
    ctx.fillText(`Efficiency: ${selectedBot.efficiency.toFixed(2)}`, 20, 240);
    ctx.fillText(`Vision: ${selectedBot.visionRange.toFixed(0)}`, 20, 260);
    ctx.fillText(`Age: ${selectedBot.age}/${selectedBot.maxAge.toFixed(0)}`, 20, 280);
    
    // Highlight selected bot
    ctx.beginPath();
    ctx.arc(selectedBot.x, selectedBot.y, selectedBot.radius + 5, 0, Math.PI*2);
    ctx.strokeStyle = "yellow";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  
  // Instructions
  ctx.fillStyle = "black";
  ctx.fillText("Click: Add food", 650, 20);
  ctx.fillText("Click on bot: Select", 650, 40);
  ctx.fillText("F: Food shower", 650, 60);
  ctx.fillText("B: Add 5 random bots", 650, 80);
  ctx.fillText("C: Clone selected bot", 650, 100);
  ctx.fillText("D: Disaster (remove half food)", 650, 120);
  ctx.fillText("M: Mutate selected bot", 650, 140);
  
  // Show time until next cull
  const timeUntilCull = Math.max(0, cullInterval - (Date.now() - lastCullTime));
  const minutesLeft = Math.floor(timeUntilCull / 60000);
  const secondsLeft = Math.floor((timeUntilCull % 60000) / 1000);
  ctx.fillText(`Next cull: ${minutesLeft}:${secondsLeft.toString().padStart(2, '0')}`, 650, 170);
  
  // Show culling announcement
  if (cullAnnounceTime && Date.now() - cullAnnounceTime < 3000) {
    ctx.fillStyle = "red";
    ctx.font = "bold 24px Arial";
    ctx.fillText("CULLING: Bottom 50% eliminated!", 200, 300);
  }
}

// Add user interaction - click to add food
document.getElementById("game").addEventListener("click", (event) => {
  const rect = event.target.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  
  // Create special high-value food where user clicks
  foods.push(new Food(x, y, 5));
});

// Add ability to select a bot by clicking near it
let selectedBot = null;

// Add keyboard controls
document.addEventListener("keydown", (event) => {
  switch(event.key.toLowerCase()) {
    case 'f': // Food shower - add many food items
      for (let i = 0; i < 20; i++) {
        foods.push(new Food(Math.random()*800, Math.random()*600, 3));
      }
      break;
      
    case 'b': // Add 5 random bots
      for (let i = 0; i < 5; i++) {
        const x = Math.random() * 800;
        const y = Math.random() * 600;
        const mass = 40 + Math.random() * 20;
        const speed = 1.5 + Math.random();
        const vision = 80 + Math.random() * 40;
        const efficiency = 0.1 + Math.random() * 0.8;
        bots.push(new Bot(x, y, mass, speed, vision, 0, efficiency));
      }
      break;
      
    case 'c': // Clone selected bot
      if (selectedBot) {
        selectedBot.clone(bots);
      }
      break;
      
    case 'd': // Disaster - remove half the food
      foods = foods.filter((_, index) => index % 2 === 0);
      break;
      
    case 'm': // Mutate selected bot
      if (selectedBot) {
        // Apply random mutations to the selected bot
        selectedBot.baseSpeed *= (1 + (Math.random()-0.5) * 0.4);
        selectedBot.visionRange *= (1 + (Math.random()-0.5) * 0.4);
        selectedBot.efficiency = Math.max(0.1, Math.min(0.9, 
          selectedBot.efficiency * (1 + (Math.random()-0.5) * 0.4)
        ));
        // Update color based on new traits
        selectedBot.color = selectedBot.calculateColor();
      }
      break;
      
    case 'x': // Manual culling (hidden feature)
      cullPoorPerformers();
      break;
  }
});

document.getElementById("game").addEventListener("mousedown", (event) => {
  const rect = event.target.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  
  // Find closest bot
  let closestBot = null;
  let closestDist = 50; // Max selection distance
  
  bots.forEach(bot => {
    const dx = bot.x - x;
    const dy = bot.y - y;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if (dist < closestDist) {
      closestDist = dist;
      closestBot = bot;
    }
  });
  
  selectedBot = closestBot;
});

update();