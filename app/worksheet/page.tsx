import PageFrame from "@/components/PageFrame";
import PrintButton from "./PrintButton";
import { AUTHOR, prettyDate } from "@/lib/dates";
import { publishedDays, wordForDate } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Weekly worksheet · WordBoard" };

export default async function Worksheet() {
  const week = (await Promise.all((await publishedDays()).slice(0, 7).reverse().map((d) => wordForDate(d.date)))).filter((w) => w !== null);
  const shuffled = [...week].sort((a, b) => a.meaning.localeCompare(b.meaning));
  return (
    <PageFrame title="🖨️ Weekly worksheet">
      <div className="no-print actions"><PrintButton /></div>
      <div className="sheet">
        <h1>Word of the Day — Weekly Worksheet</h1>
        <p>AI for Better Life · Prepared by <b>{AUTHOR}</b></p>
        <p>Name: ________________________ &nbsp; Class: ________ &nbsp; Date: ____________</p>
        <p className="muted">Words from {week[0] && prettyDate(week[0].date)} to {week.at(-1) && prettyDate(week.at(-1)!.date)}</p>

        <h3>A. Match the word with its meaning</h3>
        <table><tbody>
          {week.map((w, i) => (
            <tr key={w.date}><td>{i + 1}. <b>{w.word}</b></td><td>( &nbsp; )</td><td>{String.fromCharCode(97 + i)}) {shuffled[i].meaning}</td></tr>
          ))}
        </tbody></table>

        <h3>B. Fill in the blanks</h3>
        <p className="muted">Words: {week.map((w) => w.word).join(" · ")}</p>
        {week.map((w, i) => (
          <p key={w.date}>{i + 1}. {w.sentences[1] ? w.sentences[1].replace(new RegExp(`\\b${w.word}\\w*`, "i"), "__________") : ""}</p>
        ))}

        <h3>C. Write one synonym and one antonym</h3>
        <table><thead><tr><th>Word</th><th>Synonym</th><th>Antonym</th></tr></thead><tbody>
          {week.map((w) => <tr key={w.date}><td><b>{w.word}</b></td><td className="line" /><td className="line" /></tr>)}
        </tbody></table>

        <h3>D. Write the Telugu meaning</h3>
        {week.map((w, i) => <p key={w.date}>{i + 1}. {w.word} → ____________________________</p>)}
      </div>
    </PageFrame>
  );
}
