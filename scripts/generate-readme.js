#!/usr/bin/env node
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const ENGAGEMENTS_PATH = path.join(ROOT, "engagements.json");
const README_PATH = path.join(ROOT, "README.md");

const EVENT_DETAILS_SINGULAR = new Set([
  "Tech Talk (In-Person) - May 2025",
  "Global Azure Bootcamp - Toronto 2025",
]);

function mdLink(label, url) {
  return url ? `[${label}](${url})` : `[${label}](#)`;
}

function userGroupBullet(userGroup) {
  if (!userGroup) {
    return `  - ${mdLink("User Group: User Group Name", null)}`;
  }
  if (userGroup.name === "Event Partners") {
    return `  - ${mdLink("Event Partners", userGroup.url)}`;
  }
  return `  - ${mdLink(`User Group: ${userGroup.name}`, userGroup.url)}`;
}

function locationBullet(location) {
  if (!location) {
    return `  - ${mdLink("Location: Location Name", null)}`;
  }
  return `  - ${mdLink(`Location: ${location.name}`, location.url)}`;
}

function eventsSectionHeading(title) {
  return EVENT_DETAILS_SINGULAR.has(title)
    ? "### Event Details"
    : "### Events Details";
}

// Today's date as YYYY-MM-DD in UTC, matching the workflow's UTC cron.
const TODAY = new Date().toISOString().slice(0, 10);

// Sets status from the date: "upcoming" through the end of the event's date (UTC),
// "past" afterwards. Undated events keep whatever status they already have.
function updateStatus(e) {
  if (e.date) {
    e.status = e.date >= TODAY ? "upcoming" : "past";
  }
}

function renderEngagement(e) {
  const lines = [];
  const titleSuffix = e.status === "upcoming" ? " `Upcoming`" : "";
  lines.push(`## ${e.title}${titleSuffix}`);
  lines.push(eventsSectionHeading(e.title));
  lines.push(userGroupBullet(e.userGroup));
  lines.push(locationBullet(e.location));
  lines.push(`  - ${mdLink("Event Details Page", e.eventPage)}`);
  lines.push("### Presentation Details");
  lines.push(`  - ${mdLink("Presentation Slides", e.slides)}`);
  lines.push(`  - ${mdLink("Code and Documentation", e.code)}`);
  lines.push("### After Event Photos");
  const ae = e.afterEvent || {};
  if (ae.youtube) {
    lines.push(`  - ${mdLink("Session Recording", ae.youtube)}`);
  }
  lines.push(`  - ${mdLink("LinkedIn", ae.linkedin)}`);
  lines.push(`  - ${mdLink("X", ae.x)}`);
  return lines.join("\n");
}

function main() {
  const raw = fs.readFileSync(ENGAGEMENTS_PATH, "utf8");
  const engagements = JSON.parse(raw);

  engagements.forEach(updateStatus);
  const updatedRaw = JSON.stringify(engagements, null, 2) + "\n";
  if (updatedRaw !== raw) {
    fs.writeFileSync(ENGAGEMENTS_PATH, updatedRaw, "utf8");
  }

  const header = [
    "# Public Speaking Portfolio",
    "",
    "Tech talks and workshops I’ve given at meetups, conferences, and community events—on software development, AI, and cloud. Each listing links to slides, code, session recordings, and post-event highlights when available.",
    "",
    "---",
    "",
    "",
  ].join("\n");

  const body = engagements.map(renderEngagement).join("\n\n---\n\n");
  const out = header + body + "\n\n";
  fs.writeFileSync(README_PATH, out, "utf8");
}

main();
