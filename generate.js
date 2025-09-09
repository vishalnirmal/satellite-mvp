const fs = require("fs");

// read input file (replace 'data.txt' with your actual file name)
const input = fs.readFileSync("data.txt", "utf-8").trim().split("\n");

// array to store final objects
const satellites = [];

for (let i = 0; i < input.length; i++) {
  if (input[i].startsWith("0 ")) {
    const name = input[i].substring(2).trim();
    const line1 = input[i + 1].trim();
    const line2 = input[i + 2].trim();

    satellites.push({
      name,
      line1,
      line2,
    });

    i += 2; // skip next two lines since they're already processed
  }
}

// write output to JSON file
fs.writeFileSync("satellites.json", JSON.stringify(satellites, null, 2), "utf-8");

console.log("✅ satellites.json has been created!");
