import jsonfile from "jsonfile";
import moment from "moment";
import simpleGit from "simple-git";
import random from "random"; 

const path = "./data.json";

const makeCommits = (n) => {
  // Stop and push when we hit 0
  if (n === 0) return simpleGit().push();

  // MUST BE INSIDE THE FUNCTION to pick a new date every loop!
  const x = random.int(0, 54);
  const y = random.int(0, 6);
  const date = moment().subtract(1, "y").add(1, "d").add(x, "w").add(y, "d").format();

  const data = {
    date: date,
  };

  console.log(`Commit ${n} remaining... Date: ${date}`);

  jsonfile.writeFile(path, data, () => {
    simpleGit().add([path]).commit(date, { "--date": date }, makeCommits.bind(this, --n));
  });
};

// 400 is the sweet spot! It leaves enough days empty to look scattered, 
// but will randomly stack up on certain days to make them dark green.
makeCommits(400);