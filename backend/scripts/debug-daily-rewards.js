const { User, UserStreak, DailyReward } = require('../modules/database/models');
const { Op } = require('sequelize');

/**
 * Полный набор инструментов для отладки Daily Rewards
 * 
 * Использование:
 * node backend/scripts/debug-daily-rewards.js [команда] [параметры]
 * 
 * Примеры:
 * node backend/scripts/debug-daily-rewards.js reset h8glitz
 * node backend/scripts/debug-daily-rewards.js skip-day h8glitz
 * node backend/scripts/debug-daily-rewards.js set-streak h8glitz 20
 * node backend/scripts/debug-daily-rewards.js simulate-forgive h8glitz
 * node backend/scripts/debug-daily-rewards.js set-last-checkin h8glitz 2024-11-17
 */

const commands = {
  // Полный сброс пользователя
  async reset(username) {
    const user = await User.findOne({ where: { username } });
    if (!user) {
      console.log(`❌ User ${username} not found`);
      return;
    }
    
    await UserStreak.destroy({ where: { user_id: user.id } });
    console.log(`✅ Reset all data for ${username}`);
    console.log('📝 User will see reward selection on next login');
  },

  // Пропустить день (установить last_checkin на вчера)
  async 'skip-day'(username) {
    const user = await User.findOne({ where: { username } });
    if (!user) {
      console.log(`❌ User ${username} not found`);
      return;
    }
    
    const streak = await UserStreak.findOne({ where: { user_id: user.id } });
    if (!streak) {
      console.log(`❌ No streak found for ${username}`);
      return;
    }
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(12, 0, 0, 0);
    
    await streak.update({ last_checkin: yesterday });
    console.log(`✅ Set last check-in to yesterday for ${username}`);
    console.log(`📅 Last check-in: ${yesterday.toISOString()}`);
    console.log(`🎯 User can check-in again today`);
  },

  // Пропустить несколько дней
  async 'skip-days'(username, days) {
    const daysToSkip = parseInt(days) || 2;
    const user = await User.findOne({ where: { username } });
    if (!user) {
      console.log(`❌ User ${username} not found`);
      return;
    }
    
    const streak = await UserStreak.findOne({ where: { user_id: user.id } });
    if (!streak) {
      console.log(`❌ No streak found for ${username}`);
      return;
    }
    
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - daysToSkip);
    pastDate.setHours(12, 0, 0, 0);
    
    await streak.update({ last_checkin: pastDate });
    console.log(`✅ Set last check-in to ${daysToSkip} days ago for ${username}`);
    console.log(`📅 Last check-in: ${pastDate.toISOString()}`);
    console.log(`⚠️  Streak will be reset on next check-in (missed ${daysToSkip} days)`);
  },

  // Установить конкретный стрик
  async 'set-streak'(username, days) {
    const targetDays = parseInt(days) || 1;
    const user = await User.findOne({ where: { username } });
    if (!user) {
      console.log(`❌ User ${username} not found`);
      return;
    }
    
    let streak = await UserStreak.findOne({ 
      where: { user_id: user.id },
      include: [DailyReward]
    });
    
    if (!streak) {
      console.log(`❌ No streak found for ${username}. User needs to select reward first.`);
      return;
    }
    
    await streak.update({ 
      current_streak: targetDays,
      last_checkin: new Date()
    });
    
    console.log(`✅ Set streak to ${targetDays} days for ${username}`);
    if (streak.DailyReward) {
      const remaining = streak.DailyReward.days_required - targetDays;
      console.log(`🎯 Goal: ${streak.DailyReward.days_required} days (${remaining} days remaining)`);
      
      if (remaining <= 1) {
        console.log(`🎉 User will receive reward on next check-in!`);
      }
    }
  },

  // Симулировать использование прощения
  async 'simulate-forgive'(username) {
    const user = await User.findOne({ where: { username } });
    if (!user) {
      console.log(`❌ User ${username} not found`);
      return;
    }
    
    const streak = await UserStreak.findOne({ where: { user_id: user.id } });
    if (!streak) {
      console.log(`❌ No streak found for ${username}`);
      return;
    }
    
    // Установить last_checkin на 2 дня назад и forgive_used = false
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    twoDaysAgo.setHours(12, 0, 0, 0);
    
    await streak.update({ 
      last_checkin: twoDaysAgo,
      forgive_used: false 
    });
    
    console.log(`✅ Set up forgiveness scenario for ${username}`);
    console.log(`📅 Last check-in: 2 days ago`);
    console.log(`💔 Forgiveness available: YES`);
    console.log(`➡️  On next check-in: streak will continue, forgiveness will be used`);
  },

  // Установить что прощение уже использовано
  async 'use-forgive'(username) {
    const user = await User.findOne({ where: { username } });
    if (!user) {
      console.log(`❌ User ${username} not found`);
      return;
    }
    
    const streak = await UserStreak.findOne({ where: { user_id: user.id } });
    if (!streak) {
      console.log(`❌ No streak found for ${username}`);
      return;
    }
    
    await streak.update({ forgive_used: true });
    console.log(`✅ Marked forgiveness as USED for ${username}`);
    console.log(`💔 If user misses a day now, streak will reset`);
  },

  // Установить конкретную дату последнего check-in
  async 'set-last-checkin'(username, date) {
    const user = await User.findOne({ where: { username } });
    if (!user) {
      console.log(`❌ User ${username} not found`);
      return;
    }
    
    const streak = await UserStreak.findOne({ where: { user_id: user.id } });
    if (!streak) {
      console.log(`❌ No streak found for ${username}`);
      return;
    }
    
    const targetDate = new Date(date);
    targetDate.setHours(12, 0, 0, 0);
    
    await streak.update({ last_checkin: targetDate });
    console.log(`✅ Set last check-in to ${targetDate.toLocaleDateString()} for ${username}`);
    
    const daysSince = Math.floor((new Date() - targetDate) / (1000 * 60 * 60 * 24));
    console.log(`📅 That was ${daysSince} days ago`);
    
    if (daysSince === 0) {
      console.log(`✅ User already checked in today`);
    } else if (daysSince === 1) {
      console.log(`✅ User can check-in today (streak continues)`);
    } else if (daysSince === 2 && !streak.forgive_used) {
      console.log(`⚠️  User missed 1 day - forgiveness will be used`);
    } else {
      console.log(`❌ User missed ${daysSince - 1} days - streak will reset`);
    }
  },

  // Показать текущий статус пользователя
  async status(username) {
    const user = await User.findOne({ where: { username } });
    if (!user) {
      console.log(`❌ User ${username} not found`);
      return;
    }
    
    const streak = await UserStreak.findOne({ 
      where: { user_id: user.id },
      include: [DailyReward]
    });
    
    if (!streak) {
      console.log(`📊 Status for ${username}:`);
      console.log(`❌ No streak data - user needs to select reward`);
      return;
    }
    
    const daysSinceLastCheckIn = Math.floor((new Date() - new Date(streak.last_checkin)) / (1000 * 60 * 60 * 24));
    
    console.log(`\n📊 Status for ${username}:`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`🔢 Current streak: ${streak.current_streak} days`);
    console.log(`📅 Last check-in: ${new Date(streak.last_checkin).toLocaleDateString()} (${daysSinceLastCheckIn} days ago)`);
    console.log(`💔 Forgiveness used: ${streak.forgive_used ? 'YES ❌' : 'NO ✅'}`);
    console.log(`🎁 Reward claimed: ${streak.reward_claimed ? 'YES ✅' : 'NO ❌'}`);
    
    if (streak.DailyReward) {
      console.log(`\n🎯 Selected Reward:`);
      console.log(`   ${streak.DailyReward.name}`);
      console.log(`   Required: ${streak.DailyReward.days_required} days`);
      console.log(`   Remaining: ${Math.max(0, streak.DailyReward.days_required - streak.current_streak)} days`);
    }
    
    console.log(`\n📝 Next check-in behavior:`);
    if (daysSinceLastCheckIn === 0) {
      console.log(`   ✅ Already checked in today`);
    } else if (daysSinceLastCheckIn === 1) {
      console.log(`   ✅ Can check-in (streak continues to ${streak.current_streak + 1})`);
    } else if (daysSinceLastCheckIn === 2 && !streak.forgive_used) {
      console.log(`   ⚠️  Will use forgiveness (streak continues to ${streak.current_streak + 1})`);
    } else {
      console.log(`   ❌ Streak will reset to 1 (missed too many days)`);
    }
  },

  // Показать статус всех пользователей
  async 'status-all'() {
    const users = await User.findAll({
      include: [{
        model: UserStreak,
        include: [DailyReward]
      }]
    });
    
    console.log(`\n📊 Daily Rewards Status for All Users:`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    
    for (const user of users) {
      const streak = user.UserStreak;
      if (streak) {
        const daysSince = Math.floor((new Date() - new Date(streak.last_checkin)) / (1000 * 60 * 60 * 24));
        console.log(`\n👤 ${user.username}:`);
        console.log(`   Streak: ${streak.current_streak} | Last: ${daysSince}d ago | Forgive: ${streak.forgive_used ? '❌' : '✅'}`);
        if (streak.DailyReward) {
          console.log(`   Goal: ${streak.DailyReward.days_required}d | Remaining: ${Math.max(0, streak.DailyReward.days_required - streak.current_streak)}d`);
        }
      } else {
        console.log(`\n👤 ${user.username}: No streak data`);
      }
    }
  }
};

// Запуск команды
async function run() {
  try {
    const [,, command, ...args] = process.argv;
    
    if (!command || !commands[command]) {
      console.log('📚 Available commands:');
      console.log('  reset [username] - Full reset for user');
      console.log('  skip-day [username] - Skip 1 day (set last check-in to yesterday)');
      console.log('  skip-days [username] [days] - Skip multiple days');
      console.log('  set-streak [username] [days] - Set specific streak count');
      console.log('  simulate-forgive [username] - Set up forgiveness scenario');
      console.log('  use-forgive [username] - Mark forgiveness as used');
      console.log('  set-last-checkin [username] [date] - Set specific last check-in date');
      console.log('  status [username] - Show user status');
      console.log('  status-all - Show all users status');
      console.log('\nExamples:');
      console.log('  node debug-daily-rewards.js reset h8glitz');
      console.log('  node debug-daily-rewards.js skip-day h8glitz');
      console.log('  node debug-daily-rewards.js set-streak h8glitz 20');
      console.log('  node debug-daily-rewards.js set-last-checkin h8glitz 2024-11-17');
      return;
    }
    
    await commands[command](...args);
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    setTimeout(() => process.exit(0), 100);
  }
}

run();


