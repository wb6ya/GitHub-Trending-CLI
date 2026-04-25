#!/usr/bin/env node
import { Command } from "commander";
import axios from "axios";

const program = new Command();

program
  .name("trending-repos")
  .description("A CLI tool to interact with GitHub repositories")
  .version("1.0.0");

program
  .option(
    "-d, --duration <duration>",
    "Duration for which to list repositories (e.g., 'day', 'week', 'month')",
    "week"
  )
  .option(
    "-l, --limit <number>",
    "Filter repositories by limit (e.g., '10', '20')",
    "10"
  )
  .action(async (options) => {
    try {
      const duration = String(options.duration).toLowerCase();
      const limit = Number(options.limit);

      if (!Number.isInteger(limit) || limit <= 0 || limit > 100) {
        throw new Error("Limit must be an integer between 1 and 100.");
      }

      const fromDate = getDate(duration);
      const repos = await fetchTrendingRepos(fromDate, limit);

      printHeader(duration, fromDate, repos.length);
      printRepos(repos);
    } catch (error) {
      console.error(`Error: ${error.message}`);
      process.exitCode = 1;
    }
  });

async function fetchTrendingRepos(fromDate, limit) {
  const response = await axios.get(
    `https://api.github.com/search/repositories?q=created:>${fromDate}&sort=stars&order=desc&per_page=${limit}`
  );
  return response.data.items ?? [];
}

function getDate(duration) {
  const now = new Date();
  switch (duration) {
    case "day":
      now.setDate(now.getDate() - 1);
      break;
    case "week":
      now.setDate(now.getDate() - 7);
      break;
    case "month":
      now.setMonth(now.getMonth() - 1);
      break;
    default:
      throw new Error("Invalid duration. Use 'day', 'week', or 'month'.");
  }
  return now.toISOString().split("T")[0];
}

function printHeader(duration, fromDate, count) {
  console.log("");
  console.log("========================================");
  console.log(" GitHub Trending Repositories");
  console.log("========================================");
  console.log(` Duration : ${duration}`);
  console.log(` From Date: ${fromDate}`);
  console.log(` Results  : ${count}`);
  console.log("========================================");
}

function printRepos(repos) {
  if (repos.length === 0) {
    console.log("\nNo repositories found for the selected duration.");
    return;
  }

  repos.forEach((repo, index) => {
    const desc = oneLine(repo.description || "No description");
    console.log(`\n${index + 1}. ${repo.full_name}`);
    console.log(`   ${desc}`);
    console.log(`   Stars    : ${repo.stargazers_count.toLocaleString()}`);
    console.log(`   Language : ${repo.language || "N/A"}`);
    console.log(`   URL      : ${repo.html_url}`);
  });

  console.log("\n----------------------------------------");
}

function oneLine(value) {
  return String(value).replace(/\s+/g, " ").trim();
}

program.parse(process.argv);
