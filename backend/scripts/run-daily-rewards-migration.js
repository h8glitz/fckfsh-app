const { Sequelize } = require('sequelize');
const config = require('../config/config');

async function runMigration() {
  const env = process.env.NODE_ENV || 'development';
  const dbConfig = config[env];

  const sequelize = new Sequelize(dbConfig.database, dbConfig.username, dbConfig.password, {
    host: dbConfig.host,
    dialect: dbConfig.dialect,
    logging: console.log,
  });

  try {
    console.log('Connecting to database...');
    await sequelize.authenticate();
    console.log('Connected successfully!');

    // Mark the problematic migration as done
    console.log('Marking brand-news migration as done...');
    await sequelize.query(
      `INSERT INTO "SequelizeMeta" (name) VALUES ('20241118-create-brand-news-table.js') ON CONFLICT DO NOTHING`
    );

    // Create daily_rewards table
    console.log('Creating daily_rewards table...');
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS daily_rewards (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description VARCHAR(255) NOT NULL,
        days_required INTEGER NOT NULL UNIQUE,
        glams_reward INTEGER DEFAULT 0,
        sapphires_reward INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create user_streaks table
    console.log('Creating user_streaks table...');
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS user_streaks (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES "Users"(id) ON DELETE CASCADE ON UPDATE CASCADE,
        selected_reward_id INTEGER REFERENCES daily_rewards(id) ON DELETE SET NULL ON UPDATE CASCADE,
        current_streak INTEGER DEFAULT 0,
        last_checkin TIMESTAMP WITH TIME ZONE,
        total_checkins INTEGER DEFAULT 0,
        forgive_used BOOLEAN DEFAULT false,
        reward_claimed BOOLEAN DEFAULT false,
        streak_started_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id)
      )
    `);

    // Insert default rewards
    console.log('Inserting default rewards...');
    await sequelize.query(`
      INSERT INTO daily_rewards (name, description, days_required, glams_reward, sapphires_reward, is_active)
      VALUES
        ('3 Day Streak', 'Complete 3 days in a row', 3, 150, 0, true),
        ('7 Day Streak', 'Complete 7 days in a row', 7, 0, 40, true),
        ('21 Day Streak', 'Complete 21 days in a row', 21, 150, 120, true)
      ON CONFLICT (days_required) DO NOTHING
    `);

    // Mark our migration as done
    console.log('Marking daily-rewards migration as done...');
    await sequelize.query(
      `INSERT INTO "SequelizeMeta" (name) VALUES ('20251118095950-create-daily-rewards-system.js') ON CONFLICT DO NOTHING`
    );

    console.log('Daily rewards system setup completed successfully!');
  } catch (error) {
    console.error('Error running migration:', error);
  } finally {
    await sequelize.close();
  }
}

runMigration();