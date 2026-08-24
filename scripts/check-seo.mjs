import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];

function check(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}

function attribute(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}=["']([^"']*)["']`, "i"));
  return match?.[1] ?? null;
}

async function load(relativePath) {
  return readFile(path.join(root, relativePath), "utf8");
}

const pages = [
  {
    file: "index.html",
    canonical: "https://spacepadx.com/",
    primaryPhrase: "rocket launch tracker",
  },
  {
    file: "privacy.html",
    canonical: "https://spacepadx.com/privacy",
    primaryPhrase: "privacy policy",
  },
  {
    file: "terms.html",
    canonical: "https://spacepadx.com/terms",
    primaryPhrase: "terms of use",
  },
];

for (const page of pages) {
  const html = await load(page.file);
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]
    .replaceAll("&amp;", "&")
    .trim();
  const descriptionTag = html.match(/<meta\b[^>]*\bname=["']description["'][^>]*>/i)?.[0];
  const canonicalTag = html.match(/<link\b[^>]*\brel=["']canonical["'][^>]*>/i)?.[0];
  const robotsTag = html.match(/<meta\b[^>]*\bname=["']robots["'][^>]*>/i)?.[0];
  const headings = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  const images = [...html.matchAll(/<img\b[^>]*>/gi)].map((match) => match[0]);

  check(title, `${page.file}: missing title`);
  if (title) {
    check(title.length >= 30 && title.length <= 60, `${page.file}: title must be 30–60 characters (found ${title.length})`);
  }

  const description = descriptionTag ? attribute(descriptionTag, "content") : null;
  check(description, `${page.file}: missing meta description`);
  if (description) {
    check(
      description.length >= 120 && description.length <= 160,
      `${page.file}: meta description must be 120–160 characters (found ${description.length})`,
    );
  }

  check(attribute(canonicalTag ?? "", "href") === page.canonical, `${page.file}: canonical must be ${page.canonical}`);
  check(!attribute(robotsTag ?? "", "content")?.toLowerCase().includes("noindex"), `${page.file}: canonical page must be indexable`);
  check(!/<meta\b[^>]*http-equiv=["']refresh["']/i.test(html), `${page.file}: canonical page must not use a meta refresh`);
  check(headings.length === 1, `${page.file}: expected exactly one H1 (found ${headings.length})`);

  const visibleH1 = headings[0]?.[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().toLowerCase() ?? "";
  check(visibleH1.includes(page.primaryPhrase), `${page.file}: H1 must include "${page.primaryPhrase}"`);

  for (const image of images) {
    const src = attribute(image, "src") ?? "(unknown image)";
    check(Boolean(attribute(image, "alt")?.trim()), `${page.file}: ${src} needs descriptive alt text`);
    check(Boolean(attribute(image, "width")), `${page.file}: ${src} needs an intrinsic width`);
    check(Boolean(attribute(image, "height")), `${page.file}: ${src} needs an intrinsic height`);
  }
}

const home = await load("index.html");
check(!/<meta\b[^>]*\bname=["']keywords["']/i.test(home), "index.html: obsolete meta keywords tag should stay removed");

const schemas = [...home.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
check(schemas.length > 0, "index.html: missing JSON-LD structured data");
for (const [index, schema] of schemas.entries()) {
  try {
    const data = JSON.parse(schema[1]);
    check(data["@context"] === "https://schema.org", `index.html: JSON-LD block ${index + 1} needs the schema.org context`);
    check(data["@type"] === "SoftwareApplication", `index.html: JSON-LD block ${index + 1} must describe a SoftwareApplication`);
    check(data.downloadUrl?.startsWith("https://apps.apple.com/"), `index.html: JSON-LD block ${index + 1} needs the App Store download URL`);
  } catch (error) {
    failures.push(`index.html: JSON-LD block ${index + 1} is invalid JSON (${error.message})`);
  }
}

const sitemap = await load("sitemap.xml");
for (const page of pages) {
  check(sitemap.includes(`<loc>${page.canonical}</loc>`), `sitemap.xml: missing ${page.canonical}`);
}
check((sitemap.match(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g) ?? []).length === pages.length, "sitemap.xml: each canonical URL needs a lastmod date");

const robots = await load("robots.txt");
check(/^Allow:\s*\/\s*$/im.test(robots), "robots.txt: site root must be crawlable");
check(
  /^Sitemap:\s*https:\/\/spacepadx\.com\/sitemap\.xml\s*$/im.test(robots),
  "robots.txt: missing canonical sitemap declaration",
);

if (failures.length > 0) {
  console.error(`SEO check failed with ${failures.length} finding${failures.length === 1 ? "" : "s"}:`);
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exitCode = 1;
} else {
  console.log(`SEO check passed for ${pages.length} canonical pages, structured data, sitemap, and robots.txt.`);
}
