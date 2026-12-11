import fs from "fs";
import path from "path";

type Section = {
  heading: string;
  items: string[];
};

type RulesData = {
  title: string;
  sections: Section[];
};

/**
 * Parse a minimal subset of YAML: the structure produced by rules.yaml.
 * We avoid a runtime dependency on a YAML library by handling only the
 * specific shape we control: top-level scalar "title" and an array of
 * "sections", each with a string "heading" and a list of string "items".
 */
function parseRulesYaml(raw: string): RulesData {
  const lines = raw.split("\n");
  let title = "";
  const sections: Section[] = [];
  let currentSection: Section | null = null;

  for (const line of lines) {
    const titleMatch = line.match(/^title:\s*"?(.+?)"?\s*$/);
    if (titleMatch) {
      title = titleMatch[1];
      continue;
    }

    const headingMatch = line.match(/^\s+-\s+heading:\s*"?(.+?)"?\s*$/);
    if (headingMatch) {
      currentSection = { heading: headingMatch[1], items: [] };
      sections.push(currentSection);
      continue;
    }

    const itemMatch = line.match(/^\s+-\s+"?(.+?)"?\s*$/);
    if (itemMatch && currentSection && !line.match(/heading:|items:/)) {
      currentSection.items.push(itemMatch[1]);
    }
  }

  return { title, sections };
}

export default function RulesPage() {
  const filePath = path.join(process.cwd(), "rules.yaml");
  const raw = fs.readFileSync(filePath, "utf-8");
  const data = parseRulesYaml(raw);

  return (
    <>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <div className="brand">
            <span className="mark">🌿</span>
            <span>Fernwood</span>
          </div>
        </div>
      </header>

      <main className="wrap">
        <section className="hero">
          <h1>{data.title}</h1>
        </section>

        {data.sections.map((section) => (
          <section key={section.heading} style={{ marginBottom: "2rem" }}>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "0.5rem" }}>
              {section.heading}
            </h2>
            <ul style={{ paddingLeft: "1.25rem", lineHeight: 1.7 }}>
              {section.items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </>
  );
}
