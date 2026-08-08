const jsonfile = require('jsonfile');
const moment = require('moment');
const simpleGit = require('simple-git');
const FILE_PATH = './data.json';

const git = simpleGit();

/**
 * Creates commits for a given date range with random variation.
 * @param {string} startDate - Format 'YYYY-MM-DD'
 * @param {string} endDate   - Format 'YYYY-MM-DD'
 * @param {number} maxCommitsPerDay - Maximum commits to create on active days
 * @param {number} skipChance - Probability (0 to 1) of skipping a day to look realistic
 */
async function backfillCommits(startDate, endDate, maxCommitsPerDay = 4, skipChance = 0.25) {
  let current = moment(startDate, 'YYYY-MM-DD');
  const end = moment(endDate, 'YYYY-MM-DD');

  while (current.isSameOrBefore(end)) {
    // Skip random days to keep the graph looking organic
    if (Math.random() > skipChance) {
      // Pick a random number of commits for this day (between 1 and maxCommitsPerDay)
      const dailyCommits = Math.floor(Math.random() * maxCommitsPerDay) + 1;

      for (let i = 0; i < dailyCommits; i++) {
        // Spread commit times throughout the day
        const commitDate = current
          .clone()
          .add(Math.floor(Math.random() * 12) + 8, 'hours')
          .add(Math.floor(Math.random() * 60), 'minutes')
          .toISOString();

        const data = { date: commitDate };
        jsonfile.writeFileSync(FILE_PATH, data);

        await git.add([FILE_PATH]);
        await git.commit(commitDate, { '--date': commitDate });
      }
    }
    current.add(1, 'day');
  }

  console.log('Backfill completed successfully.');
}

// Example usage:
// 1. To fix missing 2026 activity (e.g., June 1, 2026 through August 1, 2026):
// backfillCommits('2026-06-01', '2026-08-01', 5, 0.2);

// 2. To commit for today:
const today = moment().format('YYYY-MM-DD');
backfillCommits(today, today, 3, 0.1).then(() => {
  git.push();
});
