import jsonfile from "jsonfile";
import moment from "moment";
import simpleGit from "simple-git";
import random from "random"; 

const path = "./data.json";

const makeCommits = (n) => {
  // Stop when we hit 0
  if (n === 0) {
    console.log("All 200 commits created! Ready to push.");
    return; // We will push manually at the end to be safe!
  }

  // Pick a random number of days ago (between 0 and 365)
  const daysToSubtract = random.int(0, 365);
  
  // Create the date strictly in the past
  const date = moment().subtract(daysToSubtract, "d").format();

  const data = {
    date: date,
  };

  console.log(`Commit ${n} remaining... Date: ${date}`);

  jsonfile.writeFile(path, data, () => {
    simpleGit().add([path]).commit(date, { "--date": date }, makeCommits.bind(this, --n));
  });
};

// Start the process for exactly 200 commits!
makeCommits(200);