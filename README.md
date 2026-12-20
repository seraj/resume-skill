# Resume Skill

An agent skill that builds a resume PDF from a website, a LinkedIn profile, an existing resume, or a short interview. It uses the open [Agent Skills](https://agentskills.io) format, so it is made for Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot, OpenCode and other tools that read `SKILL.md` files. Pick one of 10 themes, or take the default.

![All ten themes](previews/all.png)

## Install

The [skills](https://github.com/vercel-labs/skills) installer finds your AI tools and puts the skill in the right folder. It needs Node.js 22.20 or newer.

```bash
npx skills add seraj/resume-skill -g
```

To install by hand, clone the repo into your tool's skills folder. This needs Node.js 20 or newer.

| Tool | Folder |
| --- | --- |
| Claude Code | `~/.claude/skills/resume-skill` |
| Codex, Cursor, Gemini CLI, GitHub Copilot, OpenCode | `~/.agents/skills/resume-skill` |

```bash
git clone https://github.com/seraj/resume-skill.git ~/.agents/skills/resume-skill
```

The skill installs its own npm packages the first time it makes a PDF. Your AI tool must be able to run commands, so chat-only apps can't create the PDF themselves.

## Use

Start a new session in your AI tool and ask in your own words:

- "Make a resume from my website, example.com"
- "Turn this LinkedIn PDF into a better resume"
- "I don't have a resume. Help me write one from scratch"
- "Tailor my resume to this job posting"

Your AI tool collects the facts, asks about gaps, and shows you an outline to check. Then it asks which theme you want and creates the PDF. It is told to use only facts from you or your sources, and never to invent numbers or experience. Still, read the result before you send it.

For LinkedIn, export your profile first: open it, then choose **Resources** or **More**, then **Save to PDF**.

## Themes

All ten use the same content, so you can switch at any time.

<table>
<tr>
<td width="50%" valign="top"><img src="previews/classic.png" alt="Classic theme"><br><b>Classic</b> (default) · <code>classic</code><br>Clean single column with thin dividers. Suits almost any role.</td>
<td width="50%" valign="top"><img src="previews/modern.png" alt="Modern theme"><br><b>Modern</b> · <code>modern</code><br>Blue accents with dates aligned right. Good for tech and product roles.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="previews/minimal.png" alt="Minimal theme"><br><b>Minimal</b> · <code>minimal</code><br>Section names in the left margin and lots of white space. Good for design and short resumes.</td>
<td width="50%" valign="top"><img src="previews/executive.png" alt="Executive theme"><br><b>Executive</b> · <code>executive</code><br>Centered serif with navy details. Good for leadership, finance and consulting.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="previews/academic.png" alt="Academic theme"><br><b>Academic</b> · <code>academic</code><br>Traditional book serif in black. Good for research, teaching and law.</td>
<td width="50%" valign="top"><img src="previews/compact.png" alt="Compact theme"><br><b>Compact</b> · <code>compact</code><br>Smaller type and tight spacing. Good for fitting a long career on fewer pages.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="previews/sidebar.png" alt="Sidebar theme"><br><b>Sidebar</b> · <code>sidebar</code><br>Contact details, skills and education in a tinted side column. Good when a person reads it first.</td>
<td width="50%" valign="top"><img src="previews/banner.png" alt="Banner theme"><br><b>Banner</b> · <code>banner</code><br>Full-width dark header. Good for marketing, sales and creative roles.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="previews/developer.png" alt="Developer theme"><br><b>Developer</b> · <code>developer</code><br>Monospaced type with code-comment headings. Good for engineering roles.</td>
<td width="50%" valign="top"><img src="previews/timeline.png" alt="Timeline theme"><br><b>Timeline</b> · <code>timeline</code><br>Dates down the left beside a connecting line. Good for showing steady progression.</td>
</tr>
</table>

Every theme produces selectable text with working links. For online application forms, the single-column themes are safer than Sidebar, because some applicant tracking systems read two columns out of order.

## Run it without an AI tool

Your content lives in one JSON file. Copy [references/example.json](references/example.json), edit it, then run this from the `scripts` folder:

```bash
node render.mjs resume.json My-Resume.pdf --theme modern
```

| Option | What it does |
| --- | --- |
| `--theme <name>` | Picks a theme. The default is `classic`. |
| `--size LETTER` | Uses US Letter paper. The default is A4. |
| `--force` | Replaces an existing PDF. |
| `--list-themes` | Lists the themes. |

## Limits

- The fonts cover Latin, Greek and Cyrillic letters. Right-to-left scripts such as Arabic, Persian and Hebrew are not supported, and neither are Chinese, Japanese and Korean. The script stops and names the field instead of printing blanks.
- Keep your own `resume.json` out of public repositories, because it holds your contact details.

## Add or change a theme

Themes are plain settings in [scripts/themes.mjs](scripts/themes.mjs). After a change, run these from the `scripts` folder:

```bash
npm install && npm test && npm run previews
```

The tests check that each theme keeps every value as readable text and breaks pages cleanly.

## Fonts

Fonts are installed from npm, not stored here. EB Garamond, IBM Plex Sans, Inter, JetBrains Mono and Source Serif 4 use the SIL Open Font License 1.1. Ubuntu uses the Ubuntu Font Licence 1.0.

## License

[MIT](LICENSE)
