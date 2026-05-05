const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']); // Forces use of Google DNS
const puppeteer = require('puppeteer');
const { MongoClient } = require('mongodb');

// Configuration
const MONGO_URI = "mongodb://alexgudde0_db_user:HBRidX5Ipoxmv96c@ac-omkxrjv-shard-00-00.uopaoy7.mongodb.net:27017,ac-omkxrjv-shard-00-01.uopaoy7.mongodb.net:27017,ac-omkxrjv-shard-00-02.uopaoy7.mongodb.net:27017/hive?ssl=true&replicaSet=atlas-hive-shard-0&authSource=admin&retryWrites=true&w=majority";
const USER_EMAIL = "alexgudde0@gmail.com";
const DB_NAME = "hive";

async function startAgent() {
    console.log("🚀 Starting Olderfall AI Agent...");
    
    // TEMPORARY: Bypass MongoDB to allow the game to start
    /*
    const client = new MongoClient(MONGO_URI);
    await client.connect();
    const db = client.db(DB_NAME);
    console.log("✅ Connected to MongoDB.");
    */
    const db = null; // Placeholder so the rest of the script doesn't break

    // ... [Rest of your Puppeteer code] ...
}


async function collectAllRewards(page) {
    console.log("🎁 Checking Missions and Battlepass...");
    const rewardRoutes = ['/missions', '/season'];
    
    for (const route of rewardRoutes) {
        await page.goto(`https://olderfall.com${route}`);
        await page.waitForTimeout(2000); // Wait for animations
        
        const claimButtons = await page.$$('button:has-text("Claim")');
        if (claimButtons.length > 0) {
            for (let btn of claimButtons) {
                await btn.click();
                console.log(`Claimed reward on ${route}`);
                await page.waitForTimeout(500);
            }
        }
    }
}

async function runStrategicBattle(page, db) {
    console.log("⚔️ Heading to the Tower...");
    await page.goto('https://olderfall.comtower');
    await page.waitForSelector('.enemy-card');

    // 1. Detect if it's Day or Night (Vampires +5% at Night, Elves +5% at Day)
    const isNight = await page.evaluate(() => document.body.classList.contains('night-theme') || !!document.querySelector('.night-icon'));
    
    // 2. Scrape Enemy Data
    const enemies = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('.enemy-card')).map(card => ({
            name: card.querySelector('.enemy-name')?.innerText || "Unknown",
            power: parseInt(card.querySelector('.power-val')?.innerText || "0"),
            faction: card.querySelector('.faction-icon')?.getAttribute('alt') || "Neutral",
            id: card.getAttribute('id') // or a unique identifier
        }));
    });

    // 3. Victory Probability Logic
    // We calculate "Threat Level". Lower = Better for us.
    const scoredEnemies = enemies.map(e => {
        let threat = e.power;
        if (e.faction === 'Vampire' && isNight) threat *= 1.05;
        if (e.faction === 'Elf' && !isNight) threat *= 1.05;
        return { ...e, threat };
    });

    // Sort by lowest threat
    scoredEnemies.sort((a, b) => a.threat - b.threat);
    const target = scoredEnemies[0];

    console.log(`🎯 Target Selected: ${target.name} (Effective Threat: ${target.threat.toFixed(1)})`);

    // 4. Click Battle
    const targetSelector = `.enemy-card:has-text("${target.name}") button.battle-btn`;
    await page.click(targetSelector);

    // 5. Log to Mongo
    await db.collection('battle_history').insertOne({
        player: USER_EMAIL,
        target: target.name,
        targetPower: target.power,
        threatLevel: target.threat,
        isNight: isNight,
        timestamp: new Date()
    });
    
    console.log("✅ Battle initiated and logged to MongoDB.");
}

startAgent();
