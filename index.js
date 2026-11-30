const jsonfile = require('jsonfile');
const moment = require('moment');
const simpleGit = require('simple-git');
const FILE_PATH = './data.json';

const git = simpleGit();

async function ensureGitIdentity() {
  const name = await git.getConfig('user.name');
  const email = await git.getConfig('user.email');

  if (!name.value) {
    await git.addConfig('user.name', 'zaros67tg');
  }
  if (!email.value) {
    await git.addConfig('user.email', 'zaros67tg@users.noreply.github.com');
  }
}

async function backfillCommits(startDate, endDate, maxCommitsPerDay = 4, skipChance = 0.2) {
  await ensureGitIdentity();

  let current = moment(startDate, 'YYYY-MM-DD');
  const end = moment(endDate, 'YYYY-MM-DD');

  while (current.isSameOrBefore(end)) {
    if (Math.random() > skipChance) {
      const dailyCommits = Math.floor(Math.random() * maxCommitsPerDay) + 1;

      for (let i = 0; i < dailyCommits; i++) {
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

  await git.push();
  console.log('Done!');
}

const today = moment().format('YYYY-MM-DD');

if (process.env.GITHUB_EVENT_NAME === 'workflow_dispatch') {
  // Runs ONLY when you manually click "Run workflow" -> fills the 2026 blanks
  backfillCommits('2026-06-20', '2026-11-29', 4, 0.15).catch((err) => {
    console.error(err);
    process.exit(1);
  });
} else {
  // Runs automatically every day on schedule -> commits for today
  backfillCommits(today, today, 4, 0).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
