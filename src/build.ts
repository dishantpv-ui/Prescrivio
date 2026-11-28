import { rm, mkdir, cp, writeFile } from "node:fs/promises";
import path from "node:path";
import { homePage } from "./pages/home";
import { aboutPage } from "./pages/about";
import { servicesIndexPage } from "./pages/services-index";
import { serviceDetailPage } from "./pages/service-detail";
import { industriesPage } from "./pages/industries";
import { expertisePage } from "./pages/expertise";
import { researchPage } from "./pages/research-development";
import { qualityPage } from "./pages/quality";
import { projectsPage } from "./pages/projects";
import { projectDetailPage } from "./pages/project-detail";
import { contactPage } from "./pages/contact";
import { bookPage } from "./pages/book";
import { insightsPage } from "./pages/insights";
import { insightDetailPage } from "./pages/insight-detail";
import { privacyPage, termsPage, notFoundPage } from "./pages/legal";
import { services } from "./data/services";
import { projects } from "./data/projects";
import { articles } from "./data/insights";
import { site } from "./data/site";

const root = path.resolve(import.meta.dir, "..");
const dist = path.join(root, "dist");
const publicDir = path.join(root, "public");

interface Route {
  route: string;
  html: string;
  priority: string;
  changefreq: string;
}

const routes: Route[] = [
  { route: "/", html: homePage(), priority: "1.0", changefreq: "monthly" },
  { route: "/about/", html: aboutPage(), priority: "0.8", changefreq: "yearly" },
  { route: "/services/", html: servicesIndexPage(), priority: "0.9", changefreq: "monthly" },
  ...services.map((s) => ({
    route: `/services/${s.slug}/`,
    html: serviceDetailPage(s.slug),
    priority: "0.9",
    changefreq: "monthly",
  })),
  { route: "/industries/", html: industriesPage(), priority: "0.8", changefreq: "yearly" },
  { route: "/expertise/", html: expertisePage(), priority: "0.8", changefreq: "monthly" },
  { route: "/research-development/", html: researchPage(), priority: "0.8", changefreq: "yearly" },
  { route: "/quality-compliance/", html: qualityPage(), priority: "0.7", changefreq: "yearly" },
  { route: "/projects/", html: projectsPage(), priority: "0.8", changefreq: "monthly" },
  ...projects.map((p) => ({
    route: `/projects/${p.slug}/`,
    html: projectDetailPage(p.slug),
    priority: "0.6",
    changefreq: "yearly",
  })),
  { route: "/contact/", html: contactPage(), priority: "0.9", changefreq: "yearly" },
  { route: "/book/", html: bookPage(), priority: "0.9", changefreq: "monthly" },
  { route: "/insights/", html: insightsPage(), priority: "0.8", changefreq: "weekly" },
  ...articles.map((a) => ({
    route: `/insights/${a.slug}/`,
    html: insightDetailPage(a.slug),
    priority: "0.6",
    changefreq: "yearly",
  })),
  { route: "/privacy/", html: privacyPage(), priority: "0.2", changefreq: "yearly" },
  { route: "/terms/", html: termsPage(), priority: "0.2", changefreq: "yearly" },
];

function sitemap(): string {
  const today = new Date().toISOString().slice(0, 10);
  const urls = routes
    .map(
      (r) => `  <url>
    <loc>${site.url}${r.route}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

const robots = `User-agent: *
Allow: /
Disallow: /privacy/
Disallow: /terms/

Sitemap: ${site.url}/sitemap.xml
`;

async function writeRoute(route: string, html: string) {
  const dir = route === "/" ? dist : path.join(dist, route);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, "index.html"), html, "utf8");
}

export async function build() {
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });
  await cp(publicDir, dist, { recursive: true });

  for (const r of routes) {
    await writeRoute(r.route, r.html);
  }

  const notFound = notFoundPage();
  await writeRoute("/404/", notFound);
  await writeFile(path.join(dist, "404.html"), notFound, "utf8");
  await writeFile(path.join(dist, "sitemap.xml"), sitemap(), "utf8");
  await writeFile(path.join(dist, "robots.txt"), robots, "utf8");

  console.log(`Built ${routes.length + 1} pages + sitemap.xml + robots.txt into dist/`);
}

if (import.meta.main) {
  await build();
}
